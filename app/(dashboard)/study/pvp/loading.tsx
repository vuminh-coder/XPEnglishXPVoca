import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function PvpLoading() {
  return (
    <div className="min-h-screen bg-canvas pb-20">
      <div className="h-14 border-b border-theme px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <ShimmerBox className="h-4 w-20 rounded" />
          <ShimmerBox className="h-4 w-28 rounded" />
          <ShimmerBox className="h-4 w-20 rounded" />
        </div>
        <ShimmerBox className="h-8 w-28 rounded-lg hidden sm:block" />
      </div>

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        <div className="pb-6 border-b border-theme space-y-4">
          <ShimmerBox className="h-8 w-72 rounded-lg" />
          <ShimmerBox className="h-4 w-96 max-w-full rounded" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <ShimmerBox className="h-3 w-20 rounded" />
                <ShimmerBox className="h-7 w-16 rounded" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="h-10 w-64 border-b border-theme" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {[1, 2, 3].map((i) => (
                <ShimmerBox
                  key={i}
                  className="h-28 rounded-xl border border-theme"
                />
              ))}
            </div>
            <ShimmerBox className="h-12 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-5 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <ShimmerBox
                key={i}
                className="h-11 border-b border-theme rounded-lg"
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
