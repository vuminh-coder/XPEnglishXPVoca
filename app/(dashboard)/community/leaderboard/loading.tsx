import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

export default function LeaderboardLoading() {
  return (
    <div
      className="min-h-screen bg-[#fffefb] dark:bg-slate-950 pb-20 sm:pb-12 px-0 font-sans"
      aria-busy="true"
      aria-label="Đang tải bảng xếp hạng học viên"
    >
      <div className="lg:hidden h-14 border-b border-slate-200/70 dark:border-slate-800/70 px-4 flex items-center justify-between">
        <ShimmerBox className="h-5 w-28 rounded-lg" />
        <ShimmerCircle className="w-8 h-8" />
      </div>

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <div className="space-y-3 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <ShimmerBox className="h-7 w-64 rounded-lg" />
              <ShimmerBox className="h-3.5 w-80 max-w-full rounded-lg" />
            </div>
            <ShimmerBox className="hidden sm:block h-9 w-44 rounded-xl" />
          </div>
          <div className="flex items-center gap-6 pt-1">
            {[0, 1, 2, 3].map((i) => (
              <ShimmerBox key={i} className="h-4 w-20 rounded-md" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
          <div className="lg:col-span-8 lg:pr-8 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200/80 dark:border-slate-800/80">
                <div className="flex gap-5">
                  <ShimmerBox className="h-4 w-16 rounded" />
                  <ShimmerBox className="h-4 w-20 rounded" />
                  <ShimmerBox className="h-4 w-24 rounded" />
                </div>
                <div className="hidden sm:flex gap-4">
                  <ShimmerBox className="h-4 w-16 rounded" />
                  <ShimmerBox className="h-4 w-24 rounded" />
                </div>
              </div>
              <ShimmerBox className="h-9 w-full max-w-md rounded-xl" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 py-4 px-3 flex items-center gap-3"
                >
                  <ShimmerCircle className="w-10 h-10" />
                  <div className="space-y-1.5 flex-1">
                    <ShimmerBox className="h-3.5 w-24 rounded" />
                    <ShimmerBox className="h-3 w-16 rounded" />
                  </div>
                </div>
              ))}
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70 border-t border-slate-200/80 dark:border-slate-800/80">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ShimmerBox className="w-7 h-4 rounded" />
                    <ShimmerCircle className="w-9 h-9" />
                    <div className="space-y-1.5">
                      <ShimmerBox className="h-3.5 w-32 rounded" />
                      <ShimmerBox className="h-2.5 w-20 rounded" />
                    </div>
                  </div>
                  <ShimmerBox className="h-4 w-16 rounded" />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7 space-y-5 divide-y divide-slate-200/70 dark:divide-slate-800/70 [&>*:not(:first-child)]:pt-5">
            <div className="space-y-3">
              <ShimmerBox className="h-4 w-28 rounded" />
              <div className="grid grid-cols-2 gap-3">
                <ShimmerBox className="h-10 rounded-lg" />
                <ShimmerBox className="h-10 rounded-lg" />
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="flex justify-between">
                <ShimmerBox className="h-4 w-28 rounded" />
                <ShimmerBox className="h-3.5 w-20 rounded" />
              </div>
              <ShimmerBox className="h-10 w-full rounded" />
              {[0, 1, 2, 3, 4].map((i) => (
                <ShimmerBox key={i} className="h-6 w-full rounded" />
              ))}
            </div>
            <div className="space-y-2.5">
              <ShimmerBox className="h-4 w-40 rounded" />
              {[0, 1, 2, 3].map((i) => (
                <ShimmerBox key={i} className="h-5 w-full rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
