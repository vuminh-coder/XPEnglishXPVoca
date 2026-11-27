"use client";

import React from "react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

export default function VocabDetailLoading() {
  return (
    <div className="min-h-full bg-canvas flex flex-col">
      {/* Mobile-only Header Skeleton */}
      <div className="lg:hidden w-full h-14 border-b border-theme px-4 flex items-center gap-3">
        <ShimmerBox className="w-8 h-8 rounded-lg shrink-0" />
        <ShimmerText className="h-4 w-40 rounded" />
      </div>

      <main className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-3.5 sm:pt-4 lg:pt-5 pb-10 space-y-5">
        {/* Compact Horizontal Hero Skeleton (Tabs Right-Aligned Beside Title) */}
        <div className="space-y-2 border-b border-theme pb-2.5">
          <div className="hidden lg:flex items-center justify-between">
            <ShimmerText className="h-3.5 w-28 rounded" />
            <ShimmerText className="h-3.5 w-36 rounded" />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div className="flex items-start gap-3.5">
              <ShimmerCircle className="w-9 h-9 shrink-0" />
              <div className="space-y-1.5">
                <ShimmerText className="h-3 w-44 rounded" />
                <ShimmerText className="h-6 w-60 rounded" />
                <ShimmerText className="h-3.5 w-72 max-w-full rounded" />
              </div>
            </div>

            <div className="flex items-center gap-4 pt-1">
              <ShimmerBox className="h-5 w-20 rounded bg-brand/25" />
              <ShimmerBox className="h-5 w-20 rounded" />
              <ShimmerBox className="h-5 w-16 rounded" />
              <ShimmerBox className="h-5 w-20 rounded" />
            </div>
          </div>
        </div>

        {/* 8/12 Flashcard Stage + 4/12 Right Rail Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center justify-between">
              <ShimmerText className="h-4 w-24 rounded" />
              <div className="flex items-center gap-2">
                <ShimmerBox className="h-7 w-16 rounded-lg" />
                <ShimmerBox className="h-7 w-7 rounded-lg" />
              </div>
            </div>

            <div className="w-full min-h-[290px] sm:min-h-[330px] rounded-2xl border border-theme bg-surface p-8 flex flex-col items-center justify-center gap-4">
              <ShimmerText className="h-4 w-20 rounded" />
              <ShimmerText className="h-10 w-48 rounded-lg" />
              <ShimmerText className="h-4 w-32 rounded" />
              <ShimmerBox className="h-9 w-28 rounded-full" />
            </div>

            <div className="flex items-center justify-between pt-2">
              <ShimmerBox className="h-9 w-24 rounded-lg" />
              <ShimmerBox className="h-9 w-36 rounded-lg bg-brand/25" />
              <ShimmerBox className="h-9 w-24 rounded-lg" />
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l border-theme lg:pl-7 space-y-5">
            <ShimmerBox className="w-full aspect-[4/3] rounded-xl" />
            <div className="space-y-2.5 pt-2">
              <ShimmerText className="h-3.5 w-32 rounded" />
              <ShimmerBox className="h-9 w-full rounded" />
              <ShimmerBox className="h-9 w-full rounded" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
