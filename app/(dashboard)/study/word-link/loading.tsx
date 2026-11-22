"use client";

import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export default function WordLinkLoading() {
  return (
    <div className="w-full min-h-dvh h-dvh flex flex-col bg-[#fffefb] dark:bg-slate-950 font-sans select-none overflow-hidden animate-pulse">
      {/* 1. Top Studio Header Skeleton */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4 pb-1 shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0" />
          <ShimmerBox className="flex-1 h-3.5 sm:h-4 rounded-full" />
          <div className="flex items-center gap-2 shrink-0">
            <ShimmerBox className="hidden md:block w-36 h-4 rounded-md" />
            <ShimmerBox className="w-9 h-9 rounded-xl" />
            <ShimmerBox className="w-12 h-4 rounded-md" />
            <ShimmerBox className="w-9 h-9 rounded-xl" />
          </div>
        </div>
      </div>

      {/* 2. Centered Arena Skeleton */}
      <div className="flex-1 w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 flex flex-col justify-center min-h-0 py-2 sm:py-4">
        <div className="w-full flex flex-col justify-center gap-4 sm:gap-6 my-auto">
          {/* Unboxed Companion Prompt Row */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <ShimmerBox className="w-14 h-20 sm:w-20 sm:h-26 rounded-2xl shrink-0" />
            <div className="flex-1 flex items-center gap-3 px-0.5 py-1">
              <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
              <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
              <div className="h-7 w-px bg-slate-200 dark:bg-slate-800 shrink-0" />
              <div className="flex-1 space-y-2">
                <ShimmerBox className="w-48 h-4 rounded-md" />
                <ShimmerBox className="hidden sm:block w-64 h-3 rounded-md" />
              </div>
            </div>
          </div>

          {/* Symmetric 4-pair Flat Card Grid */}
          <div className="w-full max-w-2xl mx-auto space-y-2">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 px-1">
              <ShimmerBox className="w-16 h-3 rounded-sm" />
              <ShimmerBox className="w-16 h-3 rounded-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="w-full h-14 sm:h-[60px] rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 flex items-center justify-center gap-2"
                >
                  <ShimmerBox className="w-20 h-4 rounded-md" />
                  {idx % 2 === 0 && <ShimmerBox className="w-12 h-3 rounded-sm" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Full-Bleed Sticky Bottom Status Bar Skeleton */}
      <div className="w-full border-t border-slate-200/60 dark:border-slate-800/70 shrink-0">
        <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between">
          <ShimmerBox className="w-36 h-4 rounded-md" />
          <ShimmerBox className="w-16 h-4 rounded-md" />
        </div>
      </div>
    </div>
  );
}
