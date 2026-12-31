import React from "react";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import {
  LeaderboardHeaderSkeleton,
  LeaderboardFilterSkeleton,
  LeaderboardPodiumSkeleton,
  LeaderboardRanksSkeleton,
  LeaderboardAsideSkeleton,
} from "@/features/community/components/skeletons";

export default function LeaderboardLoading() {
  return (
    <div
      className="min-h-screen bg-canvas pb-20 sm:pb-12 px-0 font-sans select-none"
      aria-label="Đang tải bảng xếp hạng học viên"
    >
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={false}
        rightMobilePillWidth="w-24 rounded-full"
      />
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <LeaderboardHeaderSkeleton />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-0">
          <div className="lg:col-span-8 lg:pr-8 space-y-6 min-w-0">
            <LeaderboardFilterSkeleton />
            <LeaderboardPodiumSkeleton />
            <LeaderboardRanksSkeleton />
          </div>

          <LeaderboardAsideSkeleton />
        </div>
      </div>
    </div>
  );
}
