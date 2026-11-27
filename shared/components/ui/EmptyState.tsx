"use client";
import React from "react";
import { cn } from "@/shared/utils/cn";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center px-6 py-12 rounded-2xl bg-canvas-subtle border border-dashed border-theme-strong",
        className
      )}
    >
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-surface border border-theme shadow-xs flex items-center justify-center text-brand-text mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-base sm:text-lg font-extrabold font-display text-main">
        {title}
      </h3>
      {description && (
        <p className="text-xs sm:text-sm text-sub max-w-md mt-1.5 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
