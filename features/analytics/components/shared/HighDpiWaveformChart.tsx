"use client";
import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, Sparkles } from "lucide-react";
import {
  CHART_BASELINE_Y,
  CHART_HEIGHT,
  CHART_PAD_LEFT,
  CHART_PAD_RIGHT,
  CHART_Y_COORDS,
  buildSmoothChartPaths,
  computeChartTooltipLayout,
  useChartWidth,
  useInterpolatedYPoints,
} from "../../utils/chartGeometry";

interface HighDpiWaveformChartProps {
  title: string;
  values: number[];
  chartType: "MINUTES" | "XP";
  themeColor: string;
  darkThemeColor?: string;
  gradientId: string;
  unit: string;
  dates: string[];
  selectedDayIndex: number | null;
  onSelectDayIndex: (idx: number | null) => void;
  animationKey?: string;
}

export const HighDpiWaveformChart: React.FC<HighDpiWaveformChartProps> = ({
  title,
  values,
  chartType,
  themeColor,
  darkThemeColor,
  gradientId,
  unit,
  dates,
  selectedDayIndex,
  onSelectDayIndex,
  animationKey,
}) => {
  const { ref, width: svgW } = useChartWidth();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const padLeft = CHART_PAD_LEFT;
  const padRight = CHART_PAD_RIGHT;
  const baselineY = CHART_BASELINE_Y;
  const padTop = CHART_Y_COORDS[0];
  const chartEndX = svgW - padRight;
  const isXpChart = chartType === "XP";

  const maxDataVal = Math.max(...values, 0);
  const totalDataVal = values.reduce((a, b) => a + b, 0);
  // Divisible-by-20 scaling matches Dashboard's 5-step quarter grid ticks cleanly
  const defaultMax = isXpChart ? 40 : 60;
  const dynamicMax =
    maxDataVal > defaultMax ? Math.ceil(maxDataVal / 20) * 20 : defaultMax;

  const ySteps = [
    dynamicMax,
    Math.round(dynamicMax * 0.75),
    Math.round(dynamicMax * 0.5),
    Math.round(dynamicMax * 0.25),
    0,
  ];

  // Interpolate Y-coordinates smoothly over 320ms just like DashboardSkillChartCard
  const targetYPoints = useMemo(
    () =>
      values.map((val) => {
        const ratio = dynamicMax > 0 ? Math.min(1, Math.max(0, val) / dynamicMax) : 0;
        return baselineY - ratio * (baselineY - padTop);
      }),
    [values, dynamicMax, baselineY, padTop]
  );
  const animatedYPoints = useInterpolatedYPoints(targetYPoints, 320);

  const colWidth =
    Math.max(1, chartEndX - padLeft) / Math.max(values.length, 1);
  const points = values.map((val, idx) => {
    const x = padLeft + (idx + 0.5) * colWidth;
    const fallbackRatio =
      dynamicMax > 0 ? Math.min(1, Math.max(0, val) / dynamicMax) : 0;
    const y = animatedYPoints[idx] ?? baselineY - fallbackRatio * (baselineY - padTop);
    return { x, y, val, date: dates[idx] || "" };
  });

  const { pathD, areaD } = buildSmoothChartPaths(
    points,
    baselineY,
    padLeft,
    chartEndX
  );

  const detectedTodayIdx = dates.findIndex((d) => d === "Hôm nay");
  const todayIdx = detectedTodayIdx >= 0 ? detectedTodayIdx : 4;
  const activeIdx =
    selectedDayIndex !== null && selectedDayIndex < points.length
      ? selectedDayIndex
      : todayIdx;
  const activePoint = points[activeIdx] || points[0];

  const accentStyle = {
    "--chart-accent": themeColor,
    "--chart-accent-dark": darkThemeColor ?? themeColor,
  } as React.CSSProperties;

  const shortUnit = isXpChart ? " XP" : "m";
  const activeLabel = activePoint ? `${activePoint.val} ${unit}` : "";
  const tooltipLayout = activePoint
    ? computeChartTooltipLayout({
        x: activePoint.x,
        y: activePoint.y,
        label: activeLabel,
        padLeft,
        padRight,
        svgW,
        charWidth: 7.4,
        badgeHeight: 22,
        gap: 12,
      })
    : null;

  const HeaderIcon = isXpChart ? Sparkles : TrendingUp;
  const headerIconBoxClass = isXpChart
    ? "bg-emerald-500/12 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
    : "bg-brand-tint text-brand-text";
  const headerTotalClass = isXpChart
    ? "font-bold font-mono text-emerald-600 dark:text-emerald-400"
    : "font-bold font-mono text-brand-text";

  return (
    <div className="flex-1 space-y-3.5 min-w-0" style={accentStyle}>
      {/* Upper Header: Exact Dashboard Icon Tile + Inline Total + Animated Peak Readout */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${headerIconBoxClass}`}
          >
            <HeaderIcon className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-main font-display truncate">
              {title}
            </h4>
            <span className="text-[0.6875rem] font-medium text-sub block tabular-nums">
              Tổng:{" "}
              <span suppressHydrationWarning className={headerTotalClass}>
                {totalDataVal.toLocaleString()} {unit}
              </span>
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${animationKey || gradientId}-${activeIdx}-${maxDataVal}`}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.16 }}
            className="flex items-center gap-1.5 text-[0.6875rem] sm:text-xs font-mono shrink-0"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--chart-accent)] dark:bg-[var(--chart-accent-dark)] shrink-0" />
            <span suppressHydrationWarning className="font-semibold text-sub tabular-nums">
              {activePoint && (
                <span className="inline">
                  {activePoint.date}:{" "}
                  <span className="font-extrabold text-[var(--chart-accent)] dark:text-[var(--chart-accent-dark)]">
                    {activePoint.val.toLocaleString()}
                    {shortUnit}
                  </span>
                  <span className="hidden sm:inline mx-1.5 text-muted-theme/60">·</span>
                </span>
              )}
              Đỉnh:{" "}
              <span className="font-extrabold text-main">
                {maxDataVal.toLocaleString()}
                {shortUnit}
              </span>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Unboxed Interactive SVG Waveform Canvas Matching Dashboard */}
      <div className="relative pt-2 pb-0.5 bg-gradient-to-b from-canvas-subtle/85 via-canvas-subtle/35 to-transparent dark:from-canvas-subtle/60 dark:via-canvas-subtle/20 overflow-hidden">
        <div ref={ref} className="w-full relative" style={{ height: CHART_HEIGHT }}>
          <svg
            viewBox={`0 0 ${svgW} ${CHART_HEIGHT}`}
            width="100%"
            height={CHART_HEIGHT}
            className="block overflow-visible select-none"
            role="img"
            aria-label={title}
          >
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop
                  offset="0%"
                  stopColor={themeColor}
                  stopOpacity="0.28"
                  className="dark:[stop-color:var(--chart-accent-dark)]"
                />
                <stop
                  offset="65%"
                  stopColor={themeColor}
                  stopOpacity="0.08"
                  className="dark:[stop-color:var(--chart-accent-dark)]"
                />
                <stop
                  offset="100%"
                  stopColor={themeColor}
                  stopOpacity="0.00"
                  className="dark:[stop-color:var(--chart-accent-dark)]"
                />
              </linearGradient>
            </defs>

            {/* Grid Lines (5 Steps matching Dashboard: 100%, 75%, 50%, 25%, 0 baseline) */}
            {ySteps.map((step, sIdx) => {
              const y = CHART_Y_COORDS[sIdx];
              const isBaseline = sIdx === 4;
              return (
                <g key={sIdx}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={chartEndX}
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity={isBaseline ? 0.9 : 0.6}
                    className={
                      isBaseline
                        ? "text-slate-300/90 dark:text-slate-700"
                        : "text-slate-200 dark:text-slate-800"
                    }
                    strokeDasharray={isBaseline ? undefined : "2 4"}
                  />
                  <text
                    x={padLeft - 10}
                    y={y}
                    textAnchor="end"
                    dominantBaseline="central"
                    fontSize={11}
                    className="fill-slate-400 dark:fill-slate-500 font-mono font-bold tabular-nums"
                  >
                    {step}
                    {isXpChart ? "" : "m"}
                  </text>
                </g>
              );
            })}

            {/* Gradient Area Fill */}
            <path
              d={areaD}
              fill={`url(#${gradientId})`}
              className="transition-colors duration-300"
            />

            {/* Smooth 2.5px Bezier Spline */}
            <path
              d={pathD}
              fill="none"
              stroke={themeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="stroke-[var(--chart-accent)] dark:stroke-[var(--chart-accent-dark)] transition-colors duration-300"
            />

            {/* Subtle Solid Hover Node (Zero white dots) */}
            {hoveredIdx !== null && hoveredIdx !== activeIdx && points[hoveredIdx] && (
              <circle
                cx={points[hoveredIdx].x}
                cy={points[hoveredIdx].y}
                r={4.2}
                fill={themeColor}
                className="pointer-events-none fill-[var(--chart-accent)] dark:fill-[var(--chart-accent-dark)] opacity-75"
              />
            )}

            {/* Active Vertical Guide Line & Solid Halo Marker + Open Value Typography */}
            {activePoint && tooltipLayout && (
              <g className="pointer-events-none">
                {activePoint.y < baselineY - 8 && (
                  <line
                    x1={activePoint.x}
                    y1={activePoint.y + 6}
                    x2={activePoint.x}
                    y2={baselineY}
                    stroke={themeColor}
                    strokeWidth="1.4"
                    strokeDasharray="2 3"
                    strokeOpacity="0.45"
                    className="stroke-[var(--chart-accent)] dark:stroke-[var(--chart-accent-dark)]"
                  />
                )}
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={10.5}
                  fill={themeColor}
                  fillOpacity={0.14}
                  className="fill-[var(--chart-accent)] dark:fill-[var(--chart-accent-dark)]"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={5}
                  fill={themeColor}
                  className="fill-[var(--chart-accent)] dark:fill-[var(--chart-accent-dark)]"
                />
                <text
                  suppressHydrationWarning
                  x={tooltipLayout.centerX}
                  y={tooltipLayout.textY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={themeColor}
                  fontSize={12.5}
                  className="font-mono font-black tracking-tight tabular-nums select-none fill-[var(--chart-accent)] dark:fill-[var(--chart-accent-dark)]"
                >
                  {activeLabel}
                </text>
              </g>
            )}

            {/* Accessible Interactive Hitboxes (touch / click / hover / keyboard) */}
            {points.map((p, idx) => (
              <rect
                key={`col-hitbox-${idx}`}
                role="button"
                tabIndex={0}
                aria-label={`${p.date || "Ngày"}: ${p.val} ${unit}`}
                x={padLeft + idx * colWidth}
                y="0"
                width={colWidth}
                height={CHART_HEIGHT}
                fill="transparent"
                className="cursor-pointer focus:outline-none focus-visible:fill-blue-500/15"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() =>
                  onSelectDayIndex(selectedDayIndex === idx ? null : idx)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectDayIndex(selectedDayIndex === idx ? null : idx);
                  }
                }}
              />
            ))}
          </svg>
        </div>

        {/* 8 Interactive Column Buttons Matching Dashboard Button Pill Style */}
        <div
          style={{ paddingLeft: padLeft, paddingRight: padRight }}
          className="grid grid-cols-8 text-center pt-0 pb-1.5 gap-0"
        >
          {dates.map((dateLabel, i) => {
            const isSelected = activeIdx === i;
            const isToday = i === todayIdx;

            const activeNonTodayClass = isXpChart
              ? "text-emerald-700 dark:text-emerald-400 font-black border-b-2 border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30"
              : "text-brand-text font-black border-b-2 border-brand bg-brand-tint/60";

            return (
              <button
                key={i}
                type="button"
                onClick={() =>
                  onSelectDayIndex(selectedDayIndex === i ? null : i)
                }
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                aria-pressed={isSelected}
                title={isToday ? "Hôm nay" : dateLabel}
                aria-label={isToday ? "Hôm nay" : `Ngày ${dateLabel}`}
                className={`min-h-[2.25rem] sm:min-h-0 py-1.5 px-0.5 rounded-t-lg text-center transition-all cursor-pointer font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  isSelected
                    ? isToday
                      ? "text-amber-700 dark:text-amber-400 font-black border-b-2 border-amber-500 bg-amber-50/60 dark:bg-amber-950/30"
                      : activeNonTodayClass
                    : isToday
                    ? "text-amber-700 dark:text-amber-400 font-black border-b-2 border-transparent hover:bg-surface-hover/60"
                    : "text-sub hover:text-main font-bold border-b-2 border-transparent hover:bg-surface-hover/60"
                }`}
              >
                <span className="leading-tight block font-extrabold whitespace-nowrap">
                  {isToday ? (
                    <>
                      <span className="sm:hidden">Nay</span>
                      <span className="hidden sm:inline">Hôm nay</span>
                    </>
                  ) : (
                    <>
                      <span className="sm:hidden">{dateLabel.split("/")[0]}</span>
                      <span className="hidden sm:inline">{dateLabel}</span>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
