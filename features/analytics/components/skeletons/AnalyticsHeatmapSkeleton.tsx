"use client";

import React, { useMemo } from "react";
import { HeatmapMatrixCard } from "../activities/HeatmapMatrixCard";
import { getRollingMonthList } from "../../utils/months";

export interface AnalyticsHeatmapSkeletonProps {
  monthList?: { name: string; startIndex: number }[];
}

/**
 * Framed skeleton for HeatmapMatrixCard ("Ma trận hoạt động học tập" & "Nhịp độ 6 tháng").
 */
export function AnalyticsHeatmapSkeleton({
  monthList: propMonthList,
}: AnalyticsHeatmapSkeletonProps) {
  const defaultMonths = useMemo(() => getRollingMonthList(), []);
  const monthList = propMonthList ?? defaultMonths;

  return (
    <HeatmapMatrixCard
      isLoading
      totalActivities={0}
      monthList={monthList}
      heatmapWeeks={[]}
    />
  );
}
