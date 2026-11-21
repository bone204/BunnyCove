"use client";

import React, { forwardRef } from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  glow?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ children, interactive = false, glow = false, className = "", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={`rounded-[22px] bg-[var(--surface)] text-[var(--foreground)] border border-[var(--border)] p-6 card-shadow transition-all duration-300 ease-out relative overflow-hidden ${
          interactive
            ? "cursor-pointer hover:border-[var(--primary)]/60 hover:-translate-y-1 hover:shadow-xl active:translate-y-0 active:scale-[0.99] select-none group"
            : ""
        } ${glow ? "honey-glow border-[var(--primary)]/40" : ""} ${className}`}
        {...props}
      >
        {/* Subtle warm corner glow */}
        <div className="pointer-events-none absolute -top-12 -right-12 w-28 h-28 rounded-full bg-[var(--primary)]/5 blur-2xl transition-opacity group-hover:bg-[var(--primary)]/10" />
        <div className="relative z-10">{children}</div>
      </div>
    );
  }
);

Card.displayName = "Card";
