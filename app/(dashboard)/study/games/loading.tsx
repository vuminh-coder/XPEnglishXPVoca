import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function GamesLoading() {
  return (
    <div className="min-h-screen bg-canvas pb-16">
      <div className="h-14 border-b border-theme px-4 sm:px-6 lg:px-8 flex items-center gap-6">
        {[1, 2, 3, 4].map((i) => (
          <ShimmerBox key={i} className="h-4 w-24 rounded" />
        ))}
      </div>

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Open Editorial Hero Skeleton */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <ShimmerBox className="h-3 w-40 rounded" />
            <ShimmerBox className="h-8 w-80 max-w-full rounded-lg" />
            <ShimmerBox className="h-4 w-[480px] max-w-full rounded" />
          </div>
          <ShimmerBox className="h-10 w-52 rounded-xl" />
        </div>

        {/* Hairline 4-Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-theme">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <ShimmerBox className="h-3 w-28 rounded" />
              <ShimmerBox className="h-6 w-24 rounded" />
            </div>
          ))}
        </div>

        {/* Underline Category Filter + Search Bar Skeleton */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-theme pb-3">
          <div className="flex items-center gap-5">
            {[1, 2, 3, 4].map((i) => (
              <ShimmerBox key={i} className="h-4 w-24 rounded" />
            ))}
          </div>
          <ShimmerBox className="h-9 w-full sm:w-64 rounded-xl" />
        </div>

        {/* Clean 3-Col Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-theme bg-surface p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <ShimmerBox className="w-10 h-10 rounded-xl" />
                <ShimmerBox className="h-4 w-20 rounded" />
              </div>
              <div className="space-y-2">
                <ShimmerBox className="h-5 w-40 rounded" />
                <ShimmerBox className="h-4 w-full rounded" />
                <ShimmerBox className="h-4 w-2/3 rounded" />
              </div>
              <div className="pt-3 border-t border-theme flex justify-between">
                <ShimmerBox className="h-3.5 w-20 rounded" />
                <ShimmerBox className="h-3.5 w-16 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
