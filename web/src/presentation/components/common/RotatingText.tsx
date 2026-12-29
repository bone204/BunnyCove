"use client";

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  motion,
  AnimatePresence,
  type Transition,
  type VariantLabels,
  type Target,
  type TargetAndTransition,
} from "motion/react";

function cn(...classes: (string | undefined | null | boolean)[]): string {
  return classes.filter(Boolean).join(" ");
}

export interface RotatingTextRef {
  next: () => void;
  previous: () => void;
  jumpTo: (index: number) => void;
  reset: () => void;
}

export interface RotatingTextProps {
  texts: string[];
  transition?: Transition;
  initial?: boolean | Target | VariantLabels;
  animate?: boolean | TargetAndTransition | VariantLabels;
  exit?: Target | VariantLabels;
  animatePresenceMode?: "wait" | "sync" | "popLayout";
  animatePresenceInitial?: boolean;
  rotationInterval?: number;
  staggerDuration?: number;
  staggerFrom?: "first" | "last" | "center" | "random" | number;
  loop?: boolean;
  auto?: boolean;
  splitBy?: "characters" | "words" | "lines" | string;
  onNext?: (index: number) => void;
  mainClassName?: string;
  splitLevelClassName?: string;
  elementLevelClassName?: string;
  className?: string;
  style?: React.CSSProperties;
}

const splitIntoCharacters = (text: string): string[] => {
  if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (seg) => seg.segment);
  }
  return Array.from(text);
};

