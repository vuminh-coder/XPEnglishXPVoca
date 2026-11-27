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
        "bg-surface border border-theme shadow-[0_2px_8px_-2px_rgba(15,23,42,0.05),0_1px_2px_-1px_rgba(15,23,42,0.03)]",
      subtle:
        "bg-canvas-subtle border border-transparent",
      panel:
        "bg-surface border border-theme shadow-xs",
      bezel:
        "bg-surface border border-theme shadow-[0_2px_8px_-2px_rgba(15,23,42,0.05)]",
      glass:
        "bg-surface/85 backdrop-blur-xl border border-theme shadow-xs",
    };

    const hoverStyles = hoverable
      ? "hover:-translate-y-0.5 hover:border-theme-strong hover:shadow-[0_10px_24px_-6px_rgba(15,23,42,0.09)] cursor-pointer"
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
