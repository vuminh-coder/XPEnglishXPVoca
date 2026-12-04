"use client";
import React from "react";
import { motion } from "framer-motion";
import { SkillMode, SkillThemeConfig } from "../../types";
import { HeatmapMatrixCard } from "./HeatmapMatrixCard";
import { SkillAnalyticsCard } from "./SkillAnalyticsCard";

interface ActivitiesTabPaneProps {
  isLoading: boolean;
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
  return (
    <motion.div
      id="analytics-tabpanel-activities"
      role="tabpanel"
      aria-labelledby="analytics-tab-activities"
      key="activities-tab"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.11, ease: [0.2, 0, 0, 1] }}
      className="-mx-3 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme divide-y divide-[var(--xp-border)]"
    >
      <HeatmapMatrixCard
        isLoading={isLoading}
        totalActivities={totalActivities}
        monthList={monthList}
        heatmapWeeks={heatmapWeeks}
      />

      <SkillAnalyticsCard
        isLoading={isLoading}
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
