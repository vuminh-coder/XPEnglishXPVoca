import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { CommunityHeaderSkeleton } from "@/features/community/components/CommunitySkeletonParts";

export default function LeaderboardLoading() {
  return (
    <div
      className="min-h-screen bg-canvas pb-20 sm:pb-12 px-0 font-sans select-none"
      aria-busy="true"
      aria-label="Đang tải bảng xếp hạng học viên"
    >
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <CommunityHeaderSkeleton titleWidth="w-64" actionWidth="w-44" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
          <div className="lg:col-span-8 lg:pr-8 space-y-6">
            {/* Period + Criterion Stacked Mobile / Split Desktop Filter Bar */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-800/80">
                <div className="flex gap-5">
                  <ShimmerBox className="h-4 w-16 rounded" />
                  <ShimmerBox className="h-4 w-20 rounded" />
                  <ShimmerBox className="h-4 w-24 rounded" />
                </div>
                <div className="flex gap-4">
                  <ShimmerBox className="h-4 w-16 rounded" />
                  <ShimmerBox className="h-4 w-24 rounded" />
                </div>
              </div>
              <div className="space-y-1.5">
                <ShimmerBox className="h-3 w-24 rounded" />
                <div className="flex items-center justify-between gap-3">
                  <ShimmerBox className="h-10 w-full max-w-md rounded-full" />
                  <ShimmerBox className="hidden xl:block h-4 w-32 rounded" />
                </div>
              </div>
            </div>

            {/* Podium Top 3 Section + Header */}
            <div className="space-y-3">
              <ShimmerBox className="h-4 w-40 rounded" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="border-b sm:border border-slate-200/80 dark:border-slate-800/80 sm:rounded-2xl py-4 px-3 flex items-center gap-3"
                  >
                    <ShimmerCircle size="w-10 h-10" />
                    <div className="space-y-1.5 flex-1">
                      <ShimmerBox className="h-3.5 w-24 rounded" />
                      <ShimmerBox className="h-3 w-16 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ranks Table Section + Header */}
            <div className="space-y-2.5">
              <ShimmerBox className="h-4 w-36 rounded" />
              <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70 border-t border-slate-200/80 dark:border-slate-800/80">
                {[0, 1, 2, 3, 4].map((i) => (
                  <div key={i} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ShimmerBox className="w-7 h-4 rounded" />
                      <ShimmerCircle size="w-9 h-9" />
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
