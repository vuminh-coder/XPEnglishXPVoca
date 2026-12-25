"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Headphones,
  Mic,
  Puzzle,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  SkillType,
  getLocalDateString,
} from "@/stores/skillChartStore";
import {
  CHART_PAD_LEFT,
  CHART_PAD_RIGHT,
  DASHBOARD_CHART_BASELINE_Y,
  DASHBOARD_CHART_HEIGHT,
  DASHBOARD_CHART_PAD_TOP,
  DASHBOARD_CHART_Y_COORDS,
  buildSmoothChartPaths,
  computeChartTooltipLayout,
  useChartWidth,
  useInterpolatedYPoints,
} from "@/features/analytics/utils/chartGeometry";
import { SKILL_SUB_ACTIONS } from "@/features/analytics/constants";

const SKILL_TOKEN_COLORS: Record<SkillType, string> = {
  dictation: "var(--color-primary-text)",
  shadowing: "var(--color-secondary)",
  speaking: "var(--color-accent-ai)",
  vocab: "var(--color-success-text)",
  writing: "var(--color-warning-text)",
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
  void propSkillConfig;
  const skillAccentToken =
    SKILL_TOKEN_COLORS[activeSkillTab as SkillType] ?? "var(--color-primary-text)";

  const { ref: chartContainerRef, width: svgW } = useChartWidth();
  const axisRef = useRef<HTMLDivElement>(null);

  const padLeft = CHART_PAD_LEFT;
  const padRight = CHART_PAD_RIGHT;
  const baselineY = DASHBOARD_CHART_BASELINE_Y;
  const padTop = DASHBOARD_CHART_PAD_TOP;
  const plotRange = baselineY - padTop;
  const chartEndX = Math.max(padLeft + 1, svgW - padRight);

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

  const ySteps = [
    maxSkillMinutes,
    Math.round(maxSkillMinutes * 0.75),
    Math.round(maxSkillMinutes * 0.5),
    Math.round(maxSkillMinutes * 0.25),
    0,
  ];

  const targetYPoints = useMemo(
    () =>
      propTargetYPoints ||
      normalizedWeekData.map((d) => {
        const ratio =
          maxSkillMinutes > 0
            ? Math.min(1, Math.max(0, d.minutes) / maxSkillMinutes)
            : 0;
        return baselineY - ratio * plotRange;
      }),
    [propTargetYPoints, normalizedWeekData, maxSkillMinutes, baselineY, plotRange]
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

  const focusDayButton = (idx: number) => {
    const validIndices = normalizedWeekData
      .map((d, index) => (!d.isFuture ? index : -1))
      .filter((index) => index >= 0);
    if (validIndices.length === 0) return;

    const clampedTarget = validIndices.includes(idx)
      ? idx
      : validIndices[validIndices.length - 1];
    handleSelectDay(clampedTarget);
    const btn = axisRef.current?.querySelectorAll<HTMLButtonElement>("button")[clampedTarget];
    btn?.focus();
  };

  const colWidth =
    Math.max(1, chartEndX - padLeft) / Math.max(normalizedWeekData.length, 1);
  const animatedPoints = normalizedWeekData.map((d, i) => {
    const x = padLeft + (i + 0.5) * colWidth;
    const fallbackRatio =
      maxSkillMinutes > 0
        ? Math.min(1, Math.max(0, d.minutes) / maxSkillMinutes)
        : 0;
    const y = animatedYPoints[i] ?? baselineY - fallbackRatio * plotRange;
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
    baselineY,
    padLeft,
    plottedEndX
  );

  const selPoint = animatedPoints[activeIndex];
  const tooltipLayout =
    selPoint && !selPoint.isFuture
      ? computeChartTooltipLayout({
          x: selPoint.x,
          y: selPoint.y,
          label: `${selPoint.minutes} phút`,
          padLeft,
          padRight,
          svgW,
          charWidth: 7.8,
          badgeHeight: 24,
          gap: 12,
        })
      : null;

  const subAction = SKILL_SUB_ACTIONS[activeSkillTab] || SKILL_SUB_ACTIONS.vocab;
  const SubActionIcon = subAction.Icon;
  const gradientId = `dashboardSkillGrad-${activeSkillTab}`;

  return (
    <div
      suppressHydrationWarning
      style={
        {
          "--skill-accent": skillAccentToken,
        } as React.CSSProperties
      }
      className="space-y-4"
    >
      {/* Header matching /analytics HighDpiWaveformChart */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-main font-display leading-snug truncate">
              Thời lượng luyện tập trong tuần
            </h3>
            <span className="text-[0.6875rem] sm:text-xs font-medium text-sub block tabular-nums">
              Tổng cộng:{" "}
              <strong
                suppressHydrationWarning
                className="font-bold font-sans text-brand-text tabular-nums"
              >
                {totalSkillMinutes} phút
              </strong>
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeSkillTab}-${activeIndex}-${bestDayMinutes}`}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.16 }}
            className="flex items-center gap-1.5 text-[0.6875rem] sm:text-xs font-sans shrink-0"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--skill-accent)] shrink-0" />
            <span
              suppressHydrationWarning
              className="font-medium text-sub tabular-nums flex items-center gap-2.5"
            >
              {selPoint && !selPoint.isFuture && (
                <span>
                  {selPoint.day}{" "}
                  <strong className="font-bold text-[var(--skill-accent)]">
                    {selPoint.minutes}m
                  </strong>
                </span>
              )}
              <span className="font-medium text-sub">
                Đỉnh tuần:{" "}
                <strong className="font-bold text-main">{bestDayMinutes}m</strong>
              </span>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Natural-Width Underline Tabs (Zero crowding on Desktop & single row on Mobile) */}
      <div
        role="tablist"
        aria-label="Chọn kỹ năng luyện tập"
        className="flex items-center justify-between sm:justify-start gap-4 sm:gap-6 overflow-x-auto no-scrollbar border-b border-theme select-none"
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
              className={`relative shrink-0 pb-2.5 pt-1.5 px-0.5 sm:px-1 text-xs sm:text-[0.8125rem] transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap border-b-2 -mb-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] rounded-t-md ${
                isActive
                  ? "border-brand text-brand-text font-bold"
                  : "border-transparent text-sub hover:text-main font-semibold"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Unboxed Interactive SVG Waveform Canvas matching Analytics UI/UX */}
      {isLoadingChart ? (
        <div
          id="skill-chart-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeSkillTab}`}
          className="relative pt-3 pb-1 rounded-xl bg-gradient-to-b from-canvas-subtle/85 via-canvas-subtle/35 to-transparent dark:from-canvas-subtle/60 dark:via-canvas-subtle/20 overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-[var(--color-primary-contrast)]/35 dark:before:via-[var(--color-primary-contrast)]/10 before:to-transparent before:z-10 before:pointer-events-none"
        >
          <div
            ref={chartContainerRef}
            className="w-full relative"
            style={{ height: DASHBOARD_CHART_HEIGHT }}
          >
            <svg
              viewBox={`0 0 ${svgW} ${DASHBOARD_CHART_HEIGHT}`}
              width="100%"
              height={DASHBOARD_CHART_HEIGHT}
              className="block overflow-visible select-none"
              aria-hidden="true"
            >
              {DASHBOARD_CHART_Y_COORDS.map((y, sIdx) => {
                const isBaseline = sIdx === 4;
                const defaultLabels = ["60m", "45m", "30m", "15m", "0m"];
                return (
                  <g key={sIdx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartEndX}
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity={isBaseline ? 0.55 : 0.7}
                      className={
                        isBaseline
                          ? "text-[var(--color-border-strong)]"
                          : "text-[var(--color-border)]"
                      }
                      strokeDasharray={isBaseline ? undefined : "2 4"}
                    />
                    <text
                      x={padLeft - 10}
                      y={y}
                      textAnchor="end"
                      dominantBaseline="central"
                      fontSize={13}
                      className="fill-[var(--color-text-muted)]/70 font-sans font-semibold tabular-nums"
                    >
                      {defaultLabels[sIdx]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div
            style={{ paddingLeft: padLeft, paddingRight: padRight }}
            className="grid grid-cols-7 text-center pt-1 pb-2 gap-0"
          >
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <div key={day} className="py-1.5 px-1">
                <ShimmerBox className="h-3.5 w-8 mx-auto rounded" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div
          id="skill-chart-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeSkillTab}`}
          className="relative pt-3 pb-1 rounded-xl bg-gradient-to-b from-canvas-subtle/85 via-canvas-subtle/35 to-transparent dark:from-canvas-subtle/60 dark:via-canvas-subtle/20 overflow-hidden"
        >
          <div
            ref={chartContainerRef}
            className="w-full relative"
            style={{ height: DASHBOARD_CHART_HEIGHT }}
          >
            <svg
              viewBox={`0 0 ${svgW} ${DASHBOARD_CHART_HEIGHT}`}
              width="100%"
              height={DASHBOARD_CHART_HEIGHT}
              className="block overflow-visible select-none"
              role="img"
              aria-label="Thời lượng luyện tập trong tuần"
            >
              <defs>
                <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop
                    offset="0%"
                    stopColor={skillAccentToken}
                    stopOpacity="0.28"
                  />
                  <stop
                    offset="65%"
                    stopColor={skillAccentToken}
                    stopOpacity="0.08"
                  />
                  <stop
                    offset="100%"
                    stopColor={skillAccentToken}
                    stopOpacity="0.00"
                  />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines (5 quarter steps) */}
              {ySteps.map((step, sIdx) => {
                const y = DASHBOARD_CHART_Y_COORDS[sIdx];
                const isBaseline = sIdx === 4;
                return (
                  <g key={sIdx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={chartEndX}
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity={isBaseline ? 0.55 : 0.7}
                      className={
                        isBaseline
                          ? "text-[var(--color-border-strong)]"
                          : "text-[var(--color-border)]"
                      }
                      strokeDasharray={isBaseline ? undefined : "2 4"}
                    />
                    <text
                      x={padLeft - 10}
                      y={y}
                      textAnchor="end"
                      dominantBaseline="central"
                      fontSize={13}
                      className="fill-[var(--color-text-muted)] font-sans font-semibold tabular-nums"
                    >
                      {step}m
                    </text>
                  </g>
                );
              })}

              {plottedPoints.length > 0 && (
                <>
                  <path
                    d={areaD}
                    fill={`url(#${gradientId})`}
                    className="transition-colors duration-300"
                  />

                  <path
                    d={pathD}
                    fill="none"
                    stroke="var(--skill-accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-colors duration-300"
                  />
                </>
              )}

              {/* Subtle Solid Hover Node */}
              {hoveredIdx !== null &&
                hoveredIdx !== activeIndex &&
                animatedPoints[hoveredIdx] &&
                !animatedPoints[hoveredIdx].isFuture && (
                  <circle
                    cx={animatedPoints[hoveredIdx].x}
                    cy={animatedPoints[hoveredIdx].y}
                    r={4.2}
                    fill="var(--skill-accent)"
                    className="pointer-events-none opacity-75"
                  />
                )}

              {/* Active Vertical Guide Line & Solid Halo Marker + Open Value Typography */}
              {selPoint && !selPoint.isFuture && tooltipLayout && (
                <g className="pointer-events-none">
                  {selPoint.y < baselineY - 8 && (
                    <line
                      x1={selPoint.x}
                      y1={selPoint.y + 6}
                      x2={selPoint.x}
                      y2={baselineY}
                      stroke="var(--skill-accent)"
                      strokeWidth="1.4"
                      strokeDasharray="2 3"
                      strokeOpacity="0.45"
                    />
                  )}
                  <circle
                    cx={selPoint.x}
                    cy={selPoint.y}
                    r={10.5}
                    fill="var(--skill-accent)"
                    fillOpacity="0.14"
                  />
                  <circle
                    cx={selPoint.x}
                    cy={selPoint.y}
                    r={5}
                    fill="var(--skill-accent)"
                  />
                  <text
                    suppressHydrationWarning
                    x={tooltipLayout.centerX}
                    y={tooltipLayout.textY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="var(--skill-accent)"
                    fontSize={13.5}
                    className="font-sans font-bold tracking-tight tabular-nums select-none"
                  >
                    {selPoint.minutes} phút
                  </text>
                </g>
              )}

              {/* Column Pointer & Keyboard Hitboxes */}
              {animatedPoints.map((p, idx) =>
                p.isFuture ? (
                  <rect
                    key={`col-hitbox-future-${idx}`}
                    aria-hidden="true"
                    x={padLeft + idx * colWidth}
                    y="0"
                    width={colWidth}
                    height={DASHBOARD_CHART_HEIGHT}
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
                    height={DASHBOARD_CHART_HEIGHT}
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
            </svg>
          </div>

          {/* 7 Day Column Buttons synced pixel-for-pixel with SVG */}
          <div
            ref={axisRef}
            style={{ paddingLeft: padLeft, paddingRight: padRight }}
            className="grid grid-cols-7 text-center pt-1 pb-2 gap-0"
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
                  onKeyDown={(e) => {
                    if (isFuture) return;
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      focusDayButton(i + 1);
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      focusDayButton(i - 1);
                    } else if (e.key === "Home") {
                      e.preventDefault();
                      focusDayButton(0);
                    } else if (e.key === "End") {
                      e.preventDefault();
                      focusDayButton(normalizedWeekData.length - 1);
                    }
                  }}
                  className={`min-h-[2.375rem] sm:min-h-[2.25rem] min-w-0 py-1.5 px-1 rounded-t-md text-center transition-all font-sans text-[0.6875rem] sm:text-xs tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                    isFuture
                      ? "text-muted-theme/55 font-normal border-b-2 border-transparent cursor-not-allowed opacity-65"
                      : isSelected
                      ? isToday
                        ? "text-[var(--color-warning-text)] font-bold border-b-2 border-[var(--color-warning)] bg-[var(--color-warning-tint)]/70 cursor-pointer"
                        : "text-brand-text font-bold border-b-2 border-brand bg-brand-tint/60 cursor-pointer"
                      : isToday
                      ? "text-[var(--color-warning-text)] font-bold border-b-2 border-transparent hover:bg-surface-hover/60 cursor-pointer"
                      : "text-sub hover:text-main font-semibold border-b-2 border-transparent hover:bg-surface-hover/60 cursor-pointer"
                  }`}
                >
                  <span className="sm:hidden leading-tight block truncate">
                    {d.day.replace(/\s*Th\s*/i, "/")}
                  </span>
                  <span className="hidden sm:block leading-tight truncate">{d.day}</span>
                  {isToday && (
                    <span className="block text-[0.625rem] font-semibold text-[var(--color-warning-text)] leading-tight mt-0.5">
                      Hôm nay
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Skill Quick Practice Footer matching /analytics SkillAnalyticsCard */}
      <div className="pt-3 border-t border-theme flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${subAction.iconBoxClass}`}
          >
            <SubActionIcon className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          </div>
          <span className="text-xs sm:text-[0.8125rem] font-bold text-main font-display leading-snug truncate">
            {subAction.title}
          </span>
        </div>

        <Link
          href={subAction.href}
          className={`group shrink-0 inline-flex items-center gap-1 py-1 rounded-md text-xs sm:text-[0.8125rem] font-bold hover:underline cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${subAction.linkClass}`}
        >
          <span>{subAction.ctaLabel}</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  );
});
