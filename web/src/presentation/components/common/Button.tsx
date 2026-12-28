"use client";

import React, { forwardRef } from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "amber"
  | "bow"
  | "mint"
  | "danger"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = "",
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: "h-[38px] px-4 text-xs font-extrabold tracking-wide rounded-full gap-1.5",
      md: "h-[46px] sm:h-[48px] px-6 text-xs sm:text-sm font-extrabold tracking-wide rounded-full gap-2",
      lg: "h-[52px] sm:h-[54px] px-8 text-sm sm:text-base font-extrabold tracking-wide rounded-full gap-2.5",
    }[size];

    const variantClasses = {
      primary: "btn-tactile-primary transition-all duration-150 ease-out",
      amber: "btn-tactile-amber transition-all duration-150 ease-out",
      bow: "btn-tactile-bow transition-all duration-150 ease-out",
      mint: "btn-tactile-sky transition-all duration-150 ease-out",
      secondary: "btn-tactile-secondary transition-all duration-150 ease-out",
      danger: "btn-tactile-danger transition-all duration-150 ease-out",
      ghost:
        "bg-transparent hover:bg-foreground/5 text-foreground border border-transparent active:scale-95 transition-all duration-150 ease-out",
    }[variant];

    const widthClass = fullWidth ? "w-full" : "w-auto";
    const disabledState = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={disabledState}
        className={`group relative inline-flex items-center justify-center whitespace-nowrap select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:translate-y-0 disabled:shadow-none font-sans ${sizeClasses} ${variantClasses} ${widthClass} ${className}`}
        {...props}
      >
        {isLoading ? (
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>{children}</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 leading-none">
            {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
            <span>{children}</span>
            {rightIcon && (
              <span className="inline-flex shrink-0 transition-transform group-hover:translate-x-0.5">
                {rightIcon}
              </span>
            )}
          </div>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
