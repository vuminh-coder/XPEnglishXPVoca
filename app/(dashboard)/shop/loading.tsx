"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export default function ShopLoading() {
  return (
    <div className="space-y-6 pb-20 font-sans select-none">
      {/* Top Header Bar Skeleton */}
      <ShimmerBox className="h-14 w-full border-b border-theme rounded-xl" />

      {/* Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7/12) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 rounded-2xl bg-surface border border-theme space-y-3">
            <ShimmerBox className="h-4 w-32 rounded-lg" />
            <ShimmerBox className="h-10 w-full rounded-xl" />
          </div>

          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-5 rounded-2xl bg-surface border border-theme space-y-3.5 shadow-md">
              <div className="flex justify-between items-start">
                <div className="flex gap-3.5">
                  <ShimmerBox className="w-11 h-11 rounded-xl bg-amber-500/20" />
                  <div className="space-y-1.5">
                    <ShimmerBox className="h-4 w-36 rounded-lg" />
                    <ShimmerBox className="h-3 w-56 rounded-md" />
                  </div>
                </div>
                <ShimmerBox className="h-7 w-20 bg-amber-500/20 rounded-xl" />
              </div>
              <div className="pt-3 border-t border-theme flex justify-between items-center">
                <ShimmerBox className="h-3.5 w-24 rounded-md" />
                <ShimmerBox className="h-9 w-24 bg-brand-tint rounded-xl" />
              </div>
            </div>
          ))}
        </div>

        {/* Right Column (5/12) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-surface border border-theme space-y-4 shadow-md">
            <ShimmerBox className="h-4 w-40 rounded-lg" />
            <div className="p-4 rounded-xl bg-canvas-subtle space-y-3">
              <div className="flex items-center gap-3">
                <ShimmerBox className="w-12 h-12 rounded-xl bg-brand-tint" />
                <div className="space-y-1.5">
                  <ShimmerBox className="h-4 w-28 rounded-lg" />
                  <ShimmerBox className="h-3 w-20 rounded-md" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <ShimmerBox className="h-16 bg-orange-500/15 rounded-xl" />
              <ShimmerBox className="h-16 bg-amber-500/15 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
