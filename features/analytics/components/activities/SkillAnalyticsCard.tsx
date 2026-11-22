"use client";
import React from "react";
import { Headphones, Mic, BookOpen, Wand2, Puzzle } from "lucide-react";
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
  setSelectedDayIndex: (idx: number) => void;
}

const ANALYTICS_SKILL_TABS = [
  { id: "Dictation" as const, label: "Dictation", shortLabel: "Dictation", Icon: Headphones },
  { id: "Shadowing" as const, label: "Shadowing", shortLabel: "Shadowing", Icon: Mic },
  { id: "Nói" as const, label: "Hội thoại AI", shortLabel: "Hội thoại", Icon: Wand2, isAiSplit: true },
  { id: "Từ vựng" as const, label: "Luyện từ vựng", shortLabel: "Từ vựng", Icon: BookOpen },
  { id: "Viết" as const, label: "Ghép câu", shortLabel: "Ghép câu", Icon: Puzzle },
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
  return (
    <div className="px-4 sm:px-6 py-5 sm:py-6 bg-[#fffefb] dark:bg-slate-950/75 space-y-4">
      {/* TIÊU ĐỀ & BỘ CHỌN KỸ NĂNG Ở VỊ TRÍ GỐC BÊN PHẢI HEADER BIỂU ĐỒ */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="min-w-0 pb-0.5 lg:pb-3">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-display leading-snug">
            Phân tích thời lượng & XP theo kỹ năng
          </h3>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-tight mt-0.5">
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
                aria-selected={isActive}
                onClick={() => setModeFilter(tab.id)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    e.preventDefault();
                    const dir = e.key === "ArrowRight" ? 1 : -1;
                    const nextIdx =
                      (tabIdx + dir + ANALYTICS_SKILL_TABS.length) %
                      ANALYTICS_SKILL_TABS.length;
                    setModeFilter(ANALYTICS_SKILL_TABS[nextIdx].id);
                  }
                }}
                className={`relative pb-2.5 lg:pb-3 pt-1 text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                  isActive
                    ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
                    : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-0 lg:divide-x lg:divide-slate-200/80 dark:lg:divide-slate-800/80 pt-1">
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
            />
          )}
        </div>

        <div className="lg:pl-6 pt-5 lg:pt-0 border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800/80 min-w-0">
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
            />
          )}
        </div>
      </div>
    </div>
  );
};
