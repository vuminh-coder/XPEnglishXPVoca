"use client";
import React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/shared/utils/cn";

export interface NestedActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: "primary" | "secondary" | "ghost" | "gradient";
  icon?: React.ReactNode;
}

export const NestedActionButton = React.forwardRef<
  HTMLButtonElement,
  NestedActionButtonProps
>(({ label, variant = "primary", icon, className, ...props }, ref) => {
  return (
    <button
      ref={ref}
      className={cn(
        "group inline-flex items-center justify-between gap-3 px-5 py-2.5 rounded-full font-bold text-sm transition-all duration-300 active:scale-98 cursor-pointer select-none",
        variant === "primary" &&
          "bg-brand hover:bg-brand-hover text-white shadow-lg border border-b-2 border-brand-lip",
        variant === "gradient" &&
          "bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-accent-ai)] to-[var(--color-primary-hover)] hover:opacity-95 text-white shadow-lg border border-white/20",
        variant === "secondary" &&
          "bg-canvas-subtle text-main border border-theme hover:bg-surface-hover",
        variant === "ghost" &&
          "bg-transparent text-sub hover:bg-surface-hover hover:text-main",
        className
      )}
      {...props}
    >
      <span className="whitespace-nowrap">{label}</span>
      {/* Trailing Icon Pill Enclosure */}
      <div className="w-7 h-7 rounded-full bg-white/20 dark:bg-black/20 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:scale-105">
        {icon || <ArrowRight className="w-3.5 h-3.5 text-current stroke-[2.5]" />}
      </div>
    </button>
  );
});

NestedActionButton.displayName = "NestedActionButton";
