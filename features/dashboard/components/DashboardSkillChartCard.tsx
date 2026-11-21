"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Headphones,
  Mic,
  BookOpen,
  Wand2,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  SKILL_CONFIGS,
  SkillType,
  getLocalDateString,
} from "@/stores/skillChartStore";
import { computeChartTooltipLayout } from "@/features/analytics/utils/chartGeometry";

const SKILL_DARK_COLORS: Record<SkillType, string> = {
  dictation: "#38bdf8",
  shadowing: "#22d3ee",
  speaking: "#a78bfa",
  vocab: "#34d399",
  writing: "#fbbf24",
};

const SpeakingIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M14 15a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v2" />
    <circle cx="9" cy="7" r="3" />
    <path d="M17 9a3 3 0 0 1 0 6" />
    <path d="M20 7a6 6 0 0 1 0 10" />
  </svg>
);

const SKILL_TAB_CONFIGS = [
  { id: "dictation", label: "Dictation", shortLabel: "Dictation", Icon: Headphones },
  { id: "shadowing", label: "Shadowing", shortLabel: "Shadowing", Icon: Mic },
  { id: "speaking", label: "Hội thoại AI", shortLabel: "Hội thoại", Icon: SpeakingIcon },
  { id: "vocab", label: "Từ vựng", shortLabel: "Từ vựng", Icon: BookOpen },
  { id: "writing", label: "Viết (AI)", shortLabel: "Viết AI", Icon: Wand2 },
] as const;

export type SkillTabId = (typeof SKILL_TAB_CONFIGS)[number]["id"];

const SKILL_SUB_ACTIONS: Record<
  string,
  {
    title: string;
    mobileTitle: string;
    subtitle: string;
    mobileSubtitle: string;
    ctaLabel: string;
    href: string;
    Icon: React.ComponentType<{ className?: string }>;
    containerClass: string;
    iconBoxClass: string;
    buttonClass: string;
  }
> = {
  dictation: {
    title: "Nâng cao phản xạ Nghe Chép Chính Tả!",
    mobileTitle: "Nghe Chính Tả",
    subtitle: "Luyện nghe bắt âm chuẩn xác qua các bài hội thoại thực tế.",
    mobileSubtitle: "Bắt âm qua hội thoại",
    ctaLabel: "Nghe ngay",
    href: "/study/dictation",
    Icon: Headphones,
    containerClass:
      "bg-blue-50/75 dark:bg-blue-950/35",
    iconBoxClass: "bg-[#0059bb] text-white",
    buttonClass:
      "bg-blue-100/90 dark:bg-blue-950/70 text-[#0059bb] dark:text-sky-300 border border-blue-200/90 dark:border-blue-800/80 hover:bg-[#0059bb] hover:text-white dark:hover:bg-[#0059bb] dark:hover:text-white",
  },
  shadowing: {
    title: "Chuẩn hóa ngữ điệu bản xứ cùng Shadowing!",
    mobileTitle: "Nói Shadowing",
    subtitle: "Nhại giọng theo từng nhịp câu và nhận phân tích phát âm chi tiết.",
    mobileSubtitle: "Ngữ điệu bản xứ",
    ctaLabel: "Tập nói ngay",
    href: "/study/shadowing",
    Icon: Mic,
    containerClass:
      "bg-cyan-50/75 dark:bg-cyan-950/35",
    iconBoxClass: "bg-cyan-600 text-white",
    buttonClass:
      "bg-cyan-100/90 dark:bg-cyan-950/70 text-cyan-800 dark:text-cyan-300 border border-cyan-200/90 dark:border-cyan-800/80 hover:bg-cyan-600 hover:text-white",
  },
  speaking: {
    title: "Luyện Phản Xạ Nói & Hội Thoại Cùng AI!",
    mobileTitle: "Hội thoại AI",
    subtitle: "Trò chuyện tự do mọi chủ đề hoặc nhập vai, sửa ngữ pháp & gợi ý từ vựng tức thì.",
    mobileSubtitle: "Trò chuyện tự do & nhập vai",
    ctaLabel: "Vào Hội thoại AI",
    href: "/ai/conversation",
    Icon: SpeakingIcon,
    containerClass:
      "bg-purple-50/75 dark:bg-purple-950/35",
    iconBoxClass: "bg-purple-600 text-white",
    buttonClass:
      "bg-purple-100/90 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 border border-purple-200/90 dark:border-purple-800/80 hover:bg-purple-600 hover:text-white",
  },
  vocab: {
    title: "Mở rộng vốn từ vựng học thuật!",
    mobileTitle: "Học Từ Cốt Lõi",
    subtitle: "Học 10 từ mới mỗi ngày để hoàn thành mục tiêu 3,000 từ cốt lõi.",
    mobileSubtitle: "10 từ mỗi ngày",
    ctaLabel: "Học ngay",
    href: "/vocabulary",
    Icon: BookOpen,
    containerClass:
      "bg-emerald-50/75 dark:bg-emerald-950/35",
    iconBoxClass: "bg-emerald-600 text-white",
    buttonClass:
      "bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600/90 dark:hover:bg-emerald-600 border-b-[3px] border-emerald-800 active:translate-y-[1px] active:border-b-[2px] text-white font-extrabold",
  },
  writing: {
    title: "Luyện Viết & Ghép Câu Chuẩn Ngữ Pháp!",
    mobileTitle: "Viết & Ghép Câu",
    subtitle: "Thực hành sắp xếp cấu trúc câu theo chủ đề từ vựng thực chiến.",
    mobileSubtitle: "Ghép câu theo chủ đề",
    ctaLabel: "Ghép câu ngay",
    href: "/study/sentence-builder",
    Icon: Wand2,
    containerClass:
      "bg-amber-50/75 dark:bg-amber-950/35",
    iconBoxClass: "bg-amber-500 text-white",
    buttonClass:
      "bg-amber-100/90 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-200/90 dark:border-amber-800/80 hover:bg-amber-500 hover:text-white",
  },
};

