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
    <div id="dashboard-mission-deck" className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#0059bb] via-[#004fba] to-[#00388a] text-white shadow-lg shadow-blue-900/25 space-y-3.5 relative overflow-hidden">
      {/* Subtle ambient decorative gradient orbs */}
      <div className="absolute -top-10 -right-10 w-44 h-44 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-indigo-400/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header Badge & Progress */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2 relative z-10">
        <span className="px-2 sm:px-2.5 py-1 rounded-md bg-white/15 backdrop-blur-md text-white font-mono font-black text-[11px] sm:text-xs flex items-center gap-1.5 border border-white/25 shadow-2xs whitespace-nowrap shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300 shrink-0" />
          <span>{badgeText}</span>
        </span>
        <span className="px-2 sm:px-2.5 py-1 rounded-md bg-white/10 backdrop-blur-sm border border-white/15 text-blue-100 font-mono text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0">
          <span className="hidden min-[380px]:inline">Hôm nay: </span>
          <span className="text-white font-black text-xs sm:text-sm tabular-nums">
            {10 - remainingWords}
          </span>
          /10 từ
        </span>
      </div>

      {/* Title & Description */}
      <div className="relative z-10 space-y-1">
        {isLoadingPlan ? (
          <div className="space-y-1.5 py-0.5">
            <ShimmerBox className="h-5.5 w-4/5 rounded-md bg-white/30 dark:bg-white/20" />
            <ShimmerBox className="h-4 w-1/2 rounded-md bg-white/20 dark:bg-white/10" />
          </div>
        ) : (
          <>
            <h2 className="text-base sm:text-lg font-extrabold text-white font-display leading-snug tracking-tight">
              {displayTitle}
            </h2>
            {displaySubtitle && (
              <div>
                <p
                  className={`text-xs font-medium text-blue-100/90 leading-relaxed ${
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
                    className="mt-1 text-xs font-bold text-amber-300 hover:text-amber-200 underline underline-offset-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md"
                  >
                    {isDescExpanded ? "Thu gọn" : "Xem thêm"}
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* 3 Frosted Glass Metadata Pods */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 relative z-10">
        <div className="py-1.5 sm:py-2 px-2 sm:px-3 rounded-xl bg-white/12 backdrop-blur-md border border-white/25 text-center shadow-xs hover:bg-white/18 transition-all">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-100 leading-tight">
            Mục tiêu
          </div>
          <div className="text-xs sm:text-sm font-black font-display text-white font-mono mt-0.5 leading-tight">
            {remainingWords > 0 ? `${remainingWords} từ mới` : "Hoàn tất 10/10"}
          </div>
        </div>
        <div className="py-1.5 sm:py-2 px-2 sm:px-3 rounded-xl bg-white/12 backdrop-blur-md border border-white/25 text-center shadow-xs hover:bg-white/18 transition-all">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-blue-100 leading-tight">
            Thời gian
          </div>
          <div className="text-xs sm:text-sm font-black font-display text-white font-mono mt-0.5 leading-tight">
            {durationText}
          </div>
        </div>
        <div className="py-1.5 sm:py-2 px-2 sm:px-3 rounded-xl bg-white/12 backdrop-blur-md border border-white/25 text-center shadow-xs hover:bg-white/18 transition-all">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-200 leading-tight">
            Phần thưởng
          </div>
          <div className="text-xs sm:text-sm font-black font-display text-amber-300 font-mono mt-0.5 leading-tight">
            {xpRewardText}
          </div>
        </div>
      </div>

      {/* Progress Bar & Clean White Button CTA */}
      <div className="flex items-center justify-between gap-2.5 sm:gap-4 pt-3 sm:pt-3.5 border-t border-white/25 relative z-10">
        <div className="flex-1 min-w-0 sm:max-w-xs space-y-1.5">
          <div className="flex items-center justify-between gap-1 text-[11px] font-mono font-bold text-blue-100/95 leading-none whitespace-nowrap">
            <span>
              <span className="sm:hidden">Mục tiêu ngày</span>
              <span className="hidden sm:inline">Tiến độ mục tiêu ngày</span>
            </span>
            <span className="text-amber-300 tabular-nums">{progressPercent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Tiến độ mục tiêu ngày"
            className="h-2 sm:h-2.5 rounded-full bg-white/20 backdrop-blur-sm border border-white/25 overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 transition-all duration-500 shadow-sm"
              style={{
                width: `${progressPercent}%`,
              }}
            />
          </div>
        </div>

        <Link
          href={targetHref}
          className="shrink-0 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 dark:bg-emerald-600/95 dark:hover:bg-emerald-500 border-b-[3px] border-emerald-700 active:translate-y-[1px] active:border-b-[2px] text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer transition-all group whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0059bb]"
        >
          <span>BẮT ĐẦU NGAY</span>
          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white group-hover:translate-x-0.5 transition-transform stroke-[2.5]" />
        </Link>
      </div>
    </div>
  );
});
