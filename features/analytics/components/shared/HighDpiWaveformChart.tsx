"use client";
import React, { useState } from "react";
import {
  CHART_BASELINE_Y,
  CHART_HEIGHT,
  CHART_PAD_LEFT,
  CHART_PAD_RIGHT,
  CHART_Y_COORDS,
  computeChartTooltipLayout,
  useChartWidth,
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
  onSelectDayIndex: (idx: number) => void;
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
}) => {
  const { ref, width: svgW } = useChartWidth();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const padLeft = CHART_PAD_LEFT;
  const padRight = CHART_PAD_RIGHT;
  const baselineY = CHART_BASELINE_Y;
  const padTop = CHART_Y_COORDS[0];

  const maxDataVal = Math.max(...values, 0);
  const totalDataVal = values.reduce((a, b) => a + b, 0);
  const defaultMax = chartType === "XP" ? 15 : 5;
  const dynamicMax = maxDataVal > defaultMax ? Math.ceil(maxDataVal / 5) * 5 : defaultMax;

  const ySteps = [
    dynamicMax,
    Math.round(dynamicMax * 0.8),
    Math.round(dynamicMax * 0.6),
    Math.round(dynamicMax * 0.4),
    Math.round(dynamicMax * 0.2),
    0,
  ];

  const colWidth =
    Math.max(1, svgW - padLeft - padRight) / Math.max(values.length, 1);
  const points = values.map((val, idx) => {
    const x = padLeft + (idx + 0.5) * colWidth;
    const clampedVal = Math.max(0, Math.min(val, dynamicMax));
    const ratio = dynamicMax > 0 ? clampedVal / dynamicMax : 0;
    const y = baselineY - ratio * (baselineY - padTop);
    return { x, y, val, date: dates[idx] || "" };
  });

  const fullCurvePoints = [
    { x: padLeft, y: points[0]?.y ?? baselineY },
    ...points,
    { x: svgW - padRight, y: points[points.length - 1]?.y ?? baselineY },
  ];

  let pathD = `M ${fullCurvePoints[0].x},${fullCurvePoints[0].y}`;
  for (let i = 0; i < fullCurvePoints.length - 1; i++) {
    const p0 = fullCurvePoints[i];
    const p1 = fullCurvePoints[i + 1];
    const midX = p0.x + (p1.x - p0.x) / 2;
    pathD += ` C ${midX},${p0.y} ${midX},${p1.y} ${p1.x},${p1.y}`;
  }

  const areaD = `${pathD} L ${svgW - padRight},${baselineY} L ${padLeft},${baselineY} Z`;

  const activeIdx =
    selectedDayIndex !== null && selectedDayIndex < points.length ? selectedDayIndex : 4;
  const activePoint = points[activeIdx] || points[0];

  const accentStyle = {
    "--chart-accent": themeColor,
    "--chart-accent-dark": darkThemeColor ?? themeColor,
  } as React.CSSProperties;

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
        gap: 11,
      })
    : null;

  const isXpChart = chartType === "XP";
  const canvasTintClass = isXpChart
    ? "bg-gradient-to-b from-emerald-50/55 via-emerald-50/15 to-transparent dark:from-emerald-950/20 dark:via-canvas-subtle/20"
    : "bg-gradient-to-b from-canvas-subtle/85 via-canvas-subtle/35 to-transparent dark:from-canvas-subtle/60 dark:via-canvas-subtle/20";

  return (
    <div className="flex-1 space-y-2.5 min-w-0" style={accentStyle}>
      {/* Header Row: Clean Unboxed Typography + Highlighted Readout */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <div className="min-w-0 space-y-0.5">
          <div className="text-sm font-bold text-main font-display flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-[var(--chart-accent)] dark:bg-[var(--chart-accent-dark)]" />
            <span className="truncate">{title}</span>
          </div>
          <div className="flex items-center gap-2.5 text-[11px] font-mono text-sub pl-4.5 tabular-nums">
            <span>
              Tổng:{" "}
              <strong className="font-extrabold text-main">
                {totalDataVal.toLocaleString()} {unit}
              </strong>
            </span>
            <span className="text-muted-theme/50">·</span>
            <span>
              Đỉnh:{" "}
              <strong className="font-extrabold text-main">
                {maxDataVal.toLocaleString()} {unit}
              </strong>
            </span>
          </div>
        </div>

        <div className="text-xs font-mono tabular-nums whitespace-nowrap flex items-center gap-1.5 shrink-0">
          <span className="text-sub font-semibold">
            {activePoint ? `${activePoint.date}:` : "Hôm nay:"}
          </span>
          <span className="font-extrabold text-[var(--chart-accent)] dark:text-[var(--chart-accent-dark)]">
            {activePoint ? `${activePoint.val} ${unit}` : `0 ${unit}`}
          </span>
        </div>
      </div>

      {/* Plotted Area Canvas with Soft Editorial Tint (0px CLS, zero vertical bars) */}
      <div className={`relative pt-2 pb-0.5 overflow-hidden ${canvasTintClass}`}>
        <div ref={ref} className="w-full relative" style={{ height: CHART_HEIGHT }}>
          <svg
            viewBox={`0 0 ${svgW} ${CHART_HEIGHT}`}
            width="100%"
            height={CHART_HEIGHT}
            className="block select-none"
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

            {/* Horizontal Grid Lines (Subtle dotted steps + crisp solid baseline) */}
            {ySteps.map((step, sIdx) => {
              const y = CHART_Y_COORDS[sIdx];
              const isBaseline = sIdx === 5;
              return (
                <g key={sIdx}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgW - padRight}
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
                    className="fill-slate-400 dark:fill-slate-500 font-mono font-semibold tabular-nums"
                  >
                    {step}
                    {unit === "phút" ? "m" : ""}
                  </text>
                </g>
              );
            })}

            {/* Rich Gradient Area Fill */}
            <path d={areaD} fill={`url(#${gradientId})`} className="transition-all duration-300" />

            {/* Subtle Dotted Vertical Drop Line Only Below Active Elevated Node */}
            {activePoint && activePoint.y < baselineY - 8 && (
              <line
                x1={activePoint.x}
                y1={activePoint.y + 5}
                x2={activePoint.x}
                y2={baselineY}
                stroke={themeColor}
                strokeWidth="1.4"
                strokeDasharray="2 3"
                strokeOpacity="0.45"
                className="pointer-events-none stroke-[var(--chart-accent)] dark:stroke-[var(--chart-accent-dark)]"
              />
            )}

            {/* Smooth 2.5px Spline Curve */}
            <path
              d={pathD}
              fill="none"
              stroke={themeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-colors duration-300 stroke-[var(--chart-accent)] dark:stroke-[var(--chart-accent-dark)]"
            />

            {/* Subtle Solid Hover Node (Only when hovering another column, zero white dots) */}
            {hoveredIdx !== null && hoveredIdx !== activeIdx && points[hoveredIdx] && (
              <circle
                cx={points[hoveredIdx].x}
                cy={points[hoveredIdx].y}
                r={3.5}
                fill={themeColor}
                className="pointer-events-none fill-[var(--chart-accent)] dark:fill-[var(--chart-accent-dark)] opacity-75"
              />
            )}

            {/* Active Node Soft Halo + Solid Marker & Open Value Typography (Zero white dots) */}
            {activePoint && tooltipLayout && (
              <g className="pointer-events-none">
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={9}
                  fill={themeColor}
                  fillOpacity={0.14}
                  className="fill-[var(--chart-accent)] dark:fill-[var(--chart-accent-dark)]"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r={4.2}
                  fill={themeColor}
                  className="fill-[var(--chart-accent)] dark:fill-[var(--chart-accent-dark)]"
                />
                <text
                  x={tooltipLayout.centerX}
                  y={tooltipLayout.textY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={themeColor}
                  fontSize={12.5}
                  className="font-mono font-black tabular-nums select-none fill-[var(--chart-accent)] dark:fill-[var(--chart-accent-dark)]"
                >
                  {activeLabel}
                </text>
              </g>
            )}

            {/* Invisible Interactive Hitboxes */}
            {points.map((_, idx) => (
              <rect
                key={`col-hitbox-${idx}`}
                x={padLeft + idx * colWidth}
                y="0"
                width={colWidth}
                height={CHART_HEIGHT}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectDayIndex(idx)}
              />
            ))}
          </svg>
        </div>

        {/* Cột ngày: giữ nguyên style gốc ở trục X */}
        <div
          style={{ paddingLeft: padLeft, paddingRight: padRight }}
          className="grid grid-cols-8 text-center gap-0"
        >
          {dates.map((dateLabel, i) => {
            const isSelected = activeIdx === i;
            const isToday = dateLabel === "Hôm nay" || i === 4;

            return (
              <button
                key={i}
                type="button"
                onClick={() => onSelectDayIndex(i)}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                aria-pressed={isSelected}
                title={isToday ? "Hôm nay" : dateLabel}
                aria-label={isToday ? "Hôm nay" : `Ngày ${dateLabel}`}
                className={`py-2 px-0 text-center transition-colors cursor-pointer text-xs font-sans tabular-nums leading-tight whitespace-nowrap border-b-2 ${
                  isSelected
                    ? isToday
                      ? "text-amber-600 dark:text-amber-400 font-extrabold border-amber-500 bg-amber-50/60 dark:bg-amber-950/30"
                      : "text-brand-text font-extrabold border-brand bg-brand-tint/60"
                    : isToday
                    ? "text-amber-600 dark:text-amber-400 font-extrabold border-transparent hover:bg-surface-hover/60"
                    : "text-sub hover:text-main font-bold border-transparent hover:bg-surface-hover/60"
                }`}
              >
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
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
