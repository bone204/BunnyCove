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
      "bg-surface-elevated text-primary border border-primary/35 font-mono font-bold tracking-wider",
    ready:
      "bg-success-soft text-success-text font-semibold",
    rank:
      "bg-honey-surface text-honey-text font-bold",
    carrot:
      "bg-carrot-surface text-carrot-text font-bold",
    bow:
      "bg-bow-surface text-bow-text font-bold",
    neutral:
      "bg-surface-subtle text-textSecondary font-semibold",
    error:
      "bg-error-soft text-error-text font-semibold",
  }[variant];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs whitespace-nowrap select-none transition-colors duration-200 ${variantClasses} ${className}`}
      {...props}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      <span className="leading-none">{children}</span>
    </span>
  );
}
