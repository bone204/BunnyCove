"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Crown } from "lucide-react";
import { AppDefaults } from "../../../infrastructure/constants/defaults";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface AvatarProps {
  src?: string | null;
  alt?: string;
  name?: string;
  size?: AvatarSize;
  isHost?: boolean;
  isOnline?: boolean;
  className?: string;
}

export function Avatar({
  src,
  alt = "Avatar",
  name,
  size = "md",
  isHost = false,
  isOnline,
  className = "",
}: AvatarProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const sizeConfig = {
    xs: { px: 28, class: "w-7 h-7 text-[11px]", crownClass: "w-3 h-3 -top-1.5 -right-1" },
    sm: { px: 36, class: "w-9 h-9 text-xs", crownClass: "w-3.5 h-3.5 -top-2 -right-1" },
    md: { px: 48, class: "w-12 h-12 text-sm", crownClass: "w-4 h-4 -top-2 -right-1" },
    lg: { px: 64, class: "w-16 h-16 text-base", crownClass: "w-5 h-5 -top-2.5 -right-1.5" },
    xl: { px: 84, class: "w-21 h-21 text-xl", crownClass: "w-6 h-6 -top-3 -right-2" },
  }[size];

  const getInitials = (text?: string): string => {
    if (!text || !text.trim()) return "🐰";
    const parts = text.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return text.trim().substring(0, 2).toUpperCase();
  };

  // Only load custom uploaded avatar URLs; gracefully render stylized initials/mascot when default placeholder or error occurs
  const isPlaceholderUrl = !src || src === AppDefaults.defaultAvatarUrl;
  const shouldRenderImage = !isPlaceholderUrl && !hasError;

  return (
    <div className={`relative inline-flex shrink-0 select-none ${className}`}>
      <div
        className={`relative overflow-hidden rounded-full border-2 border-[#FED7AA] dark:border-[#2DD4BF]/45 bg-gradient-to-br from-[#FFF4E6] to-[#FFE0B2] dark:from-[#162C46] dark:to-[#1E3A5F] flex items-center justify-center font-black text-[#C2410C] dark:text-[#5EEAD4] shadow-xs ${sizeConfig.class}`}
      >
        {shouldRenderImage ? (
          <Image
            src={src}
            alt={alt}
            width={sizeConfig.px}
            height={sizeConfig.px}
            className="w-full h-full object-cover"
            onError={() => setHasError(true)}
            unoptimized
          />
        ) : (
          <span className="leading-none">{getInitials(name)}</span>
        )}
      </div>

      {/* Host Crown Icon */}
      {isHost && (
        <div
          className={`absolute z-10 flex items-center justify-center p-0.5 rounded-full bg-[#F59E0B] text-white shadow-md ${sizeConfig.crownClass}`}
          title="Host"
        >
          <Crown className="w-full h-full fill-current" />
        </div>
      )}

      {/* Online indicator dot */}
      {isOnline !== undefined && (
        <span
          className={`absolute bottom-0 right-0 rounded-full border-2 border-[var(--surface)] ${
            isOnline ? "bg-[#10B981]" : "bg-[var(--text-secondary)]"
          } ${
            size === "xs" || size === "sm"
              ? "w-2.5 h-2.5"
              : "w-3.5 h-3.5"
          }`}
          title={isOnline ? "Online" : "Offline"}
        />
      )}
    </div>
  );
}
