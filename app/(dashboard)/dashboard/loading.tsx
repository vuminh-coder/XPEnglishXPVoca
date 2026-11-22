"use client";

import React from "react";
import {
  ShimmerBox,
  ShimmerCircle,
} from "@/shared/components/feedback/ShimmerSkeleton";

export default function DashboardLoading() {
  const svgW = 700;
  const svgH = 220;
  const padLeft = 64;
  const padRight = 16;
  const yCoords = [40, 81, 122, 163, 204];
  const yLabels = ["60m", "45m", "30m", "15m", "0m"];

  return (
    <div className="w-full min-h-screen bg-[#fffefb] dark:bg-slate-950 flex flex-col font-sans select-none pb-24 sm:pb-12">
      {/* 0. TOP ACTION & NAVIGATION HEADER BAR SKELETON (h-[50px] sm:h-14 Sticky — Mobile/Tablet only) */}
      <div className="w-full h-[50px] sm:h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-2.5 sm:px-6 flex lg:hidden items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30 shadow-2xs">
        {/* Left: Hamburger & Navigation Pill Buttons */}
        <div className="flex items-center gap-2">
          <ShimmerBox className="lg:hidden w-8 h-8 rounded-xl shrink-0" />
          <div className="hidden sm:flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/50 gap-1">
            <ShimmerBox className="h-7 w-24 rounded-lg bg-white dark:bg-slate-700 shadow-xs" />
            <ShimmerBox className="h-7 w-20 rounded-lg" />
            <ShimmerBox className="h-7 w-22 rounded-lg hidden md:block" />
          </div>
          <ShimmerBox className="sm:hidden h-5 w-32 rounded-md" />
        </div>

        {/* Right: Quick Action Button & Mobile Check-in / Avatar Skeletons */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2">
            <ShimmerBox className="h-9 w-28 rounded-xl bg-blue-500/15 dark:bg-slate-800 border border-blue-200/60 dark:border-slate-700" />
          </div>
          <ShimmerBox className="sm:hidden w-10 h-10 rounded-full shrink-0" />
          <ShimmerCircle size="w-7 h-7 sm:w-8.5 sm:h-8.5" className="lg:hidden" />
        </div>
      </div>

      {/* MAIN CONTENT FLUID CANVAS SKELETON */}
      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-7 pb-24 sm:pb-10 space-y-5 sm:space-y-7">
        {/* 1. HERO GREETING & 4 OPEN METRIC TILES (Borderless directly on canvas, 1:1 with DashboardHeroGreeting) */}
        <div className="space-y-4 sm:space-y-5">
          {/* Upper Greeting & User Status */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <ShimmerCircle size="w-12 h-12 sm:w-13 sm:h-13" />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <ShimmerBox className="h-5.5 w-44 sm:w-60 rounded-md" />
                  <ShimmerBox className="h-3.5 w-28 rounded bg-blue-500/15 dark:bg-sky-500/20" />
                </div>
                <ShimmerBox className="h-3.5 w-36 sm:w-56 rounded-md opacity-60" />
              </div>
            </div>

            {/* Quick Shortlink Actions */}
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <ShimmerBox className="h-9 w-28 rounded-xl" />
              <ShimmerBox className="h-9 w-24 rounded-xl" />
            </div>
          </div>

          {/* 4 Unified Hero Metric Stats (1:1 with DashboardHeroGreeting - 0px CLS) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-0 lg:py-1 lg:divide-x lg:divide-slate-200/80 dark:lg:divide-slate-800">
            {[
              { bg: "bg-amber-500 dark:bg-amber-600/90", pad: "lg:pr-5" },
              { bg: "bg-sky-500 dark:bg-sky-600/90", pad: "lg:px-5" },
              { bg: "bg-emerald-500 dark:bg-emerald-600/90", pad: "lg:px-5" },
              { bg: "bg-[#0059bb] dark:bg-blue-600/90", pad: "lg:pl-5" },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`p-2.5 sm:p-3 rounded-xl bg-slate-100/70 dark:bg-slate-900/60 lg:bg-transparent lg:dark:bg-transparent lg:rounded-none lg:p-0 lg:py-0.5 flex items-center gap-2 sm:gap-3 ${item.pad}`}
              >
                <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${item.bg} shrink-0 shadow-sm flex items-center justify-center`} />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <ShimmerBox className="h-5 sm:h-7 w-16 rounded-lg" />
                  <ShimmerBox className="h-3.5 w-20 sm:w-24 rounded opacity-60" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. READING-STYLE 2-COLUMN UNBOXED STUDIO SPLIT SKELETON (Fixed 7/12 & 5/12, semantic tinted bands + hairline dividers) */}
        <div className="-mx-4 sm:-mx-6 lg:mx-0 border-t lg:border-b border-slate-200/80 dark:border-slate-800/80 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* ─── LEFT COLUMN (7/12): OPEN FLOW SECTIONS ─── */}
          <div className="lg:col-span-7 flex flex-col divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {/* 2.1. TODAY'S MISSION UNBOXED SKELETON */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-3.5 bg-gradient-to-br from-[#eaf2ff] via-[#f4f8ff] to-[#ecf3ff] dark:from-[#0c1e3e]/80 dark:via-[#0e1930]/75 dark:to-[#102247]/70">
              <div className="flex items-center justify-between">
                <ShimmerBox className="h-4 w-36 rounded bg-blue-500/20" />
                <ShimmerBox className="h-4 w-20 rounded" />
              </div>

              <div className="space-y-1.5 py-0.5">
                <ShimmerBox className="h-6 w-4/5 rounded-md" />
                <ShimmerBox className="h-4 w-1/2 rounded-md opacity-70" />
              </div>

              <div className="flex items-center gap-4">
                <ShimmerBox className="h-3.5 w-24 rounded" />
                <ShimmerBox className="h-3.5 w-24 rounded" />
                <ShimmerBox className="h-3.5 w-24 rounded" />
              </div>

              <div className="flex items-center justify-between gap-3 sm:gap-5 pt-1">
                <div className="flex-1 min-w-0 sm:max-w-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <ShimmerBox className="h-3 w-28 rounded" />
                    <ShimmerBox className="h-3 w-8 rounded bg-blue-500/20" />
                  </div>
                  <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <ShimmerBox className="h-full w-1/2 rounded-full bg-blue-500/30" />
                  </div>
                </div>

                <div className="shrink-0">
                  <ShimmerBox className="h-9 sm:h-10 w-32 sm:w-40 rounded-xl bg-[#0059bb]/30" />
                </div>
              </div>
            </div>

            {/* 2.2. PER-SKILL ANALYTICS UNBOXED SKELETON */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-3.5 bg-[#fffefb] dark:bg-slate-950/75">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShimmerBox className="h-8 w-8 rounded-lg bg-blue-500/15" />
                  <div className="space-y-1">
                    <ShimmerBox className="h-4 w-44 sm:w-56 rounded-md" />
                    <ShimmerBox className="h-3 w-28 rounded-md opacity-70" />
                  </div>
                </div>
                <ShimmerBox className="h-5 w-20 rounded-md" />
              </div>

              {/* Evenly Spaced Underline Tab Selector Dock */}
              <div className="flex items-center justify-between gap-4 sm:gap-2 border-b border-slate-200/70 dark:border-slate-800 pb-2.5 overflow-x-auto no-scrollbar">
                {[1, 2, 3, 4, 5].map((tab) => (
                  <ShimmerBox
                    key={tab}
                    className={`h-4 w-16 rounded ${tab === 1 ? "bg-[#0059bb]/25" : ""}`}
                  />
                ))}
              </div>

              {/* Unboxed Coordinate Canvas with Shimmer Sweep & /analytics-matching Tint */}
              <div className="relative pt-2 pb-0.5 bg-gradient-to-b from-[#f3f6fc]/80 via-[#f8fafe]/30 to-transparent dark:from-slate-900/45 dark:via-slate-900/15 overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent before:z-10 before:pointer-events-none">
                <div className="w-full relative">
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto overflow-visible select-none">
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
                            strokeOpacity={isBaseline ? 0.9 : 0.6}
                            className={
                              isBaseline
                                ? "text-slate-300/90 dark:text-slate-700"
                                : "text-slate-200 dark:text-slate-800"
                            }
                            strokeDasharray={isBaseline ? undefined : "2 4"}
                          />
                          <text
                            x="52"
                            y={y}
                            textAnchor="end"
                            dominantBaseline="central"
                            className="fill-slate-400/70 dark:fill-slate-500/70 font-mono text-[22px] sm:text-[17px] font-extrabold"
                          >
                            {yLabels[sIdx]}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* 7 Interactive Day Columns */}
                <div
                  style={{ paddingLeft: "9.14%", paddingRight: "2.29%" }}
                  className="grid grid-cols-7 text-center pt-0 pb-1.5 gap-0"
                >
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                    <div key={day} className="py-1.5 px-0.5">
                      <ShimmerBox className="h-3 w-8 mx-auto rounded" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Embedded Sub-Action Inline Strip */}
              <div className="pt-2 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#0059bb]/12 shrink-0" />
                  <div className="space-y-1">
                    <ShimmerBox className="h-3.5 w-44 rounded bg-blue-600/20 dark:bg-blue-400/20" />
                    <ShimmerBox className="h-3 w-32 rounded bg-blue-600/10 dark:bg-blue-400/10" />
                  </div>
                </div>
                <ShimmerBox className="h-8 w-24 rounded-xl bg-blue-50 dark:bg-slate-800 shrink-0" />
              </div>
            </div>

            {/* 2.3. AI TUTOR WORKSPACE UNBOXED SKELETON */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-3 bg-gradient-to-br from-[#f4effe] via-[#f8f5ff] to-[#f6f1ff] dark:from-violet-950/35 dark:via-purple-950/20 dark:to-slate-950/65">
              <div className="flex items-center gap-2">
                <div className="w-4.5 h-4.5 rounded bg-purple-500/40" />
                <ShimmerBox className="h-4 w-44 rounded-md" />
              </div>
              <div className="space-y-2.5">
                <div>
                  <ShimmerBox className="h-3 w-52 rounded mb-1.5" />
                  <div className="flex gap-2">
                    <ShimmerBox className="h-10 flex-1 rounded-xl border border-slate-200/80 dark:border-slate-700/60" />
                    <ShimmerBox className="h-10 w-24 rounded-xl bg-slate-200/70 dark:bg-slate-800 shrink-0" />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <ShimmerBox className="h-3 w-10 rounded" />
                  <ShimmerBox className="h-6 w-36 rounded-full bg-purple-500/15" />
                  <ShimmerBox className="h-6 w-32 rounded-full bg-purple-500/15" />
                  <ShimmerBox className="h-6 w-36 rounded-full bg-purple-500/15" />
                </div>
              </div>
            </div>

            {/* 2.4. QUICK ACTIONS INLINE (Desktop 2×2 Borderless Tonal Tiles) SKELETON */}
            <div className="hidden lg:block px-4 sm:px-6 py-5 sm:py-6 flex-1 space-y-3 bg-[#fffefb] dark:bg-slate-950/75">
              <div className="flex items-center justify-between gap-2">
                <ShimmerBox className="h-4 w-40 rounded-md" />
                <ShimmerBox className="h-4 w-24 rounded" />
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                {[1, 2, 3, 4].map((tile) => (
                  <div
                    key={tile}
                    className="p-3 sm:p-3.5 rounded-xl bg-slate-100/75 dark:bg-slate-900/75 flex items-center gap-2.5 sm:gap-3"
                  >
                    <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0" />
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <ShimmerBox className="h-3.5 w-24 rounded" />
                      <ShimmerBox className="h-2.5 w-28 rounded opacity-60" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ─── RIGHT COLUMN (5/12): VERTICAL HAIRLINE DIVIDER + HORIZONTAL HAIRLINES ─── */}
          <div className="lg:col-span-5 flex flex-col lg:border-l border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800/80 divide-y divide-slate-200/80 dark:divide-slate-800/80">
            {/* 2.5. STREAK ATTENDANCE UNBOXED SKELETON */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-3 relative overflow-hidden bg-gradient-to-br from-[#fff5e6] via-[#fffaf0] to-[#fff3df] dark:from-amber-950/30 dark:via-orange-950/15 dark:to-slate-950/65">
              <ShimmerBox className="h-3.5 w-56 mx-auto rounded" />

              <div className="flex flex-col items-center justify-center text-center">
                <ShimmerBox className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl mx-auto" />
                <ShimmerBox className="h-9 w-12 rounded-lg mt-1 mx-auto" />
                <ShimmerBox className="h-3 w-20 rounded mt-1 mx-auto opacity-60" />
              </div>

              <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center pt-1">
                {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((label, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-mono font-bold text-slate-400/70 dark:text-slate-500/70">
                      {label}
                    </span>
                    <ShimmerCircle size="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>
                ))}
              </div>

              <div className="pt-1 flex items-center gap-2">
                <ShimmerBox className="h-9.5 sm:h-10.5 rounded-xl bg-emerald-600/20 dark:bg-emerald-500/20 flex-1" />
                <ShimmerBox className="h-9.5 sm:h-10.5 w-28 rounded-xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70" />
              </div>
            </div>

            {/* 2.6. LEADERBOARD UNBOXED SKELETON */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-3.5 bg-gradient-to-b from-[#f3f6fc] via-[#f7f9fd] to-[#f1f5fb] dark:from-slate-900/75 dark:via-slate-900/55 dark:to-indigo-950/25">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShimmerBox className="w-4 h-4 rounded" />
                  <ShimmerBox className="h-4 w-28 rounded" />
                </div>
                <ShimmerBox className="h-4 w-16 rounded" />
              </div>

              <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-3.5">
                  <ShimmerBox className="h-3.5 w-8 rounded" />
                  <ShimmerBox className="h-3.5 w-10 rounded" />
                </div>
                <div className="flex items-center gap-4">
                  <ShimmerBox className="h-3.5 w-20 rounded" />
                  <ShimmerBox className="h-3.5 w-14 rounded" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/75 dark:bg-blue-950/35">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShimmerBox className="w-4 h-4 rounded" />
                    <ShimmerCircle size="w-6 h-6" />
                    <ShimmerBox className="h-3.5 w-24 rounded" />
                  </div>
                  <ShimmerBox className="h-4 w-12 rounded" />
                </div>

                <div className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                  {[
                    "bg-amber-400/20",
                    "bg-slate-200/60 dark:bg-slate-700/50",
                    "bg-amber-600/15",
                  ].map((badgeStyle, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-2.5 px-1"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className={`shrink-0 flex items-center justify-center w-5 h-5 rounded-md ${badgeStyle}`}>
                          <span className="font-mono text-[11px] font-black text-slate-400/60">{idx + 1}</span>
                        </span>
                        <ShimmerCircle size="w-6 h-6" />
                        <ShimmerBox className="h-3.5 w-28 rounded" />
                      </div>
                      <ShimmerBox className="h-4 w-12 rounded" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 2.7. DAILY QUESTS UNBOXED SKELETON */}
            <div className="px-4 sm:px-6 py-5 sm:py-6 flex-1 flex flex-col justify-between gap-3.5 bg-gradient-to-br from-[#edfcf4] via-[#f4fdf8] to-[#ebfbf2] dark:from-emerald-950/25 dark:via-teal-950/15 dark:to-slate-950/65">
              <div className="flex items-center gap-2">
                <ShimmerBox className="w-4.5 h-4.5 rounded" />
                <ShimmerBox className="h-4 w-32 rounded" />
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1 flex flex-col justify-between">
                {[1, 2, 3, 4, 5].map((quest) => (
                  <div
                    key={quest}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <ShimmerBox className="w-9 h-9 rounded-lg shrink-0" />
                      <div className="space-y-1.5 flex-1">
                        <ShimmerBox className="h-3.5 w-32 sm:w-44 rounded" />
                        <ShimmerBox className="h-1.5 w-24 rounded-full" />
                      </div>
                    </div>
                    <ShimmerBox className="h-4 w-16 rounded" />
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-200/60 dark:border-slate-800/80 space-y-2">
                <div className="flex items-center gap-2">
                  <ShimmerBox className="h-3.5 w-32 rounded" />
                  <ShimmerBox className="h-3.5 w-24 rounded" />
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((seg) => (
                    <ShimmerBox key={seg} className="h-2.5 rounded-full" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. FULL-WIDTH QUICK ACTION TILES — Mobile/Tablet only (Borderless tonal tiles directly on canvas) */}
        <div className="!mt-0 lg:hidden -mx-4 sm:-mx-6 px-4 sm:px-6 py-5 border-t border-b border-slate-200/80 dark:border-slate-800/80 bg-[#fffefb] dark:bg-slate-950/75 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <ShimmerBox className="h-4 w-36 rounded-md" />
            <ShimmerBox className="h-4 w-20 rounded" />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {[1, 2, 3, 4].map((tile) => (
              <div
                key={tile}
                className="p-2.5 sm:p-3.5 rounded-xl bg-slate-100/75 dark:bg-slate-900/75 flex items-center gap-2 sm:gap-3"
              >
                <ShimmerBox className="w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-xl shrink-0" />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <ShimmerBox className="h-3.5 w-20 sm:w-28 rounded" />
                  <ShimmerBox className="h-2.5 w-20 sm:w-24 rounded opacity-60" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
