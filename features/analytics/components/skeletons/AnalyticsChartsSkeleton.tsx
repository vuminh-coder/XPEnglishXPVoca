"use client";

import React, { useMemo } from "react";
import { SkillAnalyticsCard } from "../activities/SkillAnalyticsCard";
import { SKILL_THEMES } from "../../constants";
import {
  ROLLING_30D_TODAY_INDEX,
  createZeroMilestoneSeries,
  getRolling30DayMilestoneDates,
} from "../../utils/months";

export interface AnalyticsChartsSkeletonProps {
  dates?: string[];
}

/**
 * Framed skeleton for SkillAnalyticsCard (5 underline skill tabs, dual 220px SVG waveform canvases, CTA footer).
 */
export function AnalyticsChartsSkeleton({ dates: propDates }: AnalyticsChartsSkeletonProps) {
  const defaultDates = useMemo(() => getRolling30DayMilestoneDates(), []);
  const dates = propDates ?? defaultDates;

  return (
    <SkillAnalyticsCard
      isLoading
      modeFilter="Dictation"
      setModeFilter={() => {}}
      currentTheme={SKILL_THEMES.Dictation}
      activeSkillData={{
        minutes: createZeroMilestoneSeries(dates.length),
        xp: createZeroMilestoneSeries(dates.length),
      }}
      dates={dates}
      selectedDayIndex={ROLLING_30D_TODAY_INDEX}
      setSelectedDayIndex={() => {}}
    />
  );
}
