import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import { CommunityHeaderSkeleton } from "@/features/community/components/CommunitySkeletonParts";
import { CommunityGroupsListSkeleton } from "@/features/community/components/skeletons";

export default function GroupsLoading() {
  return (
    <div
      className="min-h-screen bg-canvas pb-20 sm:pb-12 px-0 font-sans select-none"
      aria-busy="true"
      aria-label="Đang tải câu lạc bộ và nhóm học"
    >
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={false}
        rightMobilePillWidth="w-9 rounded-full"
      />
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <CommunityHeaderSkeleton titleWidth="w-60" actionWidth="w-36" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
          <div className="lg:col-span-8 lg:pr-8 space-y-5">
            {/* 4 Filter Tabs + Mobile "Tạo nhóm" trigger */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800/80">
              <div className="flex gap-5 pb-2.5 overflow-x-auto no-scrollbar">
                <ShimmerBox className="h-4 w-24 rounded shrink-0" />
                <ShimmerBox className="h-4 w-24 rounded shrink-0" />
                <ShimmerBox className="h-4 w-32 rounded shrink-0" />
                <ShimmerBox className="h-4 w-28 rounded shrink-0" />
              </div>
              <ShimmerBox className="sm:hidden h-7 w-20 rounded-lg mb-2 shrink-0" />
            </div>

            <CommunityGroupsListSkeleton />
          </div>

          {/* 2-Widget Sidebar: MyJoinedGroupsWidget + GroupCreatorPerkWidget */}
          <div className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7 space-y-5 divide-y divide-slate-200/70 dark:divide-slate-800/70 [&>*:not(:first-child)]:pt-5">
            <div className="space-y-3">
              <ShimmerBox className="h-4 w-32 rounded" />
              <div className="space-y-2">
                {[0, 1].map((g) => (
                  <div
                    key={g}
                    className="p-2.5 rounded-lg border border-theme bg-surface flex items-center justify-between gap-2.5"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <ShimmerBox className="h-3.5 w-32 rounded" />
                      <ShimmerBox className="h-2.5 w-20 rounded" />
                    </div>
                    <ShimmerBox className="h-5 w-12 rounded-full shrink-0" />
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2.5">
              <ShimmerBox className="h-4 w-40 rounded" />
              <ShimmerBox className="h-3.5 w-full rounded" />
              <ShimmerBox className="h-3.5 w-5/6 rounded" />
              <ShimmerBox className="h-8 w-28 rounded-xl mt-1" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
