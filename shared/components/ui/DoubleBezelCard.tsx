"use client";
import React from "react";
import { cn } from "@/shared/utils/cn";

export interface DoubleBezelCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  outerClassName?: string;
  innerClassName?: string;
  hoverable?: boolean;
}

export const DoubleBezelCard = React.forwardRef<HTMLDivElement, DoubleBezelCardProps>(
  ({ children, outerClassName, innerClassName, hoverable = false, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "group relative p-1.5 rounded-2xl bg-canvas-subtle border border-theme shadow-[0_2px_8px_-2px_rgba(15,23,42,0.05)] transition-[border-color,box-shadow] duration-200",
          hoverable && "hover:border-theme-strong hover:shadow-[0_10px_24px_-6px_rgba(15,23,42,0.09)]",
          outerClassName,
          className
        )}
        {...props}
      >
        {/* Inner Core with concentric border radius: rounded-xl (calc(16px - 6px) ≈ 10-12px) */}
        <div
          className={cn(
            "w-full h-full p-5 rounded-xl bg-surface border border-theme/80 transition-transform duration-200",
            hoverable && "group-hover:scale-[0.996]",
            innerClassName
          )}
        >
          {children}
        </div>
      </div>
    );
  }
);

DoubleBezelCard.displayName = "DoubleBezelCard";
