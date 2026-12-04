"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Headphones,
  Mic,
  BookOpen,
  Wand2,
  Puzzle,
  TrendingUp,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  SKILL_CONFIGS,
  SkillType,
  getLocalDateString,
} from "@/stores/skillChartStore";
import {
  buildSmoothChartPaths,
  computeChartTooltipLayout,
  useInterpolatedYPoints,
} from "@/features/analytics/utils/chartGeometry";
import { SKILL_SUB_ACTIONS } from "@/features/analytics/constants";

const SKILL_LIGHT_COLORS: Record<SkillType, string> = {
  dictation: "#0B4EA2",
  shadowing: "#185BB5",
  speaking: "#0B4EA2",
  vocab: "#0E6B47",
  writing: "#935406",
};

const SKILL_DARK_COLORS: Record<SkillType, string> = {
  dictation: "#74B3FF",
  shadowing: "#74B3FF",
  speaking: "#74B3FF",
  vocab: "#56DDA4",
  writing: "#F5BC49",
};

const SKILL_TAB_CONFIGS = [
  { id: "dictation", label: "Dictation", shortLabel: "Dictation", Icon: Headphones },
  { id: "shadowing", label: "Shadowing", shortLabel: "Shadowing", Icon: Mic },
  { id: "speaking", label: "Hội thoại AI", shortLabel: "Hội thoại", Icon: Wand2 },
  { id: "vocab", label: "Từ vựng", shortLabel: "Từ vựng", Icon: BookOpen },
  { id: "writing", label: "Ghép câu", shortLabel: "Ghép câu", Icon: Puzzle },
] as const;

export type SkillTabId = (typeof SKILL_TAB_CONFIGS)[number]["id"];

export interface SkillWeeklyPoint {
  day: string;
  isoDate?: string;
  minutes: number;
  isToday?: boolean;
  isFuture?: boolean;
}

interface DashboardSkillChartCardProps {
  activeSkillTab: SkillTabId | SkillType;
  setActiveSkillTab: (tab: any) => void;
  selectedDayDate?: string | null;
  onSelectDayDate?: (isoDate: string) => void;
  selectedDayIndex?: number | null;
  setSelectedDayIndex?: React.Dispatch<React.SetStateAction<number | null>>;
  isLoadingChart: boolean;
  skillWeeklyChartData: SkillWeeklyPoint[];
  currentSkillConfig?: { color: string; gradientId: string; label: string };
  maxSkillMinutes?: number;
  totalSkillMinutes?: number;
  skillTotalMinutes?: number;
  bestDayMinutes?: number;
  targetYPoints?: number[];
}

