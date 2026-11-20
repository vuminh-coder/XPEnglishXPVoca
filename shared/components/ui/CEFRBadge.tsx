"use client";
import React from "react";
import { cn } from "@/shared/utils/cn";

export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2" | string;

export interface CEFRBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  level: CEFRLevel;
  size?: "sm" | "md";
}

export const CEFRBadge = React.forwardRef<HTMLSpanElement, CEFRBadgeProps>(
  ({ level, size = "sm", className, ...props }, ref) => {
    const lvl = level.toUpperCase();

    const colorStyles: Record<string, string> = {
      A1: "bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800/60",
      A2: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60",
      B1: "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/60",
      B2: "bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-sky-300 border-blue-200 dark:border-blue-800/60",
      C1: "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60",
      C2: "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60",
    };

    const style =
      colorStyles[lvl] ||
      "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700";

    const sizeStyles = {
      sm: "px-2 py-0.5 text-xs",
      md: "px-2.5 py-1 text-xs",
    };

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-black tracking-wide rounded-lg border select-none font-display whitespace-nowrap",
          style,
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {lvl}
      </span>
    );
  }
);

CEFRBadge.displayName = "CEFRBadge";
