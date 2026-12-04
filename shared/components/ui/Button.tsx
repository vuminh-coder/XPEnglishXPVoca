"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/shared/utils/cn";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "tonal" | "success" | "danger" | "ghost" | "bezel";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "relative inline-flex items-center justify-center font-bold transition-[background-color,border-color,color,box-shadow,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)] focus-visible:ring-brand disabled:opacity-50 disabled:pointer-events-none rounded-xl cursor-pointer select-none";

    const variants = {
      primary:
        "bg-brand hover:bg-brand-hover text-white border border-transparent border-b-[3px] border-b-brand-lip shadow-xs hover:shadow-sm active:translate-y-[1px] active:border-b",
      secondary:
        "bg-surface border border-theme border-b-[3px] border-b-theme-strong text-main hover:bg-surface-hover hover:border-theme-strong active:translate-y-[1px] active:border-b",
      tonal:
        "bg-brand-tint text-brand-text border border-brand-subtle hover:opacity-90",
      success:
        "bg-emerald-600 hover:bg-emerald-700 text-white border border-transparent border-b-[3px] border-b-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-600 dark:border-b-emerald-700 shadow-xs hover:shadow-sm active:translate-y-[1px] active:border-b",
      danger:
        "bg-rose-600 hover:bg-rose-700 text-white border border-transparent border-b-[3px] border-b-rose-800 dark:bg-rose-500 dark:hover:bg-rose-600 dark:border-b-rose-700 shadow-xs hover:shadow-sm active:translate-y-[1px] active:border-b",
      ghost:
        "bg-transparent text-sub hover:bg-surface-hover hover:text-main",
      bezel:
        "bg-surface text-main border border-theme border-b-[3px] border-b-theme-strong shadow-xs hover:bg-surface-hover",
    };

    const sizes = {
      sm: "px-3.5 py-2 text-xs gap-1.5 min-h-[2.25rem]",
      md: "px-5 py-2.5 text-sm gap-2 min-h-[2.625rem]",
      lg: "px-6 py-3 text-base gap-2.5 min-h-[3rem]",
    };

    return (
      <motion.button
        ref={ref}
        disabled={disabled || isLoading}
        whileTap={disabled || isLoading ? {} : { scale: 0.985 }}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...(props as any)}
      >
        {isLoading && (
          <svg
            className="animate-spin -ml-1 mr-1.5 h-4 w-4 text-current shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {!isLoading && leftIcon && <span className="shrink-0">{leftIcon}</span>}
        {children}
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
