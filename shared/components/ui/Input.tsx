"use client";
import React, { useId } from "react";
import { cn } from "@/shared/utils/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hideLabel?: boolean;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id: providedId,
      label,
      hideLabel = false,
      helperText,
      error,
      leftIcon,
      rightSlot,
      containerClassName,
      className,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = providedId || generatedId;

    return (
      <div className={cn("flex flex-col gap-1.5 w-full", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              hideLabel
                ? "sr-only"
                : "text-xs font-bold text-sub tracking-wide"
            )}
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3.5 text-muted-theme pointer-events-none flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error)}
            className={cn(
              "w-full min-h-[2.75rem] rounded-xl border-[1.5px] bg-surface-input text-base sm:text-sm font-medium text-main placeholder:text-muted-theme transition-[background-color,border-color,box-shadow] duration-150 focus:bg-surface focus:outline-none focus:ring-3 disabled:opacity-50 disabled:cursor-not-allowed",
              leftIcon ? "pl-10" : "pl-3.5",
              rightSlot ? "pr-10" : "pr-3.5",
              error
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                : "border-theme hover:border-theme-strong focus:border-brand focus:ring-brand/15",
              className
            )}
            {...props}
          />
          {rightSlot && (
            <span className="absolute right-3 flex items-center">{rightSlot}</span>
          )}
        </div>
        {error ? (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
