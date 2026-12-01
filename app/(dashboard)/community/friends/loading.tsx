import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { CommunityHeaderSkeleton } from "@/features/community/components/CommunitySkeletonParts";

export default function FriendsLoading() {
  return (
    <div
      className="min-h-screen bg-canvas pb-20 sm:pb-12 px-0 font-sans select-none"
      aria-busy="true"
      aria-label="Đang tải danh sách bạn đồng hành"
    >
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <CommunityHeaderSkeleton titleWidth="w-60" actionWidth="w-36" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
          <div className="lg:col-span-8 lg:pr-8 space-y-5">
            <div className="space-y-2">
              <ShimmerBox className="h-3.5 w-44 rounded" />
              <div className="flex flex-col sm:flex-row gap-2">
                <ShimmerBox className="h-9 flex-1 rounded-xl" />
                <ShimmerBox className="h-9 w-full sm:w-32 rounded-xl" />
              </div>
            </div>

            <div className="flex gap-5 border-b border-slate-200/80 dark:border-slate-800/80 pb-2.5 overflow-x-auto no-scrollbar">
              <ShimmerBox className="h-4 w-28 rounded shrink-0" />
              <ShimmerBox className="h-4 w-28 rounded shrink-0" />
              <ShimmerBox className="h-4 w-28 rounded shrink-0" />
            </div>

            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {[0, 1, 2].map((i) => (
                <div key={i} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ShimmerCircle size="w-10 h-10" />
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

          {/* 2-Section StudyBuddyCardWidget Sidebar */}
          <div className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7 space-y-5 divide-y divide-slate-200/70 dark:divide-slate-800/70 [&>*:not(:first-child)]:pt-5">
            <div className="space-y-3">
              <ShimmerBox className="h-4 w-40 rounded" />
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-2.5 py-0.5">
                  <ShimmerBox className="w-5 h-5 rounded-md shrink-0" />
                  <ShimmerBox className="h-3.5 flex-1 rounded" />
                </div>
              ))}
            </div>
            <div className="space-y-2.5">
              <ShimmerBox className="h-4 w-36 rounded" />
              <ShimmerBox className="h-3.5 w-full rounded" />
              <ShimmerBox className="h-3.5 w-4/5 rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
