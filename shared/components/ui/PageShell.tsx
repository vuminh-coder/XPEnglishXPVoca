import React from "react";
import { cn } from "@/shared/utils/cn";

export interface PageShellProps {
  children: React.ReactNode;
  className?: string;
  surface?: "warm" | "subtle";
}

export function PageShell({
  children,
  className,
  surface = "warm",
}: PageShellProps) {
  return (
    <div
      className={cn(
        "min-h-[100dvh] w-full pb-24 sm:pb-10 text-main",
        surface === "warm"
          ? "bg-canvas"
          : "bg-canvas-subtle",
        className
      )}
    >
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-4 sm:py-6 space-y-6">
        {children}
      </div>
    </div>
  );
}

export interface ContentSectionProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  tone?: "plain" | "subtle";
  children: React.ReactNode;
  className?: string;
}

export function ContentSection({
  title,
  description,
  action,
  tone = "plain",
  children,
  className,
}: ContentSectionProps) {
  return (
    <section
      className={cn(
        "space-y-4",
        tone === "subtle" &&
          "p-4 sm:p-6 rounded-2xl bg-canvas-subtle",
        className
      )}
    >
      {(title || description || action) && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            {title && (
              <h2 className="text-lg sm:text-xl font-extrabold font-display tracking-tight text-main">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-xs sm:text-sm text-sub mt-0.5">
                {description}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
