import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/SkeletonLoaders";

export default function PremiumCheckoutLoading() {
  return (
    <div className="space-y-6 pb-28 font-sans antialiased" suppressHydrationWarning>
      {/* 1. TOP HEADER SKELETON (56px Baseline) */}
      <div className="h-14 border-b border-theme bg-navbar backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-3 sm:px-5 lg:px-6">
        <div className="flex items-center gap-2">
          <ShimmerBox className="h-8 w-28 rounded-xl" />
          <ShimmerBox className="h-7 w-32 rounded-xl hidden sm:block" />
        </div>

        <div className="flex items-center gap-2">
          <ShimmerBox className="h-9 w-24 rounded-xl hidden lg:block" />
          <ShimmerBox className="h-9 w-24 rounded-xl hidden lg:block" />
          <ShimmerCircle size="w-8 h-8" />
        </div>
      </div>

      {/* 2. MAIN CONTAINER SKELETON (SPLIT 5/12 & 7/12) */}
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Breadcrumb Skeleton */}
        <ShimmerBox className="h-4 w-48 rounded" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (5/12) */}
          <div className="lg:col-span-5 space-y-4">
            <ShimmerBox className="h-10 rounded-xl" />
            <div className="h-80 rounded-2xl bg-surface border border-theme p-6 space-y-4">
              <ShimmerBox className="h-6 w-40 rounded" />
              <ShimmerBox className="h-8 w-32 rounded-xl" />
              <ShimmerBox className="h-20 rounded-xl" />
              <ShimmerBox className="h-24 rounded-xl" />
            </div>
            <ShimmerBox className="h-16 rounded-xl" />
          </div>

          {/* Right Column (7/12) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="h-[520px] rounded-2xl bg-surface border border-theme p-6 space-y-4 flex flex-col justify-between">
              <div className="flex justify-between items-center">
                <ShimmerBox className="h-6 w-48 rounded" />
                <ShimmerBox className="h-6 w-20 rounded-xl" />
              </div>

              {/* QR Box Skeleton */}
              <div className="h-60 rounded-2xl bg-canvas-subtle flex items-center justify-center">
                <ShimmerBox className="w-48 h-48 rounded-xl" />
              </div>

              {/* Input Rows Skeleton */}
              <div className="space-y-2">
                <ShimmerBox className="h-10 rounded-xl" />
                <ShimmerBox className="h-10 rounded-xl" />
                <ShimmerBox className="h-10 rounded-xl" />
              </div>

              {/* Submit CTA Skeleton */}
              <ShimmerBox className="h-12 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
