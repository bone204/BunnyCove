"use client";

import React from "react";
import type { BunnyStickerId } from "../../../domain/entities/chat.entity";

interface BunnyStickerArtProps {
  stickerId: string;
  className?: string;
  animated?: boolean;
}

const INK = "stroke-bunny-ink";
const INK_FILL = "fill-bunny-ink";

function Ears({ droop = false }: { droop?: boolean }) {
  return (
    <g className={INK} strokeWidth={3}>
      <g className="animate-ear-flop" transform={droop ? "rotate(-14 34 40)" : undefined}>
        <ellipse cx="34" cy="24" rx="9.5" ry="20" className="fill-bunny-fur" />
        <ellipse cx="34" cy="26" rx="4.6" ry="13" className="fill-bunny-ear stroke-none" />
      </g>
      <g transform={droop ? "rotate(14 66 40)" : undefined}>
        <ellipse cx="66" cy="24" rx="9.5" ry="20" className="fill-bunny-fur" />
        <ellipse cx="66" cy="26" rx="4.6" ry="13" className="fill-bunny-ear stroke-none" />
      </g>
    </g>
  );
}

function Head() {
  return (
    <g>
      <ellipse cx="50" cy="62" rx="34" ry="30" className={`fill-bunny-fur ${INK}`} strokeWidth={3} />
      <ellipse cx="50" cy="78" rx="22" ry="9" className="fill-bunny-shade" opacity={0.55} />
      <circle cx="29" cy="68" r="5.2" className="fill-bunny-blush" opacity={0.75} />
      <circle cx="71" cy="68" r="5.2" className="fill-bunny-blush" opacity={0.75} />
      <ellipse cx="50" cy="63" rx="3.4" ry="2.6" className="fill-bunny-blush" />
    </g>
  );
}

