"use client";
import React from "react";
import { motion } from "framer-motion";
import { SkillMode, SkillThemeConfig } from "../../types";
import { HeatmapMatrixCard } from "./HeatmapMatrixCard";
import { SkillAnalyticsCard } from "./SkillAnalyticsCard";

interface ActivitiesTabPaneProps {
  isLoading: boolean;
  isLoadingHeatmap?: boolean;
  isLoadingCharts?: boolean;
  totalActivities: number;
  monthList: { name: string; startIndex: number }[];
  heatmapWeeks: any[][];
  modeFilter: SkillMode;
  setModeFilter: (mode: SkillMode) => void;
  currentTheme: SkillThemeConfig;
  activeSkillData: { minutes: number[]; xp: number[] };
  dates: string[];
  selectedDayIndex: number | null;
  setSelectedDayIndex: (idx: number | null) => void;
}

export const ActivitiesTabPane: React.FC<ActivitiesTabPaneProps> = ({
  isLoading,
  isLoadingHeatmap,
  isLoadingCharts,
  totalActivities,
  monthList,
  heatmapWeeks,
  modeFilter,
  setModeFilter,
  currentTheme,
  activeSkillData,
  dates,
  selectedDayIndex,
  setSelectedDayIndex,
}) => {
  const effectiveHeatmapLoading = isLoadingHeatmap ?? isLoading;
  const effectiveChartsLoading = isLoadingCharts ?? isLoading;

  return (
    <motion.div
      id="analytics-tabpanel-activities"
      role="tabpanel"
      aria-labelledby="analytics-tab-activities"
      key="activities-tab"
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className="-mx-3 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme divide-y divide-[var(--xp-border)]"
    >
      <HeatmapMatrixCard
        isLoading={effectiveHeatmapLoading}
        totalActivities={totalActivities}
        monthList={monthList}
        heatmapWeeks={heatmapWeeks}
      />

      <SkillAnalyticsCard
        isLoading={effectiveChartsLoading}
        modeFilter={modeFilter}
        setModeFilter={setModeFilter}
        currentTheme={currentTheme}
        activeSkillData={activeSkillData}
        dates={dates}
        selectedDayIndex={selectedDayIndex}
        setSelectedDayIndex={setSelectedDayIndex}
      />
    </motion.div>
  );
};
