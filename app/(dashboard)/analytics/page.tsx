"use client";
import React from "react";
import { AnimatePresence } from "framer-motion";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import {
  useAnalyticsManager,
  AnalyticsWorkspaceHeader,
  AnalyticsMetricsBar,
  ActivitiesTabPane,
  LeaderboardTabPane,
} from "@/features/analytics";

import { useAnalyticsCatalogStore } from "@/stores/analyticsCatalogStore";

export default function AnalyticsPage() {
  const {
    user,
    activeTab,
    setActiveTab,
    modeFilter,
    setModeFilter,
    isLoadingAnalytics,
    isLoadingLeaderboard,
    analyticsError,
    leaderboardError,
    leaderboardData,
    visibleLeaderboardCount,
    setVisibleLeaderboardCount,
    selectedDayIndex,
    setSelectedDayIndex,
    dates,
    savedWords,
    longestStreak,
    minutesStudied,
    totalXp,
    weeklyRank,
    activeSkillData,
    heatmapWeeks,
    totalActivities,
    processedLeaderboard,
    pinnedCurrentUser,
    monthList,
    currentTheme,
  } = useAnalyticsManager();

  return (
    <div className="w-full min-h-screen bg-canvas font-sans select-none">
      {/* 1. MOBILE TOP HEADER (lg:hidden - Hidden on Desktop to avoid redundant top bars) */}
      <AppTopHeader className="lg:hidden" />

      <PageEntranceWrapper
        className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-24 sm:pb-14"
        suppressHydrationWarning
      >
        {/* 2. PAGE WORKSPACE HEADER (Desktop & Mobile unified studio header with underline tab switcher) */}
        <AnalyticsWorkspaceHeader
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          onPrefetchLeaderboard={() =>
            useAnalyticsCatalogStore.getState().fetchLeaderboardData({ userId: user?.id ?? null })
          }
        />

        {activeTab === "ACTIVITIES" && analyticsError && !isLoadingAnalytics && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--color-crimson-accent)]/35 bg-[var(--color-crimson-tint)] px-4 py-3 flex flex-wrap items-center justify-between gap-2"
          >
            <span className="text-xs sm:text-sm font-medium text-[var(--color-crimson-text)]">
              {analyticsError}
            </span>
            <button
              type="button"
              onClick={() =>
                useAnalyticsCatalogStore
                  .getState()
                  .fetchAnalyticsData({ forceRefresh: true, userId: user?.id ?? null })
              }
              className="h-8 px-3 rounded-lg border border-theme bg-surface hover:bg-surface-hover text-xs font-semibold text-main cursor-pointer transition-colors"
            >
              Thử lại
            </button>
          </div>
        )}

        {/* 3. HERO TOP 5 METRIC CARDS BENTO GRID */}
        <AnalyticsMetricsBar
          isLoading={isLoadingAnalytics}
          longestStreak={longestStreak}
          savedWords={savedWords}
          minutesStudied={minutesStudied}
          totalXp={totalXp}
          weeklyRank={weeklyRank}
        />

        {/* 4. TAB VIEWS (ACTIVITIES vs LEADERBOARD) */}
        <AnimatePresence mode="wait">
          {activeTab === "LEADERBOARD" ? (
            <LeaderboardTabPane
              key="leaderboard-pane"
              isLoadingLeaderboard={isLoadingLeaderboard}
              leaderboardData={leaderboardData}
              processedLeaderboard={processedLeaderboard}
              pinnedCurrentUser={pinnedCurrentUser}
              errorMessage={leaderboardError}
              onRetry={() =>
                useAnalyticsCatalogStore
                  .getState()
                  .fetchLeaderboardData({ forceRefresh: true, userId: user?.id ?? null })
              }
              visibleLeaderboardCount={visibleLeaderboardCount}
              setVisibleLeaderboardCount={setVisibleLeaderboardCount}
            />
          ) : (
            <ActivitiesTabPane
              key="activities-pane"
              isLoading={isLoadingAnalytics}
              totalActivities={totalActivities}
              monthList={monthList}
              heatmapWeeks={heatmapWeeks}
              modeFilter={modeFilter}
              setModeFilter={setModeFilter}
              currentTheme={currentTheme}
              activeSkillData={activeSkillData}
              dates={dates}
              selectedDayIndex={selectedDayIndex}
              setSelectedDayIndex={setSelectedDayIndex}
            />
          )}
        </AnimatePresence>
      </PageEntranceWrapper>
    </div>
  );
}
