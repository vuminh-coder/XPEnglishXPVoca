"use client";

import React from "react";
import {
  ShimmerBox,
  ShimmerCircle,
} from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import {
  CHART_DEFAULT_WIDTH,
  CHART_PAD_LEFT,
  CHART_PAD_RIGHT,
  DASHBOARD_CHART_HEIGHT,
  DASHBOARD_CHART_Y_COORDS,
} from "@/features/analytics/utils/chartGeometry";

export default function DashboardLoading() {
  const svgW = CHART_DEFAULT_WIDTH;
  const svgH = DASHBOARD_CHART_HEIGHT;
  const padLeft = CHART_PAD_LEFT;
  const padRight = CHART_PAD_RIGHT;
  const yCoords = DASHBOARD_CHART_Y_COORDS;
  const yLabels = ["60m", "45m", "30m", "15m", "0m"];

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12">
      <AppTopHeaderSkeleton
        className="lg:hidden"
        tabWidths={["w-24", "w-20", "w-28"]}
        hideOnSmallIndices={[1]}
        hideOnMediumIndices={[2]}
        rightDesktopCtaWidth="w-32"
        rightMobilePillWidth="w-10 rounded-full"
        showGamificationStats={false}
      />

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-16 space-y-5 sm:space-y-6">
        {/* 1. Hero Greeting Skeleton */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <ShimmerCircle size="w-11 h-11 sm:w-12 sm:h-12" />
              <div className="space-y-1.5 min-w-0 flex-1">
                <ShimmerBox className="h-6 w-56 sm:w-72 rounded-md" />
                <ShimmerBox className="h-3.5 w-32 rounded" />
              </div>
            </div>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <ShimmerBox className="h-9 w-30 rounded-full" />
              <ShimmerBox className="h-9 w-26 rounded-full" />
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-0 pt-2 border-t border-theme lg:divide-x lg:divide-[var(--xp-border)]">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="py-1.5 px-2.5 lg:px-5 first:lg:pl-0 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5"
              >
                <ShimmerBox className="w-4 h-4 rounded shrink-0" />
                <ShimmerBox className="h-4 w-24 rounded flex-1 max-w-[7rem]" />
              </div>
            ))}
          </div>
        </div>

        {/* 2. Unboxed Workspace Split */}
        <div className="-mx-4 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col divide-y divide-[var(--xp-border)]">
            {/* Focal Today's Mission Card Skeleton */}
            <div className="p-4 sm:p-5 bg-canvas">
              <div className="rounded-2xl bg-surface border border-theme-strong p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <ShimmerBox className="h-4 w-28 rounded bg-brand/20" />
                  <ShimmerBox className="h-4 w-32 rounded" />
                </div>
                <div className="space-y-1.5">
                  <ShimmerBox className="h-6 w-4/5 rounded-md" />
                  <ShimmerBox className="h-4 w-3/5 rounded-md opacity-70" />
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 pt-1">
                  <div className="flex-1 sm:max-w-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <ShimmerBox className="h-3 w-28 rounded" />
                      <ShimmerBox className="h-3 w-8 rounded bg-brand/20" />
                    </div>
                    <div className="h-2 rounded-full bg-canvas-subtle overflow-hidden">
                      <ShimmerBox className="h-full w-1/2 rounded-full bg-brand/30" />
                    </div>
                  </div>
                  <ShimmerBox className="h-11 w-full sm:w-44 rounded-full bg-brand/30" />
                </div>
              </div>
            </div>

            {/* Skill Chart Skeleton */}
            <div className="px-4 sm:px-6 py-6 sm:py-7 space-y-4 bg-canvas">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ShimmerBox className="h-8 w-8 rounded-full bg-brand/15 shrink-0" />
                  <div className="space-y-1 min-w-0">
                    <ShimmerBox className="h-4 w-48 rounded" />
                    <ShimmerBox className="h-3 w-28 rounded opacity-70" />
                  </div>
                </div>
                <ShimmerBox className="h-4 w-28 rounded shrink-0" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 sm:grid sm:grid-cols-5 sm:gap-1 border-b border-theme pb-2.5 pt-1.5">
                {[1, 2, 3, 4, 5].map((tab) => (
                  <div key={tab} className="flex justify-center">
                    <ShimmerBox className="h-4 w-16 rounded" />
                  </div>
                ))}
              </div>

              <div className="relative pt-3 pb-1 rounded-xl bg-gradient-to-b from-canvas-subtle/85 via-canvas-subtle/35 to-transparent dark:from-canvas-subtle/60 dark:via-canvas-subtle/20 overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-[var(--color-primary-contrast)]/35 dark:before:via-[var(--color-primary-contrast)]/10 before:to-transparent before:z-10 before:pointer-events-none">
                <div className="w-full relative" style={{ height: svgH }}>
                  <svg
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    width="100%"
                    height={svgH}
                    className="block overflow-visible select-none"
                    aria-hidden="true"
                  >
                    {yCoords.map((y, sIdx) => {
                      const isBaseline = sIdx === 4;
                      return (
                        <g key={sIdx}>
                          <line
                            x1={padLeft}
                            y1={y}
                            x2={svgW - padRight}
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
                            {yLabels[sIdx]}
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

              <div className="pt-3 border-t border-theme flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-brand/15 shrink-0" />
                  <ShimmerBox className="h-3.5 w-40 rounded bg-brand/20" />
                </div>
                <ShimmerBox className="h-4 w-20 rounded" />
              </div>
            </div>

            {/* AI Tutor Skeleton */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-3 bg-canvas">
              <div className="flex items-center gap-2">
                <ShimmerBox className="w-4 h-4 rounded" />
                <ShimmerBox className="h-4 w-28 rounded" />
              </div>
              <div className="flex gap-2">
                <ShimmerBox className="h-10 flex-1 rounded-full border border-theme" />
                <ShimmerBox className="h-10 w-10 rounded-full bg-brand-tint shrink-0" />
              </div>
            </div>

            {/* Quick Actions Desktop Inline Skeleton */}
            <div className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 flex-1 space-y-3 bg-canvas">
              <div className="flex items-center justify-between gap-2">
                <ShimmerBox className="h-4 w-40 rounded" />
                <ShimmerBox className="h-4 w-24 rounded" />
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {[1, 2, 3, 4].map((tile) => (
                  <div
                    key={tile}
                    className="p-3 rounded-xl bg-canvas-subtle/75 flex items-center gap-2.5"
                  >
                    <ShimmerBox className="w-9 h-9 rounded-lg shrink-0" />
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <ShimmerBox className="h-3.5 w-24 rounded" />
                      <ShimmerBox className="h-2.5 w-28 rounded opacity-60" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col lg:border-l border-t lg:border-t-0 border-theme divide-y divide-[var(--xp-border)] bg-canvas">
            {/* Streak Studio Skeleton */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <ShimmerBox className="h-4 w-32 rounded" />
                  <ShimmerBox className="h-3 w-44 rounded opacity-60" />
                </div>
                <ShimmerBox className="h-6 w-24 rounded" />
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center pt-0.5">
                {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((label, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <span className="text-xs font-medium text-muted-theme tabular-nums">
                      {label}
                    </span>
                    <ShimmerCircle size="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>
                ))}
              </div>

              <div className="pt-0.5 flex items-center gap-2">
                <ShimmerBox className="h-10 rounded-full bg-emerald-tint flex-1" />
                <ShimmerBox className="h-10 w-10 rounded-full bg-surface border border-theme shrink-0" />
              </div>
            </div>

            {/* Leaderboard Skeleton */}
            <div className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 space-y-3.5">
              <div className="flex items-center justify-between">
                <ShimmerBox className="h-4 w-28 rounded" />
                <ShimmerBox className="h-4 w-16 rounded" />
              </div>

              <div className="min-h-[9.375rem] space-y-1.5">
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-brand-tint/70">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShimmerBox className="w-4 h-4 rounded" />
                    <ShimmerCircle size="w-6 h-6" />
                    <ShimmerBox className="h-3.5 w-24 rounded" />
                  </div>
                  <ShimmerBox className="h-4 w-12 rounded" />
                </div>

                <div className="divide-y divide-[var(--xp-border)]">
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="flex items-center justify-between py-2.5 px-1">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <ShimmerBox className="w-5 h-5 rounded-md" />
                        <ShimmerCircle size="w-6 h-6" />
                        <ShimmerBox className="h-3.5 w-28 rounded" />
                      </div>
                      <ShimmerBox className="h-4 w-12 rounded" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quests Skeleton */}
            <div className="px-4 sm:px-6 py-5 lg:py-6 flex-1 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <ShimmerBox className="h-4 w-32 rounded" />
                <ShimmerBox className="h-4 w-8 rounded" />
              </div>

              <div className="divide-y divide-[var(--xp-border)]">
                {[1, 2, 3, 4, 5].map((quest) => (
                  <div key={quest} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <ShimmerBox className="w-9 h-9 rounded-full shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <ShimmerBox className="h-3.5 w-32 sm:w-44 rounded" />
                        <ShimmerBox className="h-1.5 w-24 rounded-full" />
                      </div>
                    </div>
                    <ShimmerBox className="h-4 w-4 rounded" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Quick Actions Skeleton */}
        <div className="!mt-0 lg:hidden -mx-4 sm:-mx-6 px-4 sm:px-6 py-5 border-t border-b border-theme bg-canvas space-y-3">
          <div className="flex items-center justify-between gap-2">
            <ShimmerBox className="h-4 w-36 rounded" />
            <ShimmerBox className="h-4 w-20 rounded" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {[1, 2, 3, 4].map((tile) => (
              <div
                key={tile}
                className="p-3 rounded-xl bg-canvas-subtle/75 flex items-center gap-2.5"
              >
                <ShimmerBox className="w-9 h-9 rounded-lg shrink-0" />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <ShimmerBox className="h-3.5 w-20 rounded" />
                  <ShimmerBox className="h-2.5 w-24 rounded opacity-60" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
