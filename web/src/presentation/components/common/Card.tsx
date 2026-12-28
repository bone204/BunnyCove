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
        className={`rounded-[24px] bg-surface text-foreground border border-border p-6 card-shadow transition-all duration-200 ease-out relative overflow-hidden ${
          interactive
            ? "cursor-pointer hover:border-border-strong hover:-translate-y-1 hover:card-shadow-hover active:translate-y-0 active:scale-[0.99] select-none group"
            : ""
        } ${glow ? "border-primary/35" : ""} ${className}`}
        {...props}
      >
        <div className="relative z-10 flex flex-col flex-1 h-full [justify-content:inherit]">
          {children}
        </div>
      </div>
    );
  }
);

Card.displayName = "Card";
