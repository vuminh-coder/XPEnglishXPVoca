"use client";
import React from "react";
import { AnimatePresence } from "framer-motion";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { topDown } from "@/shared/lib/topDown";
import {
  useAnalyticsManager,
  AnalyticsFrame,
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
    isLoadingMetrics,
    isLoadingHeatmap,
    isLoadingCharts,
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

  // Strict top-to-bottom reveal gate: 0 Metrics -> 1 Heatmap -> 2 Charts
  const show = topDown([isLoadingMetrics, isLoadingHeatmap, isLoadingCharts]);

  return (
    <AnalyticsFrame
      topHeader={<AppTopHeader className="lg:hidden" />}
      workspaceHeader={
        <AnalyticsWorkspaceHeader
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          onPrefetchLeaderboard={() =>
            useAnalyticsCatalogStore.getState().fetchLeaderboardData({ userId: user?.id ?? null })
          }
        />
      }
      errorBanner={
        activeTab === "ACTIVITIES" && analyticsError && show(0) ? (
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
        ) : null
      }
      metrics={
        <AnalyticsMetricsBar
          isLoading={!show(0)}
          longestStreak={longestStreak}
          savedWords={savedWords}
          minutesStudied={minutesStudied}
          totalXp={totalXp}
          weeklyRank={weeklyRank}
        />
      }
      body={
        <AnimatePresence initial={false} mode="wait">
          {activeTab === "LEADERBOARD" ? (
            <LeaderboardTabPane
              key="leaderboard-pane"
              isLoadingLeaderboard={isLoadingLeaderboard || !show(0)}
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
              isLoading={!show(0)}
              isLoadingHeatmap={!show(1)}
              isLoadingCharts={!show(2)}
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
      }
    />
  );
}
