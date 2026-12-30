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