export const RotatingText = forwardRef<RotatingTextRef, RotatingTextProps>(
  (
    {
      texts,
      transition = { type: "spring", damping: 26, stiffness: 210 },
      initial = { y: "110%", opacity: 0 },
      animate = { y: 0, opacity: 1 },
      exit = { y: "-110%", opacity: 0 },
      animatePresenceMode = "sync",
      animatePresenceInitial = false,
      rotationInterval = 2800,
      staggerDuration = 0.016,
      staggerFrom = "center",
      loop = true,
      auto = true,
      splitBy = "characters",
      onNext,
      mainClassName,
      splitLevelClassName,
      elementLevelClassName,
      className,
      style,
    },
    ref
  ) => {
    const [currentTextIndex, setCurrentTextIndex] = useState<number>(0);
    const [dimensions, setDimensions] = useState<{
      width: number;
      height: number;
      isShrinking: boolean;
    } | null>(null);
    const probeRef = useRef<HTMLSpanElement>(null);

    const safeIndex = texts.length > 0 ? currentTextIndex % texts.length : 0;
    const currentText = texts[safeIndex] ?? "";

    const elements = useMemo(() => {
      if (splitBy === "characters") {
        const words = currentText.split(" ");
        return words.map((word: string, i: number) => ({
          characters: splitIntoCharacters(word),
          needsSpace: i !== words.length - 1,
        }));
      }
      if (splitBy === "words") {
        return currentText.split(" ").map((word: string, i: number, arr: string[]) => ({
          characters: [word],
          needsSpace: i !== arr.length - 1,
        }));
      }
      if (splitBy === "lines") {
        return currentText.split("\n").map((line: string, i: number, arr: string[]) => ({
          characters: [line],
          needsSpace: i !== arr.length - 1,
        }));
      }
      return currentText.split(splitBy).map((part: string, i: number, arr: string[]) => ({
        characters: [part],
        needsSpace: i !== arr.length - 1,
      }));
    }, [currentText, splitBy]);

    const measureDimensions = useCallback(() => {
      if (!probeRef.current) return;
      const rect = probeRef.current.getBoundingClientRect();
      const measuredWidth = Math.ceil(rect.width);
      const measuredHeight = Math.ceil(rect.height);
      if (measuredWidth > 0 && measuredHeight > 0) {
        setDimensions((prev) => ({
          width: measuredWidth,
          height: measuredHeight,
          isShrinking: prev !== null ? measuredWidth < prev.width : false,
        }));
      }
    }, []);

    useLayoutEffect(() => {
      measureDimensions();
    }, [currentText, elements, mainClassName, measureDimensions]);

    useEffect(() => {
      if (typeof window === "undefined") return;
      window.addEventListener("resize", measureDimensions);
      if (document.fonts?.ready) {
        document.fonts.ready.then(measureDimensions).catch(() => {});
      }
      return () => window.removeEventListener("resize", measureDimensions);
    }, [measureDimensions]);

    const getStaggerDelay = useCallback(
      (index: number, totalChars: number): number => {
        if (staggerFrom === "first") return index * staggerDuration;
        if (staggerFrom === "last") return (totalChars - 1 - index) * staggerDuration;
        if (staggerFrom === "center") {
          const center = (totalChars - 1) / 2;
          return Math.abs(center - index) * staggerDuration;
        }
        if (staggerFrom === "random") {
          const randomIndex = Math.floor(Math.random() * totalChars);
          return Math.abs(randomIndex - index) * staggerDuration;
        }
        return Math.abs((staggerFrom as number) - index) * staggerDuration;
      },
      [staggerFrom, staggerDuration]
    );

    const handleIndexChange = useCallback(
      (newIndex: number) => {
        setCurrentTextIndex(newIndex);
        if (onNext) onNext(newIndex);
      },
      [onNext]
    );

    const next = useCallback(() => {
      if (texts.length <= 1) return;
      const nextIndex =
        safeIndex === texts.length - 1 ? (loop ? 0 : safeIndex) : safeIndex + 1;
      if (nextIndex !== safeIndex) handleIndexChange(nextIndex);
    }, [safeIndex, texts.length, loop, handleIndexChange]);

    const previous = useCallback(() => {
      if (texts.length <= 1) return;
      const prevIndex =
        safeIndex === 0 ? (loop ? texts.length - 1 : safeIndex) : safeIndex - 1;
      if (prevIndex !== safeIndex) handleIndexChange(prevIndex);
    }, [safeIndex, texts.length, loop, handleIndexChange]);

    const jumpTo = useCallback(
      (index: number) => {
        const validIndex = Math.max(0, Math.min(index, texts.length - 1));
        if (validIndex !== safeIndex) handleIndexChange(validIndex);
      },
      [texts.length, safeIndex, handleIndexChange]
    );

    const reset = useCallback(() => {
      if (safeIndex !== 0) handleIndexChange(0);
    }, [safeIndex, handleIndexChange]);

    useImperativeHandle(ref, () => ({ next, previous, jumpTo, reset }), [
      next,
      previous,
      jumpTo,
      reset,
    ]);

    useEffect(() => {
      if (!auto || texts.length <= 1) return;
      const intervalId = setInterval(next, rotationInterval);
      return () => clearInterval(intervalId);
    }, [next, rotationInterval, auto, texts.length]);

    const totalCharsInCurrent = elements.reduce(
      (sum: number, w: { characters: string[] }) => sum + w.characters.length,
      0
    );

    const widthTransition: Transition = dimensions?.isShrinking
      ? { ...transition, delay: 0.08 }
      : { ...transition, delay: 0 };

    return (
      <span
        className={cn("relative inline-flex items-center justify-center", className)}
        style={style}
      >
        {/* Offscreen probe renders identical inline-block character spans for exact 1:1 width & height measurement */}
        <span
          ref={probeRef}
          aria-hidden="true"
          className={cn("inline-flex items-center justify-center whitespace-nowrap", mainClassName)}
          style={{
            position: "fixed",
            visibility: "hidden",
            pointerEvents: "none",
            whiteSpace: "nowrap",
            left: "-9999px",
            top: 0,
          }}
        >
          <span className="inline-flex flex-nowrap items-center justify-center">
            {elements.map((wordObj, wordIndex) => (
              <span
                key={wordIndex}
                className={cn("inline-flex flex-nowrap whitespace-nowrap px-[0.04em]", splitLevelClassName)}
              >
                {wordObj.characters.map((char, charIndex) => (
                  <span key={charIndex} className={cn("inline-block", elementLevelClassName)}>
                    {char}
                  </span>
                ))}
                {wordObj.needsSpace && <span className="inline-block">&nbsp;</span>}
              </span>
            ))}
          </span>
        </span>

        <motion.span
          animate={
            dimensions
              ? { width: dimensions.width, height: dimensions.height }
              : undefined
          }
          transition={widthTransition}
          style={
            dimensions
              ? { height: dimensions.height }
              : undefined
          }
          className={cn(
            "relative inline-flex items-center justify-center overflow-hidden whitespace-nowrap",
            mainClassName
          )}
        >
          <span className="sr-only">{currentText}</span>
          {!dimensions && (
            <span aria-hidden="true" className="invisible px-[0.04em]">
              {currentText}
            </span>
          )}
          <AnimatePresence mode={animatePresenceMode} initial={animatePresenceInitial}>
            <motion.span
              key={safeIndex}
              className={cn(
                "absolute inset-0 flex flex-nowrap items-center justify-center pointer-events-none",
                splitBy === "lines" ? "flex-col w-full" : ""
              )}
              aria-hidden="true"
            >
              {elements.map(
                (
                  wordObj: { characters: string[]; needsSpace: boolean },
                  wordIndex: number,
                  array: { characters: string[]; needsSpace: boolean }[]
                ) => {
                  const previousCharsCount = array
                    .slice(0, wordIndex)
                    .reduce(
                      (sum: number, w: { characters: string[] }) => sum + w.characters.length,
                      0
                    );
                  return (
                    <span
                      key={wordIndex}
                      className={cn(
                        "inline-flex shrink-0 flex-nowrap whitespace-nowrap px-[0.04em]",
                        splitLevelClassName
                      )}
                    >
                      {wordObj.characters.map((char: string, charIndex: number) => {
                        const charOrder = previousCharsCount + charIndex;
                        const enterDelay = getStaggerDelay(charOrder, totalCharsInCurrent);
                        // Outer edge characters exit first so shrinking pill walls never clip wide words
                        const center = (totalCharsInCurrent - 1) / 2;
                        const maxDist = Math.max(center, 1);
                        const edgeFirstOrder = maxDist - Math.abs(center - charOrder);
                        const exitDelay = edgeFirstOrder * (staggerDuration * 0.65);

                        return (
                          <motion.span
                            key={charIndex}
                            variants={{
                              initial: initial as Target,
                              animate: {
                                ...(animate as TargetAndTransition),
                                transition: {
                                  ...transition,
                                  delay: enterDelay,
                                },
                              },
                              exit: {
                                ...(exit as TargetAndTransition),
                                transition: {
                                  duration: 0.18,
                                  ease: [0.4, 0, 1, 1],
                                  delay: exitDelay,
                                },
                              },
                            }}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className={cn("inline-block shrink-0", elementLevelClassName)}
                          >
                            {char}
                          </motion.span>
                        );
                      })}
                      {wordObj.needsSpace && <span className="inline-block shrink-0">&nbsp;</span>}
                    </span>
                  );
                }
              )}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </span>
    );
  }
);

RotatingText.displayName = "RotatingText";
export default RotatingText;
