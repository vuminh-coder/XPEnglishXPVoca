import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function SettingsLoading() {
  return (
    <div className="min-h-screen bg-canvas pb-20">
      <div className="h-14 border-b border-theme px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <ShimmerBox className="h-4 w-16 rounded" />
          <ShimmerBox className="h-4 w-20 rounded" />
          <ShimmerBox className="h-4 w-16 rounded" />
        </div>
        <ShimmerBox className="h-8 w-28 rounded-xl hidden sm:block" />
      </div>

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        <div className="pb-5 border-b border-theme space-y-2">
          <ShimmerBox className="h-7 w-72 rounded-lg" />
          <ShimmerBox className="h-4 w-96 rounded" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <ShimmerBox className="h-56 rounded-xl" />
            <ShimmerBox className="h-44 rounded-xl" />
          </div>
          <div className="lg:col-span-5 space-y-6">
            <ShimmerBox className="h-52 rounded-xl" />
            <ShimmerBox className="h-40 rounded-xl" />
          </div>
        </div>
      </main>
    </div>
  );
}
