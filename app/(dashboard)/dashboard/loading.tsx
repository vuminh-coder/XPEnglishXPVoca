"use client";

import React from "react";
import { DashboardFrame } from "@/features/dashboard/components/DashboardFrame";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import {
  DashboardHeroGreetingSkeleton,
  DashboardMissionDeckSkeleton,
  DashboardSkillChartSkeleton,
  DashboardAiTutorSkeleton,
  DashboardQuickActionsSkeleton,
  DashboardStreakStudioSkeleton,
  DashboardLeaderboardSkeleton,
  DashboardDailyQuestsSkeleton,
} from "@/features/dashboard/components/skeletons";

/**
 * Route loading boundary (`app/(dashboard)/dashboard/loading.tsx`).
 * Reuses the exact `DashboardFrame` borders/dividers and mounts each `<Page><Section>Skeleton`
 * inside its frame so zero whole-page gray placeholders replace section chrome.
 */
export default function DashboardLoading() {
  return (
    <DashboardFrame
      header={
        <AppTopHeaderSkeleton
          className="lg:hidden"
          tabWidths={["w-24", "w-20", "w-28"]}
          hideOnSmallIndices={[1]}
          hideOnMediumIndices={[2]}
          rightDesktopCtaWidth="w-32"
          rightMobilePillWidth="w-10 rounded-full"
          showGamificationStats={false}
        />
      }
      hero={<DashboardHeroGreetingSkeleton />}
      mission={<DashboardMissionDeckSkeleton />}
      skillChart={<DashboardSkillChartSkeleton withFrameChrome />}
      aiTutor={<DashboardAiTutorSkeleton />}
      quickActionsInline={<DashboardQuickActionsSkeleton variant="inline" />}
      quickActionsMobile={<DashboardQuickActionsSkeleton variant="full" />}
      streak={<DashboardStreakStudioSkeleton withFrameChrome />}
      leaderboard={<DashboardLeaderboardSkeleton withFrameChrome />}
      dailyQuests={<DashboardDailyQuestsSkeleton withFrameChrome />}
    />
  );
}
