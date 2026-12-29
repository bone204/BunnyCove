"use client";

import React from "react";
import { motion } from "motion/react";
import type { CaroSymbol } from "../../../domain/entities/caro.entity";

interface CaroPieceProps {
  symbol: CaroSymbol;
  /** Plays the squash-and-stretch stamp drop when mounted. */
  animateDrop?: boolean;
  className?: string;
}

/**
 * Chubby vector pieces: Carrot X (Player 1) and Strawberry Bow O (Player 2).
 */
export function CaroPiece({ symbol, animateDrop = false, className = "" }: CaroPieceProps) {
  const dropMotion = animateDrop
    ? {
        initial: { scale: 0.2, y: -34, rotate: symbol === "X" ? -28 : 24, opacity: 0 },
        animate: {
          scale: [0.2, 1.28, 0.86, 1.06, 1],
          y: [-34, 0, 2, -1, 0],
          rotate: [symbol === "X" ? -28 : 24, 7, -4, 0, 0],
          opacity: [0, 1, 1, 1, 1],
        },
        transition: { duration: 0.58, ease: "easeOut" as const, times: [0, 0.42, 0.62, 0.82, 1] },
      }
    : { initial: false as const };

  return (
    <motion.svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`w-full h-full overflow-visible drop-shadow-sm ${className}`}
      {...dropMotion}
    >
      {symbol === "X" ? (
        <g strokeLinecap="round" fill="none">
          <path d="M26 26 L74 74" className="stroke-carrot-edge" strokeWidth={21} />
          <path d="M74 26 L26 74" className="stroke-carrot-edge" strokeWidth={21} />
          <path d="M26 24 L74 72" className="stroke-carrot" strokeWidth={18} />
          <path d="M74 24 L26 72" className="stroke-carrot" strokeWidth={18} />
          <path d="M32 27 L46 41" className="stroke-carrot-hover" strokeWidth={5} opacity={0.9} />
          <path d="M68 27 L54 41" className="stroke-carrot-hover" strokeWidth={5} opacity={0.9} />
          <path d="M70 10 C 76 2, 88 4, 86 14 C 80 16, 74 15, 70 10 Z" className="fill-success stroke-none" />
          <path d="M70 10 C 62 4, 54 8, 58 16 C 64 18, 68 15, 70 10 Z" className="fill-success stroke-none" opacity={0.85} />
        </g>
      ) : (
        <g fill="none">
          <circle cx="50" cy="54" r="29" className="stroke-bow-edge" strokeWidth={21} />
          <circle cx="50" cy="52" r="29" className="stroke-bow" strokeWidth={18} />
          <path d="M30 40 A 24 24 0 0 1 46 29" className="stroke-bow-hover" strokeWidth={5} strokeLinecap="round" opacity={0.95} />
          <g className="fill-tile stroke-bow-edge" strokeWidth={2.2}>
            <ellipse cx="38" cy="19" rx="11" ry="7" transform="rotate(-24 38 19)" />
            <ellipse cx="62" cy="19" rx="11" ry="7" transform="rotate(24 62 19)" />
            <circle cx="50" cy="21" r="5.4" className="fill-bow-hover" />
          </g>
        </g>
      )}
    </motion.svg>
  );
}
