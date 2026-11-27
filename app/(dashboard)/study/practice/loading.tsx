"use client";

import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function PracticeLoading() {
  return (
    <div className="w-full min-h-dvh h-dvh flex flex-col bg-canvas font-sans select-none overflow-hidden">
      {/* 1. Top Studio Bar & Sub-Mode Selector Tabs Skeleton */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 pt-2.5 sm:pt-4 pb-1 shrink-0 space-y-2.5">
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0" />
          <ShimmerBox className="flex-1 h-3.5 sm:h-4 rounded-full" />
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <ShimmerBox className="hidden md:block h-7 w-28 rounded-xl" />
            <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl" />
            <ShimmerBox className="h-8 w-16 rounded-xl" />
            <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl" />
          </div>
        </div>

        <div className="flex items-center justify-center shrink-0 py-0.5">
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-canvas-subtle border border-theme">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-[32px] sm:h-[34px] w-24 sm:w-28 rounded-xl ${
                  i === 1
                    ? "bg-surface border border-theme"
                    : "bg-transparent"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 2. Centered Studio Arena Skeleton */}
      <div className="flex-1 w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 flex flex-col justify-center min-h-0 py-2 sm:py-4">
        <div className="w-full flex flex-col justify-center gap-3 sm:gap-5 my-auto">
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <ShimmerBox className="w-14 h-20 sm:w-20 sm:h-24 rounded-2xl shrink-0" />
            <div className="flex-1 py-2 px-1 flex items-center gap-3">
              <ShimmerBox className="w-8 h-8 rounded-lg shrink-0" />
              <ShimmerBox className="w-8 h-8 rounded-lg shrink-0" />
              <div className="h-7 w-px bg-[var(--xp-border)] shrink-0" />
              <div className="flex-1 space-y-2">
                <ShimmerBox className="h-3.5 w-28 rounded-md" />
                <ShimmerBox className="h-7 w-44 rounded-lg" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5 pt-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="min-h-[52px] sm:min-h-[56px] rounded-2xl border border-theme bg-surface px-4 sm:px-5 flex items-center gap-3"
              >
                <ShimmerBox className="w-5 h-5 rounded-md shrink-0" />
                <ShimmerBox className="h-4 w-2/3 rounded-md" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Full-Bleed Sticky Bottom Action Bar Skeleton */}
      <div className="w-full shrink-0 border-t border-theme">
        <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 pt-2.5 pb-2.5 sm:pt-3.5 sm:pb-3.5 flex items-center justify-between gap-3">
          <ShimmerBox className="h-9 w-20 rounded-xl" />
          <ShimmerBox className="h-10 sm:h-11 w-44 sm:w-56 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
