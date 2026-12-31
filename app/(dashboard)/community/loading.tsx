import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import { CommunityHeaderSkeleton } from "@/features/community/components/CommunitySkeletonParts";
import {
  CommunityFeedPostsSkeleton,
  SidebarLeadersSkeletonRows,
  SidebarGroupsSkeletonRows,
} from "@/features/community/components/skeletons";

export default function CommunityFeedLoading() {
  return (
    <div
      className="min-h-screen bg-canvas pb-24 md:pb-12 px-0 font-sans select-none"
      aria-busy="true"
      aria-label="Đang tải bảng tin cộng đồng"
    >
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={false}
        rightMobilePillWidth="w-9 rounded-full"
      />
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <CommunityHeaderSkeleton titleWidth="w-56" actionWidth="w-40" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
          <div className="lg:col-span-8 lg:pr-8 space-y-5">
            {/* Unboxed CreatePostBox Skeleton matching CreatePostBox.tsx */}
            <div className="pb-4 border-b border-theme space-y-3">
              <ShimmerBox className="h-3.5 w-36 rounded" />
              <div className="flex items-start gap-3">
                <ShimmerCircle size="w-9 h-9" />
                <div className="h-[4.375rem] flex-1 rounded-xl border border-theme bg-surface-input p-3 space-y-2">
                  <ShimmerBox className="h-3.5 w-52 max-w-full rounded" />
                  <ShimmerBox className="h-3 w-36 max-w-full rounded" />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pl-0 sm:pl-12">
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4].map((t) => (
                    <ShimmerBox key={t} className="h-6 w-16 rounded-md" />
                  ))}
                </div>
                <ShimmerBox className="h-8 w-24 rounded-xl bg-brand/25" />
              </div>
            </div>

            {/* 5-Tab Underline FeedCategoryFilter Skeleton */}
            <div className="flex items-center gap-5 border-b border-slate-200/80 dark:border-slate-800/80 overflow-x-auto no-scrollbar">
              {[24, 16, 32, 24, 28].map((w, idx) => (
                <div
                  key={idx}
                  className={`pb-2.5 border-b-2 -mb-px ${
                    idx === 0 ? "border-brand" : "border-transparent"
                  }`}
                >
                  <ShimmerBox className={`h-4 w-${w} rounded shrink-0`} />
                </div>
              ))}
            </div>

            {/* Top-down staggered feed post rows */}
            <CommunityFeedPostsSkeleton />
          </div>

          {/* Right Sidebar: Top Learners + Suggested Groups */}
          <aside className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7 space-y-5 divide-y divide-[var(--xp-border)] [&>*:not(:first-child)]:pt-5">
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-muted-theme">
                  Dẫn Đầu Tuần Này
                </span>
                <ShimmerBox className="h-3.5 w-14 rounded" />
              </div>
              <SidebarLeadersSkeletonRows />
            </section>
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-muted-theme">
                  Nhóm Học Nổi Bật
                </span>
                <ShimmerBox className="h-3.5 w-14 rounded" />
              </div>
              <SidebarGroupsSkeletonRows />
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
