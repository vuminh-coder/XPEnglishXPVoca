"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function StudyRoomsLoading() {
  return (
    <div className="space-y-6 pb-20 font-sans select-none">
      {/* Top Header Bar Skeleton */}
      <div className="h-14 w-full bg-navbar border-b border-theme rounded-xl px-4 flex items-center justify-between">
        <ShimmerBox className="h-5 w-44 rounded-lg" />
        <ShimmerBox className="h-8 w-28 rounded-xl" />
      </div>

      {/* Category Pills Skeleton */}
      <div className="flex items-center gap-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <ShimmerBox key={i} className="h-9 w-24 rounded-xl" />
        ))}
      </div>

      {/* Room Cards Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-48 bg-surface border border-theme rounded-2xl p-6 space-y-4 shadow-md">
            <div className="flex justify-between items-center">
              <ShimmerBox className="h-5 w-20 rounded-lg" />
              <ShimmerBox className="h-4 w-16 rounded-md" />
            </div>
            <ShimmerBox className="h-6 w-3/4 rounded-lg" />
            <ShimmerBox className="h-4 w-full rounded-md" />
            <div className="pt-3 border-t border-theme flex justify-between items-center">
              <ShimmerBox className="h-4 w-24 rounded-md" />
              <ShimmerBox className="h-9 w-24 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