export const DashboardSkillChartCard = React.memo(function DashboardSkillChartCard({
  activeSkillTab,
  setActiveSkillTab,
  selectedDayDate,
  onSelectDayDate,
  selectedDayIndex,
  setSelectedDayIndex,
  isLoadingChart,
  skillWeeklyChartData,
  currentSkillConfig: propSkillConfig,
  maxSkillMinutes: propMaxMinutes,
  totalSkillMinutes: propTotalMinutes,
  skillTotalMinutes,
  bestDayMinutes: propBestDay,
  targetYPoints: propTargetYPoints,
}: DashboardSkillChartCardProps) {
  const baseConfig = propSkillConfig || SKILL_CONFIGS[activeSkillTab as SkillType] || {
    color: "#0B4EA2",
    gradientId: "folioChartFill",
    label: "Kỹ năng",
  };
  const lightSkillColor =
    SKILL_LIGHT_COLORS[activeSkillTab as SkillType] ?? baseConfig.color;
  const darkSkillColor =
    SKILL_DARK_COLORS[activeSkillTab as SkillType] ?? lightSkillColor;

  const todayIso = getLocalDateString(new Date());
  const normalizedWeekData = useMemo(
    () =>
      skillWeeklyChartData.map((d) => {
        const isFuture =
          typeof d.isFuture === "boolean"
            ? d.isFuture
            : Boolean(d.isoDate && d.isoDate > todayIso);
        const isToday =
          typeof d.isToday === "boolean"
            ? d.isToday
            : Boolean(d.isoDate && d.isoDate === todayIso);
        return {
          ...d,
          isFuture,
          isToday,
          minutes: isFuture ? 0 : Math.max(0, d.minutes || 0),
        };
      }),
    [skillWeeklyChartData, todayIso]
  );

  const nonFutureWeekData = useMemo(
    () => normalizedWeekData.filter((d) => !d.isFuture),
    [normalizedWeekData]
  );

  const totalSkillMinutes =
    propTotalMinutes ??
    skillTotalMinutes ??
    nonFutureWeekData.reduce((acc, curr) => acc + curr.minutes, 0);
  const rawMax = Math.max(...nonFutureWeekData.map((d) => d.minutes), 0);
  const maxSkillMinutes =
    propMaxMinutes ?? Math.max(60, Math.ceil(rawMax / 15) * 15);
  const bestDayMinutes = propBestDay ?? rawMax;
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const targetYPoints = useMemo(
    () =>
      propTargetYPoints ||
      normalizedWeekData.map((d) => {
        const ratio = Math.min(1, Math.max(0, d.minutes) / maxSkillMinutes);
        return 204 - ratio * 164;
      }),
    [propTargetYPoints, normalizedWeekData, maxSkillMinutes]
  );

  const animatedYPoints = useInterpolatedYPoints(targetYPoints, 320);

  const detectedTodayIdx = normalizedWeekData.findIndex((d) => d.isToday);
  const todayIdx = detectedTodayIdx >= 0 ? detectedTodayIdx : 0;

  const activeIndex = useMemo(() => {
    if (selectedDayDate) {
      const matchIdx = normalizedWeekData.findIndex(
        (d) => d.isoDate === selectedDayDate && !d.isFuture
      );
      if (matchIdx >= 0) return matchIdx;
      return todayIdx;
    }
    if (
      typeof selectedDayIndex === "number" &&
      normalizedWeekData[selectedDayIndex] &&
      !normalizedWeekData[selectedDayIndex].isFuture
    ) {
      return selectedDayIndex;
    }
    return todayIdx;
  }, [selectedDayDate, selectedDayIndex, normalizedWeekData, todayIdx]);

  const handleSelectDay = (idx: number) => {
    const targetDay = normalizedWeekData[idx];
    if (!targetDay || targetDay.isFuture) return;

    if (onSelectDayDate && targetDay.isoDate) {
      const fallbackToday = normalizedWeekData[todayIdx]?.isoDate || todayIso;
      onSelectDayDate(
        selectedDayDate === targetDay.isoDate && targetDay.isoDate !== fallbackToday
          ? fallbackToday
          : targetDay.isoDate
      );
      return;
    }

    if (setSelectedDayIndex) {
      setSelectedDayIndex(selectedDayIndex === idx ? null : idx);
    }
  };
  const subAction = SKILL_SUB_ACTIONS[activeSkillTab] || SKILL_SUB_ACTIONS.vocab;
  const SubActionIcon = subAction.Icon;

  return (
    <div
      suppressHydrationWarning
      style={
        {
          "--skill-accent": lightSkillColor,
          "--skill-accent-dark": darkSkillColor,
        } as React.CSSProperties
      }
      className="space-y-3.5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-main truncate">
              Thời lượng luyện tập trong tuần
            </h3>
            <span className="text-xs font-normal text-sub block tabular-nums">
              Tổng cộng:{" "}
              <strong suppressHydrationWarning className="font-semibold text-brand-text">
                {totalSkillMinutes} phút
              </strong>
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeSkillTab}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.14 }}
            className="flex items-center gap-1.5 text-xs shrink-0 tabular-nums"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--skill-accent)] dark:bg-[var(--skill-accent-dark)]" />
            <span suppressHydrationWarning className="font-medium text-sub">
              Đỉnh tuần:{" "}
              <strong className="font-semibold text-main">{bestDayMinutes}m</strong>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Responsive Wrapped Underline Tabs (All 5 skills fit cleanly without clipping at 1280px or 375px) */}
      <div
        role="tablist"
        aria-label="Chọn kỹ năng luyện tập"
        className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1 border-b border-theme select-none"
      >
        {SKILL_TAB_CONFIGS.map((tab, tabIdx) => {
          const isActive = activeSkillTab === tab.id;
          const Icon = tab.Icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls="skill-chart-panel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveSkillTab(tab.id)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const dir = e.key === "ArrowRight" ? 1 : -1;
                  const nextIdx =
                    (tabIdx + dir + SKILL_TAB_CONFIGS.length) %
                    SKILL_TAB_CONFIGS.length;
                  const nextTab = SKILL_TAB_CONFIGS[nextIdx];
                  setActiveSkillTab(nextTab.id);
                  const nextBtn = document.getElementById(`tab-${nextTab.id}`);
                  nextBtn?.focus();
                }
              }}
              className={`relative pb-2 pt-1 text-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-px ${
                isActive
                  ? "border-brand text-brand-text font-semibold"
                  : "border-transparent text-sub hover:text-main font-medium"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Unboxed Coordinate Canvas (Flat Folio paper wash, no multi-stop gradient) */}
      {isLoadingChart ? (
        <div
          id="skill-chart-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeSkillTab}`}
          className="relative pt-2 pb-1 rounded-xl bg-canvas-subtle/45 overflow-hidden"
        >
          <div className="w-full relative">
            <svg viewBox="0 0 700 220" className="w-full h-auto overflow-visible select-none">
              {[40, 81, 122, 163, 204].map((y, sIdx) => {
                const isBaseline = sIdx === 4;
                const yLabels = ["60m", "45m", "30m", "15m", "0m"];
                return (
                  <g key={sIdx}>
                    <line
                      x1="64"
                      y1={y}
                      x2="684"
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity={isBaseline ? 0.8 : 0.45}
                      className="text-theme"
                      strokeDasharray={isBaseline ? undefined : "2 4"}
                    />
                    <text
                      x="52"
                      y={y}
                      textAnchor="end"
                      dominantBaseline="central"
                      className="fill-[var(--color-text-muted)] font-sans text-[1.125rem] sm:text-[0.9375rem] font-medium tabular-nums"
                    >
                      {yLabels[sIdx]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div
            style={{ paddingLeft: "9.14%", paddingRight: "2.29%" }}
            className="grid grid-cols-7 text-center pt-0 pb-1.5 gap-0"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <div key={day} className="py-1.5 px-0.5">
                <ShimmerBox className="h-3.5 w-9 mx-auto rounded" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          id="skill-chart-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeSkillTab}`}
          className="relative pt-2 pb-1 rounded-xl bg-canvas-subtle/45 overflow-hidden"
        >
          <div className="w-full relative">
            <svg viewBox="0 0 700 220" className="w-full h-auto overflow-visible select-none">
              {[
                { y: 40, label: `${maxSkillMinutes}m` },
                { y: 81, label: `${Math.round(maxSkillMinutes * 0.75)}m` },
                { y: 122, label: `${Math.round(maxSkillMinutes * 0.5)}m` },
                { y: 163, label: `${Math.round(maxSkillMinutes * 0.25)}m` },
                { y: 204, label: "0m", isBaseline: true },
              ].map((step, sIdx) => (
                <g key={sIdx}>
                  <line
                    x1="64"
                    y1={step.y}
                    x2="684"
                    y2={step.y}
                    stroke="currentColor"
                    strokeOpacity={step.isBaseline ? 0.9 : 0.5}
                    className="text-theme-strong"
                    strokeDasharray={step.isBaseline ? undefined : "2 4"}
                  />
                  <text
                    x="52"
                    y={step.y}
                    textAnchor="end"
                    dominantBaseline="central"
                    className="fill-[var(--color-text-muted)] font-sans text-[1.125rem] sm:text-[0.9375rem] font-medium tabular-nums"
                  >
                    {step.label}
                  </text>
                </g>
              ))}

              {(() => {
                const padLeft = 64;
                const padRight = 16;
                const chartEndX = 700 - padRight;
                const colWidth = (chartEndX - padLeft) / 7;
                const animatedPoints = normalizedWeekData.map((d, i) => {
                  const x = padLeft + (i + 0.5) * colWidth;
                  const y =
                    animatedYPoints[i] ??
                    204 - (Math.min(1, Math.max(0, d.minutes) / maxSkillMinutes) * 164);
                  return {
                    x,
                    y,
                    day: d.day,
                    isoDate: d.isoDate,
                    minutes: d.minutes,
                    isToday: d.isToday,
                    isFuture: d.isFuture,
                  };
                });

                const plottedPoints = animatedPoints.filter((p) => !p.isFuture);
                const plottedEndX =
                  plottedPoints.length > 0
                    ? plottedPoints[plottedPoints.length - 1].x
                    : padLeft;

                const { pathD, areaD } = buildSmoothChartPaths(
                  plottedPoints,
                  204,
                  padLeft,
                  plottedEndX
                );
                const selPoint = animatedPoints[activeIndex];
                const tooltipLayout = selPoint && !selPoint.isFuture
                  ? computeChartTooltipLayout({
                      x: selPoint.x,
                      y: selPoint.y,
                      label: `${selPoint.minutes} phút`,
                      padLeft,
                      padRight,
                      svgW: 700,
                      charWidth: 9.6,
                      badgeHeight: 24,
                      gap: 12,
                    })
                  : null;

                return (
                  <g>
                    {plottedPoints.length > 0 && (
                      <>
                        <path
                          d={areaD}
                          fill={lightSkillColor}
                          fillOpacity="0.09"
                          className="dark:fill-[var(--skill-accent-dark)]"
                        />

                        <path
                          d={pathD}
                          fill="none"
                          stroke={lightSkillColor}
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="stroke-[var(--skill-accent)] dark:stroke-[var(--skill-accent-dark)] transition-colors duration-200"
                        />
                      </>
                    )}

                    {hoveredIdx !== null &&
                      hoveredIdx !== activeIndex &&
                      animatedPoints[hoveredIdx] &&
                      !animatedPoints[hoveredIdx].isFuture && (
                        <circle
                          cx={animatedPoints[hoveredIdx].x}
                          cy={animatedPoints[hoveredIdx].y}
                          r="4"
                          className="pointer-events-none fill-[var(--skill-accent)] dark:fill-[var(--skill-accent-dark)] opacity-75"
                        />
                      )}

                    {selPoint && !selPoint.isFuture && tooltipLayout && (
                      <g className="pointer-events-none">
                        {selPoint.y < 196 && (
                          <line
                            x1={selPoint.x}
                            y1={selPoint.y + 6}
                            x2={selPoint.x}
                            y2={204}
                            stroke={lightSkillColor}
                            strokeWidth="1.4"
                            strokeDasharray="2 3"
                            strokeOpacity="0.45"
                            className="stroke-[var(--skill-accent)] dark:stroke-[var(--skill-accent-dark)]"
                          />
                        )}
                        <circle
                          cx={selPoint.x}
                          cy={selPoint.y}
                          r="9"
                          fillOpacity="0.14"
                          className="fill-[var(--skill-accent)] dark:fill-[var(--skill-accent-dark)]"
                        />
                        <circle
                          cx={selPoint.x}
                          cy={selPoint.y}
                          r="4.5"
                          className="fill-[var(--skill-accent)] dark:fill-[var(--skill-accent-dark)]"
                        />
                        <text
                          suppressHydrationWarning
                          x={tooltipLayout.centerX}
                          y={tooltipLayout.textY}
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="fill-[var(--skill-accent)] dark:fill-[var(--skill-accent-dark)] font-sans text-[1rem] sm:text-[0.9375rem] font-bold tracking-tight select-none tabular-nums"
                        >
                          {selPoint.minutes} phút
                        </text>
                      </g>
                    )}

                    {animatedPoints.map((p, idx) =>
                      p.isFuture ? (
                        <rect
                          key={`col-hitbox-future-${idx}`}
                          aria-hidden="true"
                          x={padLeft + idx * colWidth}
                          y="0"
                          width={colWidth}
                          height="220"
                          fill="transparent"
                        />
                      ) : (
                        <rect
                          key={`col-hitbox-${idx}`}
                          role="button"
                          tabIndex={0}
                          aria-label={`${p.day}${p.isToday ? " (Hôm nay)" : ""}: ${p.minutes} phút luyện tập`}
                          x={padLeft + idx * colWidth}
                          y="0"
                          width={colWidth}
                          height="220"
                          fill="transparent"
                          className="cursor-pointer focus:outline-none focus-visible:fill-[var(--color-primary-tint)]"
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          onClick={() => handleSelectDay(idx)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleSelectDay(idx);
                            }
                          }}
                        />
                      )
                    )}
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* 7 Day Column Buttons */}
          <div
            style={{ paddingLeft: "9.14%", paddingRight: "2.29%" }}
            className="grid grid-cols-7 text-center pt-0 pb-1.5 gap-0"
          >
            {normalizedWeekData.map((d, i) => {
              const isSelected = activeIndex === i;
              const isToday = d.isToday;
              const isFuture = d.isFuture;

              return (
                <button
                  key={d.isoDate || i}
                  type="button"
                  disabled={isFuture}
                  aria-disabled={isFuture}
                  aria-pressed={isFuture ? undefined : isSelected}
                  data-future-day={isFuture ? "true" : undefined}
                  onMouseEnter={() => {
                    if (!isFuture) setHoveredIdx(i);
                  }}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => handleSelectDay(i)}
                  className={`py-1.5 px-0.5 rounded-t-md text-center transition-colors font-sans text-xs tabular-nums ${
                    isFuture
                      ? "text-muted-theme/55 font-normal border-b-2 border-transparent cursor-not-allowed opacity-65"
                      : isSelected
                      ? isToday
                        ? "text-amber-text font-semibold border-b-2 border-amber-accent bg-amber-tint/60 cursor-pointer"
                        : "text-brand-text font-semibold border-b-2 border-brand bg-brand-tint/60 cursor-pointer"
                      : isToday
                      ? "text-amber-text font-semibold border-b-2 border-transparent hover:bg-surface-hover cursor-pointer"
                      : "text-sub hover:text-main font-medium border-b-2 border-transparent cursor-pointer"
                  }`}
                >
                  <span className="sm:hidden leading-tight block">
                    {d.day.replace(/\s*Th\s*/i, "/")}
                  </span>
                  <span className="hidden sm:block leading-tight">{d.day}</span>
                  {isToday && (
                    <span className="block text-[0.625rem] font-semibold text-amber-text leading-tight mt-0.5">
                      Hôm nay
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Single-line Practice Link */}
      <div className="pt-1 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
            <SubActionIcon className="w-4 h-4 stroke-[2]" />
          </div>
          <span className="text-xs sm:text-sm font-medium text-main truncate">
            {subAction.title}
          </span>
        </div>

        <Link
          href={subAction.href}
          className="shrink-0 min-h-[2.25rem] sm:min-h-0 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-brand-tint text-brand-text border border-brand-subtle hover:bg-brand hover:text-white flex items-center cursor-pointer transition-colors whitespace-nowrap"
        >
          {subAction.ctaLabel}
        </Link>
      </div>
    </div>
  );
});
