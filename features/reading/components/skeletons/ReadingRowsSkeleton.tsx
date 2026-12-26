"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export function ReadingCardShimmer({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col select-none ${className}`}>
      <ShimmerBox className="w-full aspect-[16/10] rounded-xl" />

      <div className="pt-2.5 space-y-2">
        <ShimmerBox className="h-3 w-28 rounded-full" />
        <div className="space-y-1.5">
          <ShimmerBox className="h-3.5 w-full rounded-md" />
          <ShimmerBox className="h-3.5 w-4/5 rounded-md opacity-70" />
        </div>
        <ShimmerBox className="h-3 w-24 rounded-full opacity-70" />
      </div>
    </div>
  );
}

const READING_ROW_SPECS = [
  {
    badgeText: "A1 - A2",
    title: "Bài đọc cơ bản & giao tiếp",
    badgeClass: "bg-brand-tint text-brand-text border-brand-subtle",
  },
  {
    badgeText: "B1 - C2",
    title: "Bài đọc học thuật & chuyên sâu",
    badgeClass:
      "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/60",
  },
] as const;

/**
 * Framed shelf skeleton for `/study/reading`: keeps `A1 - A2` / `B1 - C2` section badges,
 * titles, and bordered carousel navigation arrows mounted immediately while shimmering inner 16:10 tiles.
 */
export function ReadingRowsSkeleton() {
  return (
    <div className="space-y-6 sm:space-y-7">
      {READING_ROW_SPECS.map((section) => (
        <section key={section.badgeText} className="space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <span
                className={`px-2.5 py-0.5 rounded-full font-mono font-bold text-xs whitespace-nowrap shrink-0 border ${section.badgeClass}`}
              >
                {section.badgeText}
              </span>
              <h2 className="text-[0.9375rem] sm:text-lg font-bold text-main font-display tracking-tight truncate">
                {section.title}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span aria-busy="true" className="mr-1 inline-flex">
                <ShimmerBox className="h-3.5 w-8 rounded" />
              </span>
              <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub opacity-40 flex items-center justify-center shadow-2xs">
                <ChevronLeft className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              </span>
              <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub opacity-40 flex items-center justify-center shadow-2xs">
                <ChevronRight className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div
            aria-busy="true"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5"
          >
            {[1, 2, 3, 4, 5].map((i) => (
              <ReadingCardShimmer
                key={i}
                className={i > 1 ? "hidden sm:flex" : ""}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
