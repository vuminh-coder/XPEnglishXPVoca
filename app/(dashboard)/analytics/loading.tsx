"use client";
import React, { useMemo } from "react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  HeatmapMatrixCard,
  SkillAnalyticsCard,
  SKILL_THEMES,
} from "@/features/analytics";
import { getRollingMonthList } from "@/features/analytics/utils/months";
import { get30DaySkillAnalytics } from "@/stores/skillChartStore";

import { BarChart3, Trophy, Flame, BookmarkCheck, Clock, Target } from "lucide-react";

export default function AnalyticsLoading() {
  const monthList = useMemo(() => getRollingMonthList(), []);
  const dates = useMemo(() => get30DaySkillAnalytics(undefined, "dictation").dates, []);

  return (
    <div className="w-full min-h-screen bg-canvas font-sans select-none">
      {/* 1. MOBILE TOP HEADER (lg:hidden - matches page.tsx 1:1) */}
      <AppTopHeader className="lg:hidden" />

      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-24 sm:pb-14">
        {/* 2. WORKSPACE HEADER SKELETON (1:1 with AnalyticsWorkspaceHeader underline tabs) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme">
          <div className="min-w-0 pb-1 sm:pb-3">
            <h1 className="text-xl sm:text-2xl font-black text-main font-display leading-tight">
              Thống Kê Học Tập
            </h1>
            <p className="text-xs font-medium text-sub leading-tight mt-0.5">
              Theo dõi tiến độ, thời lượng luyện tập và thứ hạng của bạn
            </p>
          </div>

          <div className="flex items-center gap-6 sm:gap-7 shrink-0 -mb-px overflow-x-auto no-scrollbar">
            <div className="pb-2.5 sm:pb-3 pt-1 text-xs sm:text-sm font-extrabold text-brand-text border-b-2 border-brand flex items-center gap-1.5 whitespace-nowrap">
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span>Hoạt Động Của Tôi</span>
            </div>
            <div className="pb-2.5 sm:pb-3 pt-1 text-xs sm:text-sm font-semibold text-sub border-b-2 border-transparent flex items-center gap-1.5 whitespace-nowrap">
              <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Bảng Xếp Hạng XP</span>
            </div>
          </div>
        </div>

        {/* 3. HERO TOP 5 METRICS SKELETON (1:1 with AnalyticsMetricsBar tonal wells + icons) */}
        <div className="py-1 grid grid-cols-2 sm:grid-cols-6 xl:grid-cols-5 gap-x-4 gap-y-3.5 sm:gap-x-5 xl:gap-0 xl:divide-x xl:divide-[var(--xp-border)]">
          {[
            { label: "Chuỗi dài nhất", Icon: Flame, bg: "bg-amber-500/12 dark:bg-amber-500/18 text-amber-600 dark:text-amber-400", w: "w-14" },
            { label: "Vốn từ đã tích lũy", Icon: BookmarkCheck, bg: "bg-emerald-500/12 dark:bg-emerald-500/18 text-emerald-600 dark:text-emerald-400", w: "w-16" },
            { label: "Thời gian học", Icon: Clock, bg: "bg-brand-tint text-brand-text", w: "w-12" },
            { label: "Tổng điểm tích lũy", Icon: Target, bg: "bg-purple-500/12 dark:bg-purple-500/18 text-purple-600 dark:text-purple-400", w: "w-20" },
            { label: "Hạng của bạn", Icon: Trophy, bg: "bg-rose-500/12 dark:bg-rose-500/18 text-rose-600 dark:text-rose-400", w: "w-16" },
          ].map((card, idx) => (
            <div
              key={card.label}
              className={`py-0.5 flex items-center gap-3 ${
                idx === 4
                  ? "col-span-2 sm:col-span-3 xl:col-span-1 xl:pl-5"
                  : idx === 3
                  ? "sm:col-span-3 xl:col-span-1 xl:px-5"
                  : idx === 0
                  ? "sm:col-span-2 xl:col-span-1 xl:pr-5"
                  : "sm:col-span-2 xl:col-span-1 xl:px-5"
              }`}
            >
              <div className={`w-10 h-10 rounded-xl ${card.bg} shrink-0 flex items-center justify-center`}>
                <card.Icon className="w-5 h-5 stroke-[2.2]" />
              </div>
              <div className="min-w-0 flex-1">
                <ShimmerBox className={`h-6 ${card.w} rounded-lg my-0.5`} />
                <div className="text-xs text-slate-500 dark:text-slate-400 font-bold leading-tight mt-0.5 truncate">
                  {card.label}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4. UNBOXED EDITORIAL STUDIO CONTAINER SKELETON */}
        <div className="-mx-4 sm:-mx-6 lg:mx-0 border-t lg:border-b border-slate-200/80 dark:border-slate-800/80 divide-y divide-slate-200/80 dark:divide-slate-800/80">
          {/* 4.1 6-MONTH HEATMAP MATRIX 1:1 SKELETON */}
          <HeatmapMatrixCard
            isLoading={true}
            totalActivities={0}
            monthList={monthList}
            heatmapWeeks={[]}
            hoveredHeatmapTile={null}
            onHoverTile={() => {}}
          />

          {/* 4.2 SKILL ANALYTICS 30-DAY CHARTS 1:1 SKELETON */}
          <SkillAnalyticsCard
            isLoading={true}
            modeFilter="Dictation"
            setModeFilter={() => {}}
            currentTheme={SKILL_THEMES.Dictation}
            activeSkillData={{ minutes: [0, 0, 0, 0, 0, 0, 0, 0], xp: [0, 0, 0, 0, 0, 0, 0, 0] }}
            dates={dates}
            selectedDayIndex={4}
            setSelectedDayIndex={() => {}}
          />
        </div>
      </div>
    </div>
  );
}
