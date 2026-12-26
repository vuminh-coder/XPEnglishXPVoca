"use client";

import React from "react";
import {
  BookOpen,
  Headphones,
  Mic,
  Puzzle,
  TrendingUp,
  Wand2,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  CHART_DEFAULT_WIDTH,
  CHART_PAD_LEFT,
  CHART_PAD_RIGHT,
  DASHBOARD_CHART_HEIGHT,
  DASHBOARD_CHART_Y_COORDS,
} from "@/features/analytics/utils/chartGeometry";

const CHART_TAB_HEADERS = [
  { id: "dictation", label: "Dictation", shortLabel: "Dictation", Icon: Headphones },
  { id: "shadowing", label: "Shadowing", shortLabel: "Shadowing", Icon: Mic },
  { id: "speaking", label: "Hội thoại AI", shortLabel: "Hội thoại", Icon: Wand2 },
  { id: "vocab", label: "Từ vựng", shortLabel: "Từ vựng", Icon: BookOpen },
  { id: "writing", label: "Ghép câu", shortLabel: "Ghép câu", Icon: Puzzle },
] as const;

const CHART_Y_LABELS = ["60m", "45m", "30m", "15m", "0m"] as const;

export interface DashboardSkillChartSkeletonProps {
  activeSkillTab?: string;
  svgWidth?: number;
  chartHeight?: number;
  yCoords?: readonly number[];
  containerRef?: React.RefObject<HTMLDivElement | null>;
  /** Pass false when parent DashboardSkillChartCard already renders static header/tabs/footer. */
  withFrameChrome?: boolean;
}

/**
 * Framed skeleton for DashboardSkillChartCard.
 * Keeps static card title, skill underline tabs (`border-b border-theme`),
 * 252px SVG Y-axis gridlines, and bottom hairline border visible from initial paint.
 */
export function DashboardSkillChartSkeleton({
  activeSkillTab = "dictation",
  svgWidth = CHART_DEFAULT_WIDTH,
  chartHeight = DASHBOARD_CHART_HEIGHT,
  yCoords = DASHBOARD_CHART_Y_COORDS,
  containerRef,
  withFrameChrome = true,
}: DashboardSkillChartSkeletonProps) {
  const padLeft = CHART_PAD_LEFT;
  const padRight = CHART_PAD_RIGHT;

  const waveformSkeleton = (
    <div
      id="skill-chart-panel"
      role="tabpanel"
      aria-labelledby={`tab-${activeSkillTab}`}
      aria-busy="true"
      className="relative pt-3 pb-1 rounded-xl bg-gradient-to-b from-canvas-subtle/85 via-canvas-subtle/35 to-transparent dark:from-canvas-subtle/60 dark:via-canvas-subtle/20 overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-[var(--color-primary-contrast)]/35 dark:before:via-[var(--color-primary-contrast)]/10 before:to-transparent before:z-10 before:pointer-events-none"
    >
      <div ref={containerRef} className="w-full relative" style={{ height: chartHeight }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${chartHeight}`}
          width="100%"
          height={chartHeight}
          className="block overflow-visible select-none"
          aria-hidden="true"
        >
          {yCoords.map((y, sIdx) => {
            const isBaseline = sIdx === yCoords.length - 1;
            return (
              <g key={sIdx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={Math.max(padLeft + 1, svgWidth - padRight)}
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
                  {CHART_Y_LABELS[sIdx] ?? "0m"}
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
  );

  if (!withFrameChrome) {
    return waveformSkeleton;
  }

  return (
    <div aria-busy="true" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <h3 className="text-sm sm:text-base font-bold text-main font-display leading-snug truncate">
              Thời lượng luyện tập trong tuần
            </h3>
            <div className="flex items-center gap-1.5 text-[0.6875rem] sm:text-xs font-medium text-sub">
              <span>Tổng cộng:</span>
              <ShimmerBox className="h-3.5 w-14 rounded bg-brand/20" />
            </div>
          </div>
        </div>

        <ShimmerBox className="h-4 w-28 rounded shrink-0" />
      </div>

      <div className="flex items-center justify-between sm:justify-start gap-4 sm:gap-6 overflow-x-auto no-scrollbar border-b border-theme select-none">
        {CHART_TAB_HEADERS.map((tab) => {
          const Icon = tab.Icon;
          const isActive = activeSkillTab === tab.id;
          return (
            <div
              key={tab.id}
              className={`shrink-0 pb-2.5 pt-1.5 px-0.5 sm:px-1 text-xs sm:text-[0.8125rem] flex items-center gap-1.5 whitespace-nowrap border-b-2 -mb-px ${
                isActive
                  ? "border-brand text-brand-text font-bold"
                  : "border-transparent text-sub font-semibold"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </div>
          );
        })}
      </div>

      {waveformSkeleton}

      <div className="pt-3 border-t border-theme flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-brand-tint shrink-0" />
          <ShimmerBox className="h-3.5 w-40 rounded bg-brand/20" />
        </div>
        <ShimmerBox className="h-4 w-20 rounded" />
      </div>
    </div>
  );
}
