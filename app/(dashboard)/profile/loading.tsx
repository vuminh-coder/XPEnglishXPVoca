import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function ProfileLoading() {
  return (
    <div className="min-h-screen bg-canvas pb-20">
      <div className="h-14 border-b border-theme px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <ShimmerBox className="h-4 w-16 rounded" />
          <ShimmerBox className="h-4 w-20 rounded" />
          <ShimmerBox className="h-4 w-16 rounded" />
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <ShimmerBox className="h-8 w-20 rounded-xl" />
          <ShimmerBox className="h-8 w-28 rounded-xl" />
        </div>
      </div>

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        <div className="pb-6 border-b border-theme flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <ShimmerBox className="w-20 h-20 rounded-2xl shrink-0" />
            <div className="space-y-2.5">
              <ShimmerBox className="h-7 w-52 rounded-lg" />
              <ShimmerBox className="h-4 w-64 rounded" />
              <ShimmerBox className="h-4 w-48 rounded" />
            </div>
          </div>
          <div className="lg:w-72 space-y-2">
            <ShimmerBox className="h-3.5 w-36 rounded" />
            <ShimmerBox className="h-2 w-full rounded-full" />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-theme">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <ShimmerBox className="h-3.5 w-24 rounded" />
              <ShimmerBox className="h-7 w-28 rounded" />
              <ShimmerBox className="h-3 w-32 rounded" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <ShimmerBox className="h-60 rounded-xl border border-theme" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[1, 2, 3, 4].map((i) => (
                <ShimmerBox
                  key={i}
                  className="h-28 rounded-xl border border-theme"
                />
              ))}
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6">
            <ShimmerBox className="h-48 rounded-xl border border-theme" />
            <ShimmerBox className="h-56 rounded-xl border border-theme" />
          </div>
        </div>
      </main>
    </div>
  );
}
