"use client";
import React from "react";
import { TrendingUp, Sparkles } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { getRolling30DayMilestoneDates } from "../../utils/months";
import {
  CHART_HEIGHT,
  CHART_PAD_LEFT,
  CHART_PAD_RIGHT,
  CHART_Y_COORDS,
  useChartWidth,
} from "../../utils/chartGeometry";

interface WaveformChartSkeletonProps {
  title: string;
  themeColor: string;
  unit: string;
  dates?: string[];
  chartType?: "MINUTES" | "XP";
}

const DEFAULT_DATES = getRolling30DayMilestoneDates();

export const WaveformChartSkeleton: React.FC<WaveformChartSkeletonProps> = ({
  title,
  themeColor: _themeColor,
  unit,
  dates = DEFAULT_DATES,
  chartType,
}) => {
  void _themeColor;
  const { ref, width: svgW } = useChartWidth();
  const isXpChart = chartType === "XP" || unit === "XP";
  const ySteps = isXpChart ? [40, 30, 20, 10, 0] : [60, 45, 30, 15, 0];
  const HeaderIcon = isXpChart ? Sparkles : TrendingUp;
  const headerIconBoxClass = isXpChart
    ? "bg-[var(--color-success-tint)] text-[var(--color-success-text)]"
    : "bg-brand-tint text-brand-text";

  return (
    <div className="flex-1 space-y-3.5 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${headerIconBoxClass}`}
          >
            <HeaderIcon className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div className="min-w-0 space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-main font-display truncate">
              {title}
            </h4>
            <ShimmerBox className="h-3 w-20 rounded" />
          </div>
        </div>
        <ShimmerBox className="h-3.5 w-16 rounded" />
      </div>

      <div className="relative pt-2 pb-0.5 bg-gradient-to-b from-canvas-subtle/85 via-canvas-subtle/35 to-transparent dark:from-canvas-subtle/60 dark:via-canvas-subtle/20 overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent before:z-10 before:pointer-events-none">
        <div ref={ref} className="w-full relative" style={{ height: CHART_HEIGHT }}>
          <svg
            viewBox={`0 0 ${svgW} ${CHART_HEIGHT}`}
            width="100%"
            height={CHART_HEIGHT}
            className="block overflow-visible select-none"
            aria-hidden="true"
          >
            {ySteps.map((step, sIdx) => {
              const y = CHART_Y_COORDS[sIdx];
              const isBaseline = sIdx === 4;
              return (
                <g key={sIdx}>
                  <line
                    x1={CHART_PAD_LEFT}
                    y1={y}
                    x2={svgW - CHART_PAD_RIGHT}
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
                    x={CHART_PAD_LEFT - 10}
                    y={y}
                    textAnchor="end"
                    dominantBaseline="central"
                    fontSize={13}
                    className="fill-[var(--color-text-muted)]/70 font-sans font-semibold tabular-nums"
                  >
                    {step}
                    {isXpChart ? "" : "m"}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div
          style={{
            paddingLeft: CHART_PAD_LEFT,
            paddingRight: CHART_PAD_RIGHT,
            ...(dates.length !== 7
              ? { gridTemplateColumns: `repeat(${Math.max(dates.length, 1)}, minmax(0, 1fr))` }
              : {}),
          }}
          className={`grid ${dates.length === 7 ? "grid-cols-7" : ""} text-center pt-0 pb-1.5 gap-0`}
        >
          {dates.map((d, dIdx) => (
            <div key={dIdx} className="py-1.5 px-0.5">
              <ShimmerBox className="h-3.5 w-8 mx-auto rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
