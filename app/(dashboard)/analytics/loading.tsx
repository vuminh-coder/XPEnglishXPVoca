"use client";
import React, { useMemo } from "react";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import {
  AnalyticsFrame,
  AnalyticsWorkspaceHeader,
  AnalyticsMetricsSkeleton,
  AnalyticsHeatmapSkeleton,
  AnalyticsChartsSkeleton,
} from "@/features/analytics";
import { getRollingMonthList, getRolling30DayMilestoneDates } from "@/features/analytics/utils/months";

/**
 * Route loading boundary (`app/(dashboard)/analytics/loading.tsx`).
 * Uses `AnalyticsFrame` + `<Analytics><Section>Skeleton` so header chrome, KPI tiles,
 * borders, and chart axes mount immediately without a monolithic gray placeholder.
 */
export default function AnalyticsLoading() {
  const monthList = useMemo(() => getRollingMonthList(), []);
  const dates = useMemo(() => getRolling30DayMilestoneDates(), []);

  return (
    <AnalyticsFrame
      topHeader={<AppTopHeaderSkeleton className="lg:hidden" showGamificationStats={false} />}
      workspaceHeader={<AnalyticsWorkspaceHeader activeTab="ACTIVITIES" />}
      metrics={<AnalyticsMetricsSkeleton />}
      body={
        <div className="-mx-3 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme divide-y divide-[var(--xp-border)]">
          <AnalyticsHeatmapSkeleton monthList={monthList} />
          <AnalyticsChartsSkeleton dates={dates} />
        </div>
      }
    />
  );
}
