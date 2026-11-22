"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export interface ActiveRoadmapMissionInfo {
  unitNumber: number;
  stageInUnit: number;
  title: string;
  description: string;
  xpReward: number;
  durationMinutes: number;
  currentPart: number;
  totalParts: number;
  practiceUrl: string;
}

interface DashboardMissionDeckProps {
  currentTask: string | null;
  remainingWords: number;
  isLoadingPlan: boolean;
  studyPlanTargetUrl: string;
  wordsPracticedToday?: number;
  activeRoadmapMission?: ActiveRoadmapMissionInfo | null;
}

export const DashboardMissionDeck = React.memo(function DashboardMissionDeck({
  currentTask,
  remainingWords,
  isLoadingPlan,
  studyPlanTargetUrl,
  activeRoadmapMission,
}: DashboardMissionDeckProps) {
  const [isDescExpanded, setIsDescExpanded] = useState(false);
  const badgeText = activeRoadmapMission
    ? `UNIT ${activeRoadmapMission.unitNumber} • CHẶNG ${activeRoadmapMission.stageInUnit}/6`
    : "LỘ TRÌNH HÔM NAY";

  const displayTitle =
    currentTask ||
    (activeRoadmapMission
      ? `${activeRoadmapMission.title}${
          activeRoadmapMission.totalParts > 1
            ? ` (Phần ${activeRoadmapMission.currentPart}/${activeRoadmapMission.totalParts})`
            : ""
        }`
      : "Unit 1 • Chặng 1: Từ Vựng Cốt Lõi — Chào Hỏi & Giao Tiếp Lịch Sự");

  const displaySubtitle =
    activeRoadmapMission?.description ||
    "Hoàn thành bài luyện nghe chép chính tả và ghi nhớ 10 từ vựng trọng tâm hôm nay.";

  const completedWords = Math.max(0, Math.min(10, 10 - remainingWords));
  const progressPercent = Math.round((completedWords / 10) * 100);

  const durationText = activeRoadmapMission
    ? `~${activeRoadmapMission.durationMinutes} phút`
    : "~15 phút";

  const xpRewardText = activeRoadmapMission
    ? `+${activeRoadmapMission.xpReward} XP`
    : "+50 XP";

  const targetHref = currentTask
    ? studyPlanTargetUrl
    : activeRoadmapMission?.practiceUrl || studyPlanTargetUrl;

  return (
    <div id="dashboard-mission-deck" className="space-y-3.5 relative">
      {/* Header Badge & Progress */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[#0059bb] dark:text-sky-400 font-mono font-bold text-xs tracking-wide whitespace-nowrap shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
          <span>{badgeText}</span>
        </span>
        <span className="text-slate-500 dark:text-slate-400 font-mono text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums">
          Hôm nay:{" "}
          <span className="text-slate-900 dark:text-white font-bold">
            {10 - remainingWords}
          </span>
          /10 từ
        </span>
      </div>

      {/* Title & Description */}
      <div className="space-y-1">
        {isLoadingPlan ? (
          <div className="space-y-1.5 py-0.5">
            <ShimmerBox className="h-6 w-4/5 rounded-md" />
            <ShimmerBox className="h-4 w-1/2 rounded-md" />
          </div>
        ) : (
          <>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-display leading-snug tracking-tight">
              {displayTitle}
            </h2>
            {displaySubtitle && (
              <div>
                <p
                  className={`text-xs sm:text-[13px] font-medium text-slate-600 dark:text-slate-400 leading-relaxed ${
                    isDescExpanded ? "" : "line-clamp-2"
                  }`}
                >
                  {displaySubtitle}
                </p>
                {displaySubtitle.length > 90 && (
                  <button
                    type="button"
                    aria-expanded={isDescExpanded}
                    onClick={() => setIsDescExpanded((prev) => !prev)}
                    className="mt-1 text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline underline-offset-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] rounded-md"
                  >
                    {isDescExpanded ? "Thu gọn" : "Xem thêm"}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Inline Editorial Mission Specs (Unboxed, zero nested boxes) */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-500 dark:text-slate-400">
        <span>
          Mục tiêu:{" "}
          <strong className="font-bold text-slate-800 dark:text-slate-200 tabular-nums">
            {remainingWords > 0 ? `${remainingWords} từ mới` : "Hoàn tất 10/10"}
          </strong>
        </span>
        <span className="text-slate-300 dark:text-slate-700">·</span>
        <span>
          Thời gian:{" "}
          <strong className="font-bold text-slate-800 dark:text-slate-200 tabular-nums">
            {durationText}
          </strong>
        </span>
        <span className="text-slate-300 dark:text-slate-700">·</span>
        <span>
          Phần thưởng:{" "}
          <strong className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {xpRewardText}
          </strong>
        </span>
      </div>

      {/* Progress Bar & Solid Royal Blue Primary CTA */}
      <div className="flex items-center justify-between gap-3 sm:gap-5 pt-1">
        <div className="flex-1 min-w-0 sm:max-w-xs space-y-1.5">
          <div className="flex items-center justify-between gap-1 text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 leading-tight whitespace-nowrap">
            <span>
              <span className="sm:hidden">Mục tiêu ngày</span>
              <span className="hidden sm:inline">Tiến độ mục tiêu ngày</span>
            </span>
            <span className="text-[#0059bb] dark:text-sky-400 font-bold tabular-nums">{progressPercent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Tiến độ mục tiêu ngày"
            className="h-2 rounded-full bg-blue-200/70 dark:bg-slate-800 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-[#0059bb] dark:bg-sky-400 transition-all duration-500"
              style={{
                width: `${progressPercent}%`,
              }}
            />
          </div>
        </div>

        <Link
          href={targetHref}
          className="shrink-0 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all group whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] focus-visible:ring-offset-2 font-display"
        >
          <span>Bắt đầu ngay</span>
          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white group-hover:translate-x-0.5 transition-transform stroke-[2.5]" />
        </Link>
      </div>
    </div>
  );
});
