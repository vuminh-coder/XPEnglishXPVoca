"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Headphones,
  Mic,
  BookOpen,
  Wand2,
  Puzzle,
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

const SKILL_TAB_CONFIGS = [
  { id: "dictation", label: "Dictation", shortLabel: "Dictation", Icon: Headphones },
  { id: "shadowing", label: "Shadowing", shortLabel: "Shadowing", Icon: Mic },
  { id: "speaking", label: "Hội thoại AI", shortLabel: "Hội thoại", Icon: Wand2, isAiSplit: true },
  { id: "vocab", label: "Luyện từ vựng", shortLabel: "Từ vựng", Icon: BookOpen },
  { id: "writing", label: "Ghép câu", shortLabel: "Ghép câu", Icon: Puzzle },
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
    containerClass: "",
    iconBoxClass: "bg-[#0059bb]/12 dark:bg-sky-500/15 text-[#0059bb] dark:text-sky-400",
    buttonClass:
      "bg-blue-50 dark:bg-blue-950/70 text-[#0059bb] dark:text-sky-300 border border-blue-200/80 dark:border-blue-800/70 hover:bg-[#0059bb] hover:text-white",
  },
  shadowing: {
    title: "Chuẩn hóa ngữ điệu bản xứ cùng Shadowing!",
    mobileTitle: "Nói Shadowing",
    subtitle: "Nhại giọng theo từng nhịp câu và nhận phân tích phát âm chi tiết.",
    mobileSubtitle: "Ngữ điệu bản xứ",
    ctaLabel: "Tập nói ngay",
    href: "/study/shadowing",
    Icon: Mic,
    containerClass: "",
    iconBoxClass: "bg-cyan-500/12 dark:bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
    buttonClass:
      "bg-cyan-50 dark:bg-cyan-950/70 text-cyan-700 dark:text-cyan-300 border border-cyan-200/80 dark:border-cyan-800/70 hover:bg-cyan-600 hover:text-white",
  },
  speaking: {
    title: "Luyện Phản Xạ Nói & Hội Thoại Cùng AI!",
    mobileTitle: "Hội thoại AI",
    subtitle: "Trò chuyện tự do mọi chủ đề hoặc nhập vai, sửa ngữ pháp & gợi ý từ vựng tức thì.",
    mobileSubtitle: "Trò chuyện tự do & nhập vai",
    ctaLabel: "Vào Hội thoại AI",
    href: "/ai/conversation",
    Icon: Wand2,
    containerClass: "",
    iconBoxClass: "bg-purple-500/12 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400",
    buttonClass:
      "bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/70 hover:bg-purple-600 hover:text-white",
  },
  vocab: {
    title: "Luyện từ vựng phản xạ đa chế độ!",
    mobileTitle: "Luyện Từ Vựng",
    subtitle: "Ghi nhớ từ cốt lõi với Quiz, Flashcard 3D, Luyện viết & Phát âm.",
    mobileSubtitle: "Quiz, Flashcard & Phản xạ",
    ctaLabel: "Luyện ngay",
    href: "/study/practice",
    Icon: BookOpen,
    containerClass: "",
    iconBoxClass: "bg-emerald-500/12 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    buttonClass:
      "bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70 hover:bg-emerald-600 hover:text-white",
  },
  writing: {
    title: "Luyện Ghép Câu Chuẩn Cấu Trúc Ngữ Pháp!",
    mobileTitle: "Ghép Câu",
    subtitle: "Thực hành sắp xếp trật tự từ thành câu hoàn chỉnh theo chủ đề thực chiến.",
    mobileSubtitle: "Sắp xếp câu theo chủ đề",
    ctaLabel: "Ghép câu ngay",
    href: "/study/sentence-builder",
    Icon: Puzzle,
    containerClass: "",
    iconBoxClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    buttonClass:
      "bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/70 hover:bg-amber-500 hover:text-white",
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
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Compute raw target Y coordinates with stable reference (yTop=40, yBaseline=204)
  const targetYPoints = useMemo(
    () =>
      propTargetYPoints ||
      skillWeeklyChartData.map((d) => {
        const ratio = Math.min(1, Math.max(0, d.minutes) / maxSkillMinutes);
        return 204 - ratio * 164;
      }),
    [propTargetYPoints, skillWeeklyChartData, maxSkillMinutes]
  );

  const animatedYPoints = useInterpolatedYPoints(targetYPoints, 320);

  const todayIso = getLocalDateString(new Date());
  const detectedTodayIdx = skillWeeklyChartData.findIndex(
    (d: any) => d.isoDate === todayIso
  );
  const todayIdx = detectedTodayIdx >= 0 ? detectedTodayIdx : 4;
  const activeTabMeta = SKILL_TAB_CONFIGS.find((t) => t.id === activeSkillTab);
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
      className="space-y-3.5"
    >
      {/* Upper Header: Title & Borderless Inline Stats */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-[#0059bb] dark:text-sky-400 flex items-center justify-center shrink-0">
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
              {activeTabMeta?.label || currentSkillConfig.label}: {totalSkillMinutes}m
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

      {/* 5-Skill Sidebar-Synced Underline Tabs (Evenly Distributed on Desktop, Scrollable on Mobile) */}
      <div
        role="tablist"
        aria-label="Chọn kỹ năng luyện tập"
        className="flex items-center justify-between gap-4 sm:gap-2 border-b border-slate-200/70 dark:border-slate-800 overflow-x-auto no-scrollbar select-none"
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
              className={`relative pb-2.5 pt-1 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap border-b-2 -mb-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                isActive
                  ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
                  : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              {"isAiSplit" in tab && tab.isAiSplit ? (
                <>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline">
                    Hội thoại{" "}
                    <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent font-black">
                      AI
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Unboxed Interactive SVG Chart Waveform Canvas */}
      {isLoadingChart ? (
        <div
          id="skill-chart-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeSkillTab}`}
          className="relative pt-2 pb-0.5 bg-gradient-to-b from-[#f3f6fc]/80 via-[#f8fafe]/30 to-transparent dark:from-slate-900/45 dark:via-slate-900/15 overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent before:z-10 before:pointer-events-none"
        >
          <div className="w-full relative">
            <svg
              viewBox="0 0 700 220"
              className="w-full h-auto overflow-visible select-none"
            >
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
                      className="fill-slate-400/70 dark:fill-slate-500/70 font-mono text-[22px] sm:text-[17px] font-bold tabular-nums"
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
          className="relative pt-2 pb-0.5 bg-gradient-to-b from-[#f3f6fc]/80 via-[#f8fafe]/30 to-transparent dark:from-slate-900/45 dark:via-slate-900/15 overflow-hidden"
        >
          <div className="w-full relative">
            <svg
              viewBox="0 0 700 220"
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
                    stopOpacity="0.28"
                    className="dark:[stop-color:var(--skill-accent-dark)]"
                  />
                  <stop
                    offset="65%"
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

              {/* Grid Lines (5 Steps, delicate dotted grid & solid baseline) */}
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
                    strokeOpacity={step.isBaseline ? 0.9 : 0.6}
                    className={
                      step.isBaseline
                        ? "text-slate-300/90 dark:text-slate-700"
                        : "text-slate-200 dark:text-slate-800"
                    }
                    strokeDasharray={step.isBaseline ? undefined : "2 4"}
                  />
                  <text
                    x="52"
                    y={step.y}
                    textAnchor="end"
                    dominantBaseline="central"
                    className="fill-slate-400 dark:fill-slate-500 font-mono text-[22px] sm:text-[17px] font-bold tabular-nums"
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
                    204 - (Math.min(1, Math.max(0, d.minutes) / maxSkillMinutes) * 164);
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

                const areaD = `${pathD} L ${chartEndX},204 L ${padLeft},204 Z`;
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
                      charWidth: 9.6,
                      badgeHeight: 24,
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

                    {/* Smooth 2.5px Bezier Spline */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={currentSkillConfig.color}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="stroke-[var(--skill-accent)] dark:stroke-[var(--skill-accent-dark)] transition-colors duration-300"
                    />

                    {/* Subtle Solid Hover Node (Zero white dots) */}
                    {hoveredIdx !== null && hoveredIdx !== activeIndex && animatedPoints[hoveredIdx] && (
                      <circle
                        cx={animatedPoints[hoveredIdx].x}
                        cy={animatedPoints[hoveredIdx].y}
                        r="4.2"
                        className="pointer-events-none fill-[var(--skill-accent)] dark:fill-[var(--skill-accent-dark)] opacity-75"
                      />
                    )}

                    {/* Active Vertical Guide Line & Solid Halo Marker + Open Value Above Peak */}
                    {selPoint && tooltipLayout && (
                      <g className="pointer-events-none">
                        {selPoint.y < 196 && (
                          <line
                            x1={selPoint.x}
                            y1={selPoint.y + 6}
                            x2={selPoint.x}
                            y2={204}
                            stroke={currentSkillConfig.color}
                            strokeWidth="1.4"
                            strokeDasharray="2 3"
                            strokeOpacity="0.45"
                            className="stroke-[var(--skill-accent)] dark:stroke-[var(--skill-accent-dark)]"
                          />
                        )}
                        <circle
                          cx={selPoint.x}
                          cy={selPoint.y}
                          r="10.5"
                          fillOpacity="0.14"
                          className="fill-[var(--skill-accent)] dark:fill-[var(--skill-accent-dark)]"
                        />
                        <circle
                          cx={selPoint.x}
                          cy={selPoint.y}
                          r="5"
                          className="fill-[var(--skill-accent)] dark:fill-[var(--skill-accent-dark)]"
                        />
                        <text
                          suppressHydrationWarning
                          x={tooltipLayout.centerX}
                          y={tooltipLayout.textY}
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="fill-[var(--skill-accent)] dark:fill-[var(--skill-accent-dark)] font-mono text-[17px] sm:text-[16px] font-black tracking-tight select-none"
                        >
                          {selPoint.minutes} phút
                        </text>
                      </g>
                    )}

                    {/* Column Hitboxes for touch / click / hover / keyboard */}
                    {animatedPoints.map((p, idx) => (
                      <rect
                        key={`col-hitbox-${idx}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${p.day}: ${p.minutes} phút luyện tập`}
                        x={padLeft + idx * colWidth}
                        y="0"
                        width={colWidth}
                        height="220"
                        fill="transparent"
                        className="cursor-pointer focus:outline-none focus-visible:fill-blue-500/15"
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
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
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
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

      {/* Context-Aware Recommendation Inline Strip (Unboxed — zero inner box card) */}
      <div className="pt-2 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${subAction.iconBoxClass}`}
          >
            <SubActionIcon className="w-4 h-4 stroke-[2]" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white font-display leading-snug truncate">
              <span className="sm:hidden">{subAction.mobileTitle}</span>
              <span className="hidden sm:inline">{subAction.title}</span>
            </h4>
            <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 leading-tight truncate mt-0.5">
              <span className="sm:hidden">{subAction.mobileSubtitle}</span>
              <span className="hidden sm:inline">{subAction.subtitle}</span>
            </p>
          </div>
        </div>

        <Link
          href={subAction.href}
          className={`shrink-0 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${subAction.buttonClass}`}
        >
          <span>{subAction.ctaLabel}</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.2]" />
        </Link>
      </div>
    </div>
  );
});
