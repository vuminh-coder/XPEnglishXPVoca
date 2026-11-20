"use client";
import React from "react";
import { cn } from "@/shared/utils/cn";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "subtle" | "panel" | "bezel" | "glass";
  hoverable?: boolean;
  noPadding?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = "default",
      hoverable = false,
      noPadding = false,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "rounded-2xl transition-[border-color,box-shadow,transform,background-color] duration-200 relative overflow-hidden";

    const variants = {
      default:
        "bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.05),0_1px_2px_-1px_rgba(15,23,42,0.03)]",
      subtle:
        "bg-[#f5f7fa] dark:bg-slate-900/70 border border-transparent",
      panel:
        "bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs",
      bezel:
        "bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.05)]",
      glass:
        "bg-white/85 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xs",
    };

    const hoverStyles = hoverable
      ? "hover:-translate-y-0.5 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-[0_10px_24px_-6px_rgba(15,23,42,0.09)] cursor-pointer"
      : "";

    const bodyPadding = noPadding ? "h-full w-full" : "p-5 h-full w-full";

    return (
      <div
        ref={ref}
        className={cn(baseStyles, variants[variant], hoverStyles, className)}
        {...props}
      >
        {variant === "bezel" ? (
          <div className={cn("bezel-inner", bodyPadding)}>{children}</div>
        ) : (
          <div className={bodyPadding}>{children}</div>
        )}
      </div>
    );
  }
);

Card.displayName = "Card";