/**
 * Custom hook to smoothly interpolate 7 Y-coordinates for continuous Bezier path morphing
 */
function useInterpolatedYPoints(targetYPoints: number[], duration = 320) {
  const [currentYPoints, setCurrentYPoints] = useState<number[]>(targetYPoints);
  const currentYRef = useRef<number[]>(targetYPoints);
  const startYRef = useRef<number[]>(targetYPoints);
  const startTimeRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    startYRef.current =
      currentYRef.current.length === targetYPoints.length
        ? [...currentYRef.current]
        : [...targetYPoints];
    startTimeRef.current = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(1, elapsed / duration);
      const ease = 1 - Math.pow(1 - progress, 3);

      const nextY = startYRef.current.map((startVal, idx) => {
        const targetVal = targetYPoints[idx] ?? startVal;
        return startVal + (targetVal - startVal) * ease;
      });

      currentYRef.current = nextY;
      setCurrentYPoints(nextY);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [targetYPoints, duration]);

  return currentYPoints;
}

interface DashboardSkillChartCardProps {
  activeSkillTab: SkillTabId | SkillType;
  setActiveSkillTab: (tab: any) => void;
  selectedDayIndex: number | null;
  setSelectedDayIndex: React.Dispatch<React.SetStateAction<number | null>>;
  isLoadingChart: boolean;
  skillWeeklyChartData: { day: string; minutes: number }[];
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
  const currentSkillConfig = propSkillConfig || SKILL_CONFIGS[activeSkillTab as SkillType] || {
    color: "#0059bb",
    gradientId: "blueGrad",
    label: "Kỹ năng",
  };
  const totalSkillMinutes =
    propTotalMinutes ??
    skillTotalMinutes ??
    skillWeeklyChartData.reduce((acc, curr) => acc + curr.minutes, 0);
  const rawMax = Math.max(...skillWeeklyChartData.map((d) => d.minutes), 0);
  const maxSkillMinutes =
    propMaxMinutes ?? Math.max(60, Math.ceil(rawMax / 15) * 15);
  const bestDayMinutes = propBestDay ?? rawMax;

  // Compute raw target Y coordinates with stable reference
  const targetYPoints = useMemo(
    () =>
      propTargetYPoints ||
      skillWeeklyChartData.map((d) => {
        const ratio = Math.min(1, Math.max(0, d.minutes) / maxSkillMinutes);
        return 200 - ratio * 176;
      }),
    [propTargetYPoints, skillWeeklyChartData, maxSkillMinutes]
  );

  const animatedYPoints = useInterpolatedYPoints(targetYPoints, 320);

