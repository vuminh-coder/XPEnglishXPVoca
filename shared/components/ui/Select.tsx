"use client";
import React, { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/shared/utils/cn";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hideLabel?: boolean;
  options?: SelectOption[];
  error?: string;
  containerClassName?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      id: providedId,
      label,
      hideLabel = false,
      options,
      error,
      containerClassName,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const selectId = providedId || generatedId;

    return (
      <div className={cn("flex flex-col gap-1.5 w-full", containerClassName)}>
        {label && (
          <label
            htmlFor={selectId}
            className={cn(
              hideLabel
                ? "sr-only"
                : "text-xs font-bold text-sub tracking-wide"
            )}
          >
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            aria-invalid={Boolean(error)}
            className={cn(
              "w-full min-h-[2.75rem] appearance-none rounded-xl border-[1.5px] bg-surface-input pl-3.5 pr-10 text-base sm:text-sm font-semibold text-main transition-[background-color,border-color,box-shadow] duration-150 focus:bg-surface focus:outline-none focus:ring-3 cursor-pointer disabled:opacity-50",
              error
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15"
                : "border-theme hover:border-theme-strong focus:border-brand focus:ring-brand/15",
              className
            )}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.disabled}
                    className="bg-surface text-main"
                  >
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <ChevronDown className="w-4 h-4 text-muted-theme pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
        </div>
        {error && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{error}</p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
