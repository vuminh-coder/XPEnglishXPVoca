import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

export default function CommunityFeedLoading() {
  return (
    <div
      className="min-h-screen bg-[#fffefb] dark:bg-slate-950 pb-20 sm:pb-12 px-0 font-sans"
      aria-busy="true"
      aria-label="Đang tải bảng tin cộng đồng"
    >
      <div className="lg:hidden h-14 border-b border-slate-200/70 dark:border-slate-800/70 px-4 flex items-center justify-between">
        <ShimmerBox className="h-5 w-28 rounded-lg" />
        <ShimmerCircle className="w-8 h-8" />
      </div>

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <div className="space-y-3 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <ShimmerBox className="h-7 w-56 rounded-lg" />
              <ShimmerBox className="h-3.5 w-80 max-w-full rounded-lg" />
            </div>
            <ShimmerBox className="hidden sm:block h-9 w-40 rounded-xl" />
          </div>
          <div className="flex items-center gap-6 pt-1">
            {[0, 1, 2, 3].map((i) => (
              <ShimmerBox key={i} className="h-4 w-20 rounded-md" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
          <div className="lg:col-span-8 lg:pr-8 space-y-5">
            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 space-y-3">
              <div className="flex items-start gap-3">
                <ShimmerCircle className="w-9 h-9" />
                <ShimmerBox className="h-20 flex-1 rounded-xl" />
              </div>
              <div className="flex justify-between pl-12">
                <div className="flex gap-2">
                  <ShimmerBox className="h-7 w-16 rounded-lg" />
                  <ShimmerBox className="h-7 w-16 rounded-lg" />
                </div>
                <ShimmerBox className="h-8 w-24 rounded-xl" />
              </div>
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {[0, 1, 2].map((i) => (
                <div key={i} className="py-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <ShimmerCircle className="w-9 h-9" />
                    <div className="space-y-1.5">
                      <ShimmerBox className="h-3.5 w-32 rounded" />
                      <ShimmerBox className="h-2.5 w-24 rounded" />
                    </div>
                  </div>
                  <ShimmerBox className="h-3.5 w-full rounded" />
                  <ShimmerBox className="h-3.5 w-4/5 rounded" />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7 space-y-5 divide-y divide-slate-200/70 dark:divide-slate-800/70 [&>*:not(:first-child)]:pt-5">
            <div className="space-y-3">
              <ShimmerBox className="h-4 w-36 rounded" />
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2">
                    <ShimmerCircle className="w-7 h-7" />
                    <ShimmerBox className="h-3.5 w-24 rounded" />
                  </div>
                  <ShimmerBox className="h-3.5 w-14 rounded" />
                </div>
              ))}
            </div>
            <div className="space-y-3">
              <ShimmerBox className="h-4 w-36 rounded" />
              {[0, 1, 2].map((i) => (
                <ShimmerBox key={i} className="h-8 w-full rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
