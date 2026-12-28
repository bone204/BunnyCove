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
    const segmenter = new Intl.Segmenter("vi", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (seg) => seg.segment);
  }
  return Array.from(text);
};

export const RotatingText = forwardRef<RotatingTextRef, RotatingTextProps>(
  (
    {
      texts,
      transition = { type: "spring", damping: 25, stiffness: 300 },
      initial = { y: "100%", opacity: 0 },
      animate = { y: 0, opacity: 1 },
      exit = { y: "-120%", opacity: 0 },
      animatePresenceMode = "popLayout",
      animatePresenceInitial = false,
      rotationInterval = 2800,
      staggerDuration = 0.02,
      staggerFrom = "last",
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
    const [containerWidth, setContainerWidth] = useState<number | undefined>(undefined);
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

    const measureWidth = useCallback(() => {
      if (!probeRef.current) return;
      const measured = Math.ceil(probeRef.current.getBoundingClientRect().width);
      if (measured > 0) {
        setContainerWidth(measured + 6);
      }
    }, []);

    useLayoutEffect(() => {
      measureWidth();
    }, [currentText, mainClassName, measureWidth]);

    useEffect(() => {
      if (typeof window === "undefined") return;
      window.addEventListener("resize", measureWidth);
      if (document.fonts?.ready) {
        document.fonts.ready.then(measureWidth).catch(() => {});
      }
      return () => window.removeEventListener("resize", measureWidth);
    }, [measureWidth]);

    const getStaggerDelay = useCallback(
      (index: number, totalChars: number): number => {
        if (staggerFrom === "first") return index * staggerDuration;
        if (staggerFrom === "last") return (totalChars - 1 - index) * staggerDuration;
        if (staggerFrom === "center") {
          const center = Math.floor(totalChars / 2);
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

    return (
      <span
        className={cn("relative inline-flex items-center justify-center", className)}
        style={style}
      >
        <span
          ref={probeRef}
          aria-hidden="true"
          className={cn(mainClassName)}
          style={{
            position: "fixed",
            visibility: "hidden",
            pointerEvents: "none",
            whiteSpace: "nowrap",
            left: "-9999px",
          }}
        >
          {currentText}
        </span>

        <motion.span
          animate={containerWidth ? { width: containerWidth } : undefined}
          transition={transition}
          className={cn(
            "relative inline-flex overflow-hidden items-center justify-center whitespace-nowrap",
            mainClassName
          )}
        >
          <span className="sr-only">{currentText}</span>
          <AnimatePresence mode={animatePresenceMode} initial={animatePresenceInitial}>
            <motion.span
              key={safeIndex}
              className={cn(
                "flex flex-nowrap items-center justify-center",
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
                        "inline-flex flex-nowrap whitespace-nowrap",
                        splitLevelClassName
                      )}
                    >
                      {wordObj.characters.map((char: string, charIndex: number) => (
                        <motion.span
                          key={charIndex}
                          initial={initial}
                          animate={animate}
                          exit={exit}
                          transition={{
                            ...transition,
                            delay: getStaggerDelay(
                              previousCharsCount + charIndex,
                              totalCharsInCurrent
                            ),
                          }}
                          className={cn("inline-block", elementLevelClassName)}
                        >
                          {char}
                        </motion.span>
                      ))}
                      {wordObj.needsSpace && <span className="inline-block">&nbsp;</span>}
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
