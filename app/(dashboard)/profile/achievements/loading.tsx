import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function AchievementsLoading() {
  return (
    <div className="min-h-screen bg-canvas pb-20">
      <div className="h-14 border-b border-theme px-6 flex items-center gap-6">
        <ShimmerBox className="h-4 w-16 rounded" />
        <ShimmerBox className="h-4 w-20 rounded" />
        <ShimmerBox className="h-4 w-16 rounded" />
      </div>

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-7">
        <div className="pb-6 border-b border-theme flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <ShimmerBox className="h-3.5 w-28 rounded" />
            <ShimmerBox className="h-8 w-64 rounded-lg" />
            <ShimmerBox className="h-4 w-80 rounded" />
          </div>
          <div className="flex gap-6">
            <ShimmerBox className="h-12 w-24 rounded-lg" />
            <ShimmerBox className="h-12 w-20 rounded-lg" />
            <ShimmerBox className="h-12 w-24 rounded-lg" />
          </div>
        </div>

        <div className="flex gap-6 border-b border-theme pb-3">
          <ShimmerBox className="h-4 w-20 rounded" />
          <ShimmerBox className="h-4 w-20 rounded" />
          <ShimmerBox className="h-4 w-24 rounded" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <ShimmerBox
              key={i}
              className="h-40 rounded-2xl border border-theme"
            />
          ))}
        </div>
      </main>
    </div>
  );
}
