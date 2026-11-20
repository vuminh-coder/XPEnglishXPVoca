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
        "flex flex-col items-center justify-center text-center px-6 py-12 rounded-2xl bg-[#f5f7fa] dark:bg-slate-900/60 border border-dashed border-slate-200 dark:border-slate-800",
        className
      )}
    >
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 shadow-xs flex items-center justify-center text-[#0059bb] dark:text-sky-400 mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-base sm:text-lg font-extrabold font-display text-slate-900 dark:text-white">
        {title}
      </h3>
      {description && (
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mt-1.5 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