function Face({ id }: { id: BunnyStickerId }) {
  switch (id) {
    case "bunny_happy":
      return (
        <g fill="none" strokeLinecap="round" className={INK} strokeWidth={3.4}>
          <path d="M31 57 Q37 49 43 57" />
          <path d="M57 57 Q63 49 69 57" />
          <path d="M42 68 Q50 77 58 68" />
        </g>
      );
    case "bunny_angry":
      return (
        <g strokeLinecap="round" className={INK} strokeWidth={3.4} fill="none">
          <path d="M30 47 L44 53" />
          <path d="M70 47 L56 53" />
          <circle cx="38" cy="59" r="3.4" className={INK_FILL} stroke="none" />
          <circle cx="62" cy="59" r="3.4" className={INK_FILL} stroke="none" />
          <path d="M42 74 Q50 67 58 74" />
          <path d="M80 28 L86 22 M84 32 L92 30 M78 22 L80 14" className="stroke-error" strokeWidth={3} />
        </g>
      );
    case "bunny_love":
      return (
        <g>
          <path d="M38 61 C28 55 30 48 36 48 C38 48 38 50 38 51 C38 50 39 48 41 48 C47 48 48 55 38 61 Z" className="fill-bow stroke-bow-edge" strokeWidth={1.6} />
          <path d="M62 61 C52 55 54 48 60 48 C62 48 62 50 62 51 C62 50 63 48 65 48 C71 48 72 55 62 61 Z" className="fill-bow stroke-bow-edge" strokeWidth={1.6} />
          <path d="M43 69 Q50 75 57 69" fill="none" strokeLinecap="round" className={INK} strokeWidth={3.2} />
          <path d="M84 20 C80 17 80 12 84 12 C88 12 88 17 84 20 Z" className="fill-bow animate-zzz" />
          <path d="M14 30 C10 27 10 22 14 22 C18 22 18 27 14 30 Z" className="fill-bow animate-zzz" style={{ animationDelay: "0.7s" }} />
        </g>
      );
    case "bunny_playful":
      return (
        <g strokeLinecap="round" fill="none">
          <circle cx="38" cy="57" r="3.6" className={INK_FILL} stroke="none" />
          <path d="M57 57 Q63 50 69 57" className={INK} strokeWidth={3.4} />
          <path d="M40 68 Q50 76 60 68" className={INK} strokeWidth={3.2} />
          <path d="M50 73 Q50 84 57 82 Q60 76 56 72 Z" className="fill-bunny-blush stroke-bunny-ink" strokeWidth={2} />
        </g>
      );
    case "bunny_crying":
      return (
        <g strokeLinecap="round" fill="none">
          <path d="M31 58 Q37 52 43 58" className={INK} strokeWidth={3.4} />
          <path d="M57 58 Q63 52 69 58" className={INK} strokeWidth={3.4} />
          <path d="M42 75 Q50 67 58 75" className={INK} strokeWidth={3.2} />
          <ellipse cx="35" cy="64" rx="3" ry="4.5" className="fill-bunny-tear animate-tear" stroke="none" />
          <ellipse cx="65" cy="64" rx="3" ry="4.5" className="fill-bunny-tear animate-tear" style={{ animationDelay: "0.5s" }} stroke="none" />
        </g>
      );
    case "bunny_cheer":
      return (
        <g>
          <g fill="none" strokeLinecap="round" className={INK} strokeWidth={3.4}>
            <path d="M31 57 Q37 49 43 57" />
            <path d="M57 57 Q63 49 69 57" />
          </g>
          <path d="M40 67 Q50 84 60 67 Z" className={`${INK_FILL} stroke-bunny-ink`} strokeWidth={2} strokeLinejoin="round" />
          <path d="M45 74 Q50 79 55 74 Q50 71 45 74 Z" className="fill-bunny-blush" />
          <path d="M12 26 L15 33 L22 34 L17 39 L18 46 L12 42 L6 46 L7 39 L2 34 L9 33 Z" className="fill-honey animate-zzz" />
          <path d="M88 18 L90 23 L95 24 L91 27 L92 32 L88 29 L84 32 L85 27 L81 24 L86 23 Z" className="fill-carrot animate-zzz" style={{ animationDelay: "0.8s" }} />
        </g>
      );
    case "bunny_sleepy":
      return (
        <g strokeLinecap="round" fill="none">
          <path d="M31 58 L43 58" className={INK} strokeWidth={3.4} />
          <path d="M57 58 L69 58" className={INK} strokeWidth={3.4} />
          <ellipse cx="50" cy="72" rx="3.4" ry="4" className={INK_FILL} stroke="none" />
          <g className="fill-skyIsle stroke-none" fontWeight={900} fontSize={13}>
            <text x="76" y="30" className="animate-zzz">Z</text>
            <text x="85" y="18" className="animate-zzz" style={{ animationDelay: "0.9s" }}>z</text>
          </g>
        </g>
      );
    case "bunny_shocked":
    default:
      return (
        <g>
          <circle cx="37" cy="57" r="7" className="fill-tile stroke-bunny-ink" strokeWidth={2.4} />
          <circle cx="63" cy="57" r="7" className="fill-tile stroke-bunny-ink" strokeWidth={2.4} />
          <circle cx="37" cy="58" r="2.6" className={INK_FILL} />
          <circle cx="63" cy="58" r="2.6" className={INK_FILL} />
          <ellipse cx="50" cy="75" rx="5" ry="6.5" className={INK_FILL} />
          <path d="M84 36 C80 42 78 45 82 48 C86 46 88 42 84 36 Z" className="fill-bunny-tear animate-tear" />
        </g>
      );
  }
}

/**
 * Bespoke vector chibi bunny stickers. Rendered locally so a sticker never shows a broken image.
 */
export function BunnyStickerArt({ stickerId, className = "", animated = true }: BunnyStickerArtProps) {
  const id = stickerId as BunnyStickerId;
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`select-none overflow-visible ${animated ? "animate-sticker-bob" : ""} ${className}`}
    >
      <Ears droop={id === "bunny_crying" || id === "bunny_sleepy"} />
      <Head />
      <Face id={id} />
    </svg>
  );
}
