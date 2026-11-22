"use client";

import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export default function SentenceBuilderLoading() {
  return (
    <div className="w-full min-h-dvh h-dvh flex flex-col bg-[#fffefb] dark:bg-slate-950 font-sans select-none overflow-hidden animate-pulse">
      {/* 1. Top Header Skeleton */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 pt-3 sm:pt-4 pb-1 shrink-0">
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0" />
          <ShimmerBox className="flex-1 h-3.5 sm:h-4 rounded-full" />
          <div className="flex items-center gap-2 shrink-0">
            <ShimmerBox className="hidden md:block w-36 h-4 rounded-md" />
            <ShimmerBox className="w-14 h-4 rounded-md" />
            <ShimmerBox className="w-10 h-4 rounded-md" />
          </div>
        </div>
      </div>

      {/* 2. Centered Arena Skeleton */}
      <div className="flex-1 w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 flex flex-col justify-center min-h-0 py-2 sm:py-4">
        <div className="w-full flex flex-col justify-center gap-5 sm:gap-6 my-auto">
          {/* Unboxed Companion Prompt Row */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <ShimmerBox className="w-14 h-20 sm:w-20 sm:h-26 rounded-2xl shrink-0" />
            <div className="flex-1 flex items-center gap-3 px-0.5 py-1">
              <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
              <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
              <div className="h-7 w-px bg-slate-200 dark:bg-slate-800 shrink-0" />
              <div className="flex-1 space-y-2">
                <ShimmerBox className="w-40 h-3.5 rounded-md" />
                <ShimmerBox className="w-64 sm:w-80 h-6 rounded-lg" />
              </div>
            </div>
          </div>

          {/* Ruled Answer Zone Skeleton */}
          <div className="min-h-[104px] flex flex-col justify-between py-3 shrink-0">
            <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />
            <div className="w-full h-px bg-slate-200 dark:bg-slate-800" />
          </div>

          {/* Flat Word Bank Chips Skeleton */}
          <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 px-1 py-1 shrink-0">
            {["w-16", "w-24", "w-14", "w-28", "w-20", "w-24", "w-16"].map((wClass, idx) => (
              <ShimmerBox
                key={idx}
                className={`${wClass} h-10 sm:h-11 rounded-xl border border-slate-200/80 dark:border-slate-800`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 3. Full-Bleed Sticky Bottom Action Bar Skeleton */}
      <div className="w-full border-t border-slate-200/60 dark:border-slate-800/70 shrink-0">
        <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
          <ShimmerBox className="w-28 h-4 rounded-md hidden sm:block" />
          <ShimmerBox className="w-full sm:w-56 h-10 sm:h-11 rounded-xl ml-auto" />
        </div>
      </div>
    </div>
  );
}
