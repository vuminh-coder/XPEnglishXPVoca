import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

export default function FriendsLoading() {
  return (
    <div
      className="min-h-screen bg-[#fffefb] dark:bg-slate-950 pb-20 sm:pb-12 px-0 font-sans"
      aria-busy="true"
      aria-label="Đang tải danh sách bạn đồng hành"
    >
      <div className="lg:hidden h-14 border-b border-slate-200/70 dark:border-slate-800/70 px-4 flex items-center justify-between">
        <ShimmerBox className="h-5 w-28 rounded-lg" />
        <ShimmerCircle className="w-8 h-8" />
      </div>

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <div className="space-y-3 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <ShimmerBox className="h-7 w-60 rounded-lg" />
              <ShimmerBox className="h-3.5 w-80 max-w-full rounded-lg" />
            </div>
            <ShimmerBox className="hidden sm:block h-9 w-36 rounded-xl" />
          </div>
          <div className="flex items-center gap-6 pt-1">
            {[0, 1, 2, 3].map((i) => (
              <ShimmerBox key={i} className="h-4 w-20 rounded-md" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
          <div className="lg:col-span-8 lg:pr-8 space-y-5">
            <div className="space-y-2">
              <ShimmerBox className="h-3.5 w-44 rounded" />
              <div className="flex gap-2">
                <ShimmerBox className="h-9 flex-1 rounded-xl" />
                <ShimmerBox className="h-9 w-32 rounded-xl" />
              </div>
            </div>

            <div className="flex gap-5 border-b border-slate-200/80 dark:border-slate-800/80 pb-2.5">
              <ShimmerBox className="h-4 w-28 rounded" />
              <ShimmerBox className="h-4 w-28 rounded" />
              <ShimmerBox className="h-4 w-28 rounded" />
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {[0, 1, 2].map((i) => (
                <div key={i} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ShimmerCircle className="w-10 h-10" />
                    <div className="space-y-1.5">
                      <ShimmerBox className="h-3.5 w-32 rounded" />
                      <ShimmerBox className="h-2.5 w-24 rounded" />
                    </div>
                  </div>
                  <ShimmerBox className="h-8 w-24 rounded-xl" />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7 space-y-4">
            <ShimmerBox className="h-4 w-36 rounded" />
            <ShimmerBox className="h-24 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
