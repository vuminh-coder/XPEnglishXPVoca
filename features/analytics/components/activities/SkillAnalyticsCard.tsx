"use client";
import React from "react";
import Link from "next/link";
import { Headphones, Mic, BookOpen, Wand2, Puzzle, ArrowRight } from "lucide-react";
import { modeNameToSkillType } from "@/stores/skillChartStore";
import { SKILL_SUB_ACTIONS } from "../../constants";
import { SkillMode, SkillThemeConfig } from "../../types";
import { HighDpiWaveformChart } from "../shared/HighDpiWaveformChart";
import { WaveformChartSkeleton } from "../shared/WaveformChartSkeleton";

interface SkillAnalyticsCardProps {
  isLoading: boolean;
  modeFilter: SkillMode;
  setModeFilter: (mode: SkillMode) => void;
  currentTheme: SkillThemeConfig;
  activeSkillData: { minutes: number[]; xp: number[] };
  dates: string[];
  selectedDayIndex: number | null;
  setSelectedDayIndex: (idx: number | null) => void;
}

const ANALYTICS_SKILL_TABS = [
  { id: "Dictation" as const, domId: "dictation", label: "Dictation", shortLabel: "Dictation", Icon: Headphones },
  { id: "Shadowing" as const, domId: "shadowing", label: "Shadowing", shortLabel: "Shadowing", Icon: Mic },
  { id: "Nói" as const, domId: "speaking", label: "Hội thoại AI", shortLabel: "Hội thoại", Icon: Wand2, isAiSplit: true },
  { id: "Từ vựng" as const, domId: "vocab", label: "Luyện từ vựng", shortLabel: "Từ vựng", Icon: BookOpen },
  { id: "Viết" as const, domId: "writing", label: "Ghép câu", shortLabel: "Ghép câu", Icon: Puzzle },
] as const;

export const SkillAnalyticsCard: React.FC<SkillAnalyticsCardProps> = ({
  isLoading,
  modeFilter,
  setModeFilter,
  currentTheme,
  activeSkillData,
  dates,
  selectedDayIndex,
  setSelectedDayIndex,
}) => {
  const activeTabMeta =
    ANALYTICS_SKILL_TABS.find((t) => t.id === modeFilter) || ANALYTICS_SKILL_TABS[0];
  const activeSkillKey = modeNameToSkillType(modeFilter);
  const subAction = SKILL_SUB_ACTIONS[activeSkillKey] || SKILL_SUB_ACTIONS.dictation;
  const SubActionIcon = subAction.Icon;

  return (
    <div className="px-4 sm:px-6 py-4 sm:py-5 bg-canvas space-y-3.5">
      {/* TIÊU ĐỀ & BỘ CHỌN KỸ NĂNG ĐỒNG BỘ PHONG CÁCH DASHBOARD */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme">
        <div className="min-w-0 pb-0.5 lg:pb-3">
          <h3 className="text-sm sm:text-base font-bold text-main font-display leading-snug">
            Phân tích thời lượng & XP theo kỹ năng
          </h3>
          <p className="text-xs font-medium text-sub leading-tight mt-0.5">
            Theo dõi chi tiết 30 ngày gần nhất
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Lựa chọn kỹ năng phân tích biểu đồ"
          className="flex items-center gap-4 sm:gap-5 lg:gap-6 -mb-px overflow-x-auto no-scrollbar select-none touch-pan-x w-full lg:w-auto shrink-0"
        >
          {ANALYTICS_SKILL_TABS.map((tab, tabIdx) => {
            const isActive = modeFilter === tab.id;
            const Icon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`analytics-tab-${tab.domId}`}
                aria-selected={isActive}
                aria-controls="analytics-charts-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setModeFilter(tab.id)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    const dir = e.key === "ArrowRight" ? 1 : -1;
                    const nextIdx =
                      (tabIdx + dir + ANALYTICS_SKILL_TABS.length) %
                      ANALYTICS_SKILL_TABS.length;
                    const nextTab = ANALYTICS_SKILL_TABS[nextIdx];
                    setModeFilter(nextTab.id);
                    document.getElementById(`analytics-tab-${nextTab.domId}`)?.focus();
                  }
                }}
                className={`relative pb-2.5 lg:pb-3 pt-1 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
                  isActive
                    ? "border-brand text-brand-text font-extrabold"
                    : "border-transparent text-sub hover:text-main font-semibold"
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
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
      </div>

      {/* HAI BIỂU ĐỒ SONG SONG KHÔNG ĐÓNG KHUNG, NGĂN CÁCH BẰNG ĐƯỜNG KẺ DỌC */}
      <div
        id="analytics-charts-panel"
        role="tabpanel"
        aria-labelledby={`analytics-tab-${activeTabMeta.domId}`}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] pt-1"
      >
        <div className="lg:pr-6 min-w-0">
          {isLoading ? (
            <WaveformChartSkeleton
              title="Thời lượng luyện tập"
              themeColor={currentTheme.color}
              unit="phút"
              dates={dates}
              chartType="MINUTES"
            />
          ) : (
            <HighDpiWaveformChart
              title="Thời lượng luyện tập"
              values={activeSkillData.minutes}
              chartType="MINUTES"
              themeColor={currentTheme.color}
              darkThemeColor={currentTheme.darkColor}
              gradientId={currentTheme.gradientId}
              unit="phút"
              dates={dates}
              selectedDayIndex={selectedDayIndex}
              onSelectDayIndex={setSelectedDayIndex}
              animationKey={activeTabMeta.domId}
            />
          )}
        </div>

        <div className="lg:pl-6 pt-5 lg:pt-0 border-t lg:border-t-0 border-theme min-w-0">
          {isLoading ? (
            <WaveformChartSkeleton
              title="Điểm XP tích lũy"
              themeColor="#10b981"
              unit="XP"
              dates={dates}
              chartType="XP"
            />
          ) : (
            <HighDpiWaveformChart
              title="Điểm XP tích lũy"
              values={activeSkillData.xp}
              chartType="XP"
              themeColor="#10b981"
              darkThemeColor="#34d399"
              gradientId="xpAnalyticsGradientBig"
              unit="XP"
              dates={dates}
              selectedDayIndex={selectedDayIndex}
              onSelectDayIndex={setSelectedDayIndex}
              animationKey={activeTabMeta.domId}
            />
          )}
        </div>
      </div>

      {/* DẢI HÀNH ĐỘNG NHANH THEO KỸ NĂNG ĐANG XEM (ĐỒNG BỘ DASHBOARD) */}
      <div className="pt-3 border-t border-theme flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${subAction.iconBoxClass}`}
          >
            <SubActionIcon className="w-4 h-4 stroke-[2]" />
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
          <ArrowRight className="w-3.5 h-3.5 stroke-[2.2] transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
};