  const todayIso = getLocalDateString(new Date());
  const detectedTodayIdx = skillWeeklyChartData.findIndex(
    (d: any) => d.isoDate === todayIso
  );
  const todayIdx = detectedTodayIdx >= 0 ? detectedTodayIdx : 4;
  const subAction = SKILL_SUB_ACTIONS[activeSkillTab] || SKILL_SUB_ACTIONS.vocab;
  const SubActionIcon = subAction.Icon;
  const darkSkillColor =
    SKILL_DARK_COLORS[activeSkillTab as SkillType] ?? currentSkillConfig.color;

  return (
    <div
      suppressHydrationWarning
      style={
        {
          "--skill-accent": currentSkillConfig.color,
          "--skill-accent-dark": darkSkillColor,
        } as React.CSSProperties
      }
      className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-slate-200/50 dark:shadow-black/40 space-y-4"
    >
      {/* Upper Header: Title & Borderless Inline Stats */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#0059bb] dark:text-sky-400 border border-blue-200/60 dark:border-blue-800/40 flex items-center justify-center shadow-2xs shrink-0">
            <TrendingUp className="w-4 h-4 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-display truncate">
              Thời Lượng Luyện Kỹ Năng<span className="hidden sm:inline"> Tuần Này</span>
            </h3>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
              Tổng 7 ngày:{" "}
              <span
                suppressHydrationWarning
                className="font-bold text-[#0059bb] dark:text-sky-400 font-mono"
              >
                {totalSkillMinutes} phút
              </span>
            </span>
          </div>
        </div>

        {/* Dynamic Inline Metric Readout with AnimatePresence */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSkillTab}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: 0.16 }}
            className="flex items-center gap-2 text-[11px] sm:text-xs font-mono shrink-0"
          >
            <span
              suppressHydrationWarning
              className="hidden sm:inline-flex items-center gap-1.5 font-bold text-[var(--skill-accent)] dark:text-[var(--skill-accent-dark)]"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              {currentSkillConfig.label}: {totalSkillMinutes}m
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">·</span>
            <span
              suppressHydrationWarning
              className="font-semibold text-slate-500 dark:text-slate-400 tabular-nums"
            >
              Đỉnh:{" "}
              <span className="font-extrabold text-slate-900 dark:text-white">
                {bestDayMinutes}m
              </span>
            </span>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 5-Skill Segmented Tab Switcher — 5-Column Grid so all 5 tabs fit 100% on both Mobile and Desktop */}
      <div
        role="tablist"
        aria-label="Chọn kỹ năng luyện tập"
        className="p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 grid grid-cols-5 gap-0.5 sm:gap-1 select-none"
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
              className={`relative py-1.5 px-0.5 sm:px-2.5 rounded-lg text-[10px] sm:text-xs tracking-tighter sm:tracking-normal font-bold transition-all duration-200 cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 z-10 select-none leading-tight min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                isActive
                  ? "text-[#0059bb] dark:text-white shadow-2xs font-extrabold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeSkillTabIndicator"
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 35,
                  }}
                  className="absolute inset-0 bg-white dark:bg-slate-900 rounded-lg -z-10 shadow-xs border border-slate-200/60 dark:border-slate-700/60"
                />
              )}
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="sm:hidden whitespace-nowrap">{tab.shortLabel}</span>
              <span className="hidden sm:inline whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Interactive SVG Chart Waveform Canvas / 1:1 Shimmer Skeleton */}
      {isLoadingChart ? (
        <div
          id="skill-chart-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeSkillTab}`}
          className="relative pt-1.5 pb-0 bg-slate-50/70 dark:bg-slate-950/70 rounded-xl overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent before:z-10 before:pointer-events-none"
        >
          <div className="w-full relative">
            <svg
              viewBox="0 0 700 210"
              className="w-full h-auto overflow-visible select-none"
            >
              {[24, 68, 112, 156, 200].map((y, sIdx) => {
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
                      className={
                        isBaseline
                          ? "text-slate-200/90 dark:text-slate-800"
                          : "text-slate-200/60 dark:text-slate-800"
                      }
                      strokeDasharray={isBaseline ? undefined : "3 3"}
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

          {/* 7 Interactive Day Column Buttons Skeleton */}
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
          className="relative pt-1.5 pb-0 bg-slate-50/70 dark:bg-slate-950/70 rounded-xl overflow-hidden"
        >
          <div className="w-full relative">
            <svg
              viewBox="0 0 700 210"
              className="w-full h-auto overflow-visible select-none"
            >
              <defs>
                <linearGradient
                  id={currentSkillConfig.gradientId}
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop
                    offset="0%"
                    stopColor={currentSkillConfig.color}
                    stopOpacity="0.25"
                    className="dark:[stop-color:var(--skill-accent-dark)]"
                  />
                  <stop
                    offset="60%"
                    stopColor={currentSkillConfig.color}
                    stopOpacity="0.08"
                    className="dark:[stop-color:var(--skill-accent-dark)]"
                  />
                  <stop
                    offset="100%"
                    stopColor={currentSkillConfig.color}
                    stopOpacity="0.00"
                    className="dark:[stop-color:var(--skill-accent-dark)]"
                  />
                </linearGradient>
              </defs>

              {/* Grid Lines (5 Steps) */}
              {[
                { y: 24, label: `${maxSkillMinutes}m` },
                { y: 68, label: `${Math.round(maxSkillMinutes * 0.75)}m` },
                { y: 112, label: `${Math.round(maxSkillMinutes * 0.5)}m` },
                { y: 156, label: `${Math.round(maxSkillMinutes * 0.25)}m` },
                { y: 200, label: "0m", isBaseline: true },
              ].map((step, sIdx) => (
                <g key={sIdx}>
                  <line
                    x1="64"
                    y1={step.y}
                    x2="684"
                    y2={step.y}
                    stroke="currentColor"
                    className={
                      step.isBaseline
                        ? "text-slate-200/90 dark:text-slate-800"
                        : "text-slate-200/60 dark:text-slate-800"
                    }
                    strokeDasharray={step.isBaseline ? undefined : "3 3"}
                  />
                  <text
                    x="52"
                    y={step.y}
                    textAnchor="end"
                    dominantBaseline="central"
                    className="fill-slate-500 dark:fill-slate-400 font-mono text-[22px] sm:text-[17px] font-extrabold"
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
                const animatedPoints = skillWeeklyChartData.map((d, i) => {
                  const x = padLeft + (i + 0.5) * colWidth;
                  const y =
                    animatedYPoints[i] ??
                    200 - (Math.min(1, Math.max(0, d.minutes) / maxSkillMinutes) * 176);
                  return { x, y, day: d.day, minutes: d.minutes };
                });

                const fullCurvePoints = [
                  { x: padLeft, y: animatedPoints[0].y },
                  ...animatedPoints,
                  { x: chartEndX, y: animatedPoints[6].y },
                ];

                let pathD = `M ${padLeft},${animatedPoints[0].y}`;
                for (let i = 0; i < fullCurvePoints.length - 1; i++) {
                  const p0 = fullCurvePoints[i];
                  const p1 = fullCurvePoints[i + 1];
                  const cp1x = p0.x + (p1.x - p0.x) / 2;
                  const cp1y = p0.y;
                  const cp2x = p0.x + (p1.x - p0.x) / 2;
                  const cp2y = p1.y;
                  pathD += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p1.x},${p1.y}`;
                }

                const areaD = `${pathD} L ${chartEndX},200 L ${padLeft},200 Z`;
                const activeIndex =
                  selectedDayIndex !== null ? selectedDayIndex : todayIdx;
                const selPoint = animatedPoints[activeIndex];
                const tooltipLayout = selPoint
                  ? computeChartTooltipLayout({
                      x: selPoint.x,
                      y: selPoint.y,
                      label: `${selPoint.minutes} phút`,
                      padLeft,
                      padRight,
                      svgW: 700,
                      padTop: 24,
                      charWidth: 9.6,
                      badgeHeight: 26,
                      gap: 12,
                    })
                  : null;

                return (
                  <g>
                    {/* Gradient Area Fill */}
                    <path
                      d={areaD}
                      fill={`url(#${currentSkillConfig.gradientId})`}
                      className="transition-colors duration-300"
                    />

                    {/* Smooth Bezier Line (1.8px) */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={currentSkillConfig.color}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="stroke-[var(--skill-accent)] dark:stroke-[var(--skill-accent-dark)] transition-colors duration-300"
                    />

                    {/* Active Vertical Guide Line & Floating Value Label */}
                    {selPoint && tooltipLayout && (
                      <g className="pointer-events-none">
                        <line
                          x1={selPoint.x}
                          y1={selPoint.y}
                          x2={selPoint.x}
                          y2={200}
                          stroke={currentSkillConfig.color}
                          strokeWidth="1.2"
                          strokeDasharray="3 3"
                          strokeOpacity="0.45"
                          className="stroke-[var(--skill-accent)] dark:stroke-[var(--skill-accent-dark)]"
                        />
                        <circle
                          cx={selPoint.x}
                          cy={selPoint.y}
                          r="4.5"
                          strokeWidth="2.5"
                          className="fill-white dark:fill-slate-900 stroke-[var(--skill-accent)] dark:stroke-[var(--skill-accent-dark)]"
                        />
                        <text
                          aria-hidden="true"
                          x={tooltipLayout.centerX}
                          y={tooltipLayout.textY}
                          textAnchor="middle"
                          dominantBaseline="central"
                          strokeWidth="6.5"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          className="font-mono text-[17px] sm:text-[16px] font-black tracking-tight select-none fill-none stroke-[#fafbfd] dark:stroke-[#060b1d]"
                        >
                          {selPoint.minutes} phút
                        </text>
                        <text
                          suppressHydrationWarning
                          x={tooltipLayout.centerX}
                          y={tooltipLayout.textY}
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="fill-[var(--skill-accent)] dark:fill-[var(--skill-accent-dark)] font-mono text-[17px] sm:text-[16px] font-black tracking-tight select-none drop-shadow-[0_2px_4px_rgba(15,23,42,0.16)] dark:drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]"
                        >
                          {selPoint.minutes} phút
                        </text>
                      </g>
                    )}

                    {/* Column Hitboxes for touch / click / keyboard */}
                    {animatedPoints.map((p, idx) => (
                      <rect
                        key={`col-hitbox-${idx}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${p.day}: ${p.minutes} phút luyện tập`}
                        x={padLeft + idx * colWidth}
                        y="0"
                        width={colWidth}
                        height="210"
                        fill="transparent"
                        className="cursor-pointer focus:outline-none focus-visible:fill-blue-500/15"
                        onClick={() =>
                          setSelectedDayIndex(selectedDayIndex === idx ? null : idx)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedDayIndex(selectedDayIndex === idx ? null : idx);
                          }
                        }}
                      />
                    ))}
                  </g>
                );
              })()}
            </svg>
          </div>

          {/* 7 Interactive Day Column Buttons */}
          <div
            style={{ paddingLeft: "9.14%", paddingRight: "2.29%" }}
            className="grid grid-cols-7 text-center pt-0 pb-1.5 gap-0"
          >
            {skillWeeklyChartData.map((d, i) => {
              const isSelected =
                (selectedDayIndex !== null ? selectedDayIndex : todayIdx) === i;
              const isToday = i === todayIdx;

              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedDayIndex(selectedDayIndex === i ? null : i)
                  }
                  className={`py-1.5 px-0.5 rounded-t-lg text-center transition-all cursor-pointer font-mono text-[11px] sm:text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                    isSelected
                      ? isToday
                        ? "text-amber-700 dark:text-amber-400 font-black border-b-2 border-amber-500 bg-amber-50/60 dark:bg-amber-950/30"
                        : "text-[#0059bb] dark:text-sky-400 font-black border-b-2 border-[#0059bb] dark:border-sky-400 bg-blue-50/60 dark:bg-blue-950/30"
                      : isToday
                      ? "text-amber-700 dark:text-amber-400 font-black border-b-2 border-transparent hover:bg-slate-100/50 dark:hover:bg-slate-800/40"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-bold border-b-2 border-transparent"
                  }`}
                >
                  <span className="leading-tight block font-extrabold">{d.day}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Context-Aware Sub-Action Card Embedded (Rule 18 Secondary/Tonal CTA) */}
      <div
        className={`p-2.5 sm:p-3 rounded-xl flex items-center justify-between gap-2 sm:gap-3 transition-colors duration-200 ${subAction.containerClass}`}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shadow-2xs shrink-0 transition-colors ${subAction.iconBoxClass}`}
          >
            <SubActionIcon className="w-4 h-4 stroke-[2]" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white font-display leading-snug truncate">
              <span className="sm:hidden">{subAction.mobileTitle}</span>
              <span className="hidden sm:inline">{subAction.title}</span>
            </h4>
            <p className="text-[11px] sm:text-xs font-medium text-slate-600 dark:text-slate-400 leading-tight truncate mt-0.5">
              <span className="sm:hidden">{subAction.mobileSubtitle}</span>
              <span className="hidden sm:inline">{subAction.subtitle}</span>
            </p>
          </div>
        </div>

        <Link
          href={subAction.href}
          className={`shrink-0 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all shadow-2xs whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${subAction.buttonClass}`}
        >
          <span>{subAction.ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
        </Link>
      </div>
    </div>
  );
});
