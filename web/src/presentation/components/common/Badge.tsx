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
      "bg-[var(--surface)] text-[var(--primary)] border-2 border-[#FF8D1E]/50 dark:border-[#2DD4BF]/50 font-mono font-bold tracking-wider shadow-sm",
    ready:
      "bg-[#10B981]/15 text-[#059669] dark:text-[#34D399] border border-[#10B981]/40 font-semibold shadow-sm",
    rank:
      "bg-[#FFA502]/15 text-[#B45309] dark:text-[#FCD34D] border border-[#FFA502]/40 font-bold shadow-sm",
    carrot:
      "bg-[#FF8D1E]/15 text-[#C2410C] dark:text-[#FFA34D] border border-[#FF8D1E]/40 font-bold shadow-sm",
    bow:
      "bg-[#FF5277]/15 text-[#E11D48] dark:text-[#FF85A1] border border-[#FF5277]/40 font-bold shadow-sm",
    neutral:
      "bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--border)] font-medium shadow-sm",
    error:
      "bg-[#EF4444]/15 text-[#DC2626] dark:text-[#F87171] border border-[#EF4444]/40 font-semibold shadow-sm",
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs whitespace-nowrap select-none transition-all duration-200 ${variantClasses} ${className}`}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span className="leading-none">{children}</span>
    </span>
  );
}
