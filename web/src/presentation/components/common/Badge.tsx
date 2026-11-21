"use client";

import React from "react";

export type BadgeVariant = "roomCode" | "ready" | "rank" | "neutral" | "error" | "carrot" | "bow";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: React.ReactNode;
}

export function Badge({
  children,
  variant = "neutral",
  icon,
  className = "",
  ...props
}: BadgeProps) {
  const variantClasses = {
    roomCode:
      "bg-[var(--surface)] text-[var(--primary)] border-2 border-[var(--primary)]/50 font-mono font-bold tracking-wider shadow-sm",
    ready:
      "bg-[var(--success)]/15 text-[var(--success)] border border-[var(--success)]/40 font-semibold shadow-sm",
    rank:
      "bg-[#FFA502]/15 text-[#D48800] dark:text-[#FFA502] border border-[#FFA502]/40 font-bold shadow-sm",
    carrot:
      "bg-[var(--accent-carrot)]/15 text-[var(--accent-carrot)] border border-[var(--accent-carrot)]/40 font-bold shadow-sm",
    bow:
      "bg-[var(--accent-bow)]/15 text-[var(--accent-bow)] border border-[var(--accent-bow)]/40 font-bold shadow-sm",
    neutral:
      "bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--border)] font-medium shadow-sm",
    error:
      "bg-[var(--error)]/15 text-[var(--error)] border border-[var(--error)]/40 font-semibold shadow-sm",
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs select-none transition-all duration-200 ${variantClasses} ${className}`}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span className="leading-none">{children}</span>
    </span>
  );
}
