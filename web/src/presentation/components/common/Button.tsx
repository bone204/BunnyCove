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
    // Sizing for sleek, organic capsule pill buttons (Chumbi Valley Style)
    const sizeClasses = {
      sm: "h-[38px] px-4 text-xs font-black tracking-wider uppercase rounded-full gap-1.5",
      md: "h-[46px] sm:h-[48px] px-6 text-xs sm:text-sm font-black tracking-wider uppercase rounded-full gap-2",
      lg: "h-[52px] sm:h-[54px] px-8 text-sm sm:text-base font-black tracking-wider uppercase rounded-full gap-2.5",
    }[size];

    // Clean, high-end organic game palette (Seamless 3D tactile depth + smooth ambient glow)
    const variantClasses = {
      // 1. Primary (Bunny Honey Carrot in Light, Spirit Mint in Dark)
      primary:
        "bg-[#FF8D1E] hover:bg-[#F07A0B] text-white dark:bg-[#2DD4BF] dark:text-[#0A1410] dark:hover:bg-[#5EEAD4] border-2 border-[#D96B00] dark:border-[#14B8A6] shadow-[0_4px_0_0_#D96B00,0_8px_16px_-4px_rgba(255,141,30,0.35)] dark:shadow-[0_4px_0_0_#0F766E,0_8px_16px_-4px_rgba(45,212,191,0.25)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_#D96B00,0_12px_20px_-4px_rgba(255,141,30,0.45)] dark:hover:shadow-[0_5px_0_0_#0F766E,0_12px_20px_-4px_rgba(45,212,191,0.35)] active:translate-y-[2px] active:shadow-[0_1px_0_0_#D96B00,0_4px_8px_-2px_rgba(255,141,30,0.2)] dark:active:shadow-[0_1px_0_0_#0F766E,0_4px_8px_-2px_rgba(45,212,191,0.15)] transition-all duration-150 ease-out",

      // 2. Fresh Crunchy Carrot (Organic Warm Orange)
      amber:
        "bg-[#FF851B] hover:bg-[#E6730A] text-white border-2 border-[#D96500] shadow-[0_4px_0_0_#D96500,0_8px_16px_-4px_rgba(255,133,27,0.35)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_#D96500,0_12px_20px_-4px_rgba(255,133,27,0.45)] active:translate-y-[2px] active:shadow-[0_1px_0_0_#D96500,0_4px_8px_-2px_rgba(255,133,27,0.2)] transition-all duration-150 ease-out",

      // 3. Sweet Berry Bow (Organic Soft Strawberry Pink)
      bow:
        "bg-[#FF5277] hover:bg-[#EB3D64] text-white border-2 border-[#D62850] shadow-[0_4px_0_0_#D62850,0_8px_16px_-4px_rgba(255,82,119,0.35)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_#D62850,0_12px_20px_-4px_rgba(255,82,119,0.45)] active:translate-y-[2px] active:shadow-[0_1px_0_0_#D62850,0_4px_8px_-2px_rgba(255,82,119,0.2)] transition-all duration-150 ease-out",

      // 4. Fresh Sky Spirit (Cloud Azure in Light, Spirit Mint in Dark)
      mint:
        "bg-[#0EA5E9] hover:bg-[#0284C7] text-white dark:bg-[#2DD4BF] dark:text-[#0A1410] dark:hover:bg-[#5EEAD4] border-2 border-[#0284C7] dark:border-[#14B8A6] shadow-[0_4px_0_0_#0284C7,0_8px_16px_-4px_rgba(14,165,233,0.35)] dark:shadow-[0_4px_0_0_#0F766E,0_8px_16px_-4px_rgba(45,212,191,0.25)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_#0284C7,0_12px_20px_-4px_rgba(14,165,233,0.45)] dark:hover:shadow-[0_5px_0_0_#0F766E,0_12px_20px_-4px_rgba(45,212,191,0.35)] active:translate-y-[2px] active:shadow-[0_1px_0_0_#0284C7,0_4px_8px_-2px_rgba(14,165,233,0.2)] dark:active:shadow-[0_1px_0_0_#0F766E,0_4px_8px_-2px_rgba(45,212,191,0.15)] transition-all duration-150 ease-out",

      // 5. Secondary (Porcelain Cream in Light, Starlit Slate in Dark)
      secondary:
        "bg-white dark:bg-[#132338] text-[#2A1D13] dark:text-[#F0F6FF] border-2 border-[#E8DCCB] dark:border-[#233A5E] hover:border-[#FF8D1E] dark:hover:border-[#2DD4BF] shadow-[0_4px_0_0_#D8C8B3,0_6px_12px_-2px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_0_0_#0C1624,0_6px_12px_-2px_rgba(0,0,0,0.3)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_#D8C8B3,0_10px_16px_-2px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_5px_0_0_#0C1624,0_10px_16px_-2px_rgba(0,0,0,0.4)] active:translate-y-[2px] active:shadow-[0_1px_0_0_#D8C8B3] dark:active:shadow-[0_1px_0_0_#0C1624] transition-all duration-150 ease-out",

      // 6. Danger / Cherry Tart
      danger:
        "bg-[#EF4444] hover:bg-[#DC2626] text-white border-2 border-[#B91C1C] shadow-[0_4px_0_0_#991B1B,0_8px_16px_-4px_rgba(239,68,68,0.35)] hover:-translate-y-0.5 hover:shadow-[0_5px_0_0_#991B1B,0_12px_20px_-4px_rgba(239,68,68,0.45)] active:translate-y-[2px] active:shadow-[0_1px_0_0_#991B1B] transition-all duration-150 ease-out",

      // 7. Ghost
      ghost:
        "bg-transparent hover:bg-black/5 dark:hover:bg-white/10 text-[var(--foreground)] border-2 border-transparent active:scale-95 transition-all duration-150 ease-out",
    }[variant];

    const widthClass = fullWidth ? "w-full" : "w-auto";
    const disabledState = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={disabledState}
        className={`group relative inline-flex items-center justify-center whitespace-nowrap select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:active:translate-y-0 disabled:shadow-none font-sans ${sizeClasses} ${variantClasses} ${widthClass} ${className}`}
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
              <span className="inline-flex shrink-0 transition-transform group-hover:scale-110">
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
