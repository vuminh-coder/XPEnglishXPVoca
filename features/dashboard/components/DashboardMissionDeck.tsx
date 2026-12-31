"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardMissionDeckSkeleton } from "./skeletons/DashboardMissionDeckSkeleton";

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

  const stageLabel = activeRoadmapMission
    ? `Bài ${activeRoadmapMission.unitNumber}, chặng ${activeRoadmapMission.stageInUnit}/6`
    : "Bài học hôm nay";

  const displayTitle =
    currentTask ||
    (activeRoadmapMission
      ? activeRoadmapMission.title
      : "Từ vựng cốt lõi: Chào hỏi và giao tiếp lịch sự");

  const showPartLabel =
    !currentTask &&
    Boolean(activeRoadmapMission && activeRoadmapMission.totalParts > 1);

  const displaySubtitle =
    activeRoadmapMission?.description ||
    "Hoàn thành bài nghe chép chính tả và ghi nhớ 10 từ vựng trọng tâm trong buổi học hôm nay.";

  const completedWords = Math.max(0, Math.min(10, 10 - remainingWords));
  const progressPercent = Math.round((completedWords / 10) * 100);

  const durationText = activeRoadmapMission
    ? `Khoảng ${activeRoadmapMission.durationMinutes} phút`
    : "Khoảng 15 phút";

  const xpRewardText = activeRoadmapMission
    ? `thưởng ${activeRoadmapMission.xpReward} XP`
    : "thưởng 50 XP";

  const targetHref = currentTask
    ? studyPlanTargetUrl
    : activeRoadmapMission?.practiceUrl || studyPlanTargetUrl;

  if (isLoadingPlan) {
    return <DashboardMissionDeckSkeleton targetHref={targetHref} />;
  }

  return (
    <div id="dashboard-mission-deck" className="space-y-4 relative text-left">
      {/* Top Meta Line (No middle dots, no font-mono) */}
      <div className="animate-section-reveal flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-brand-text whitespace-nowrap">
          {stageLabel}
        </span>
        <span className="text-xs font-medium text-sub tabular-nums whitespace-nowrap">
          {durationText}, <strong className="font-semibold text-amber-text">{xpRewardText}</strong>
        </span>
      </div>

      {/* Lesson Headline & Brief */}
      <div className="animate-section-reveal space-y-1.5 min-h-[4.75rem] sm:min-h-[4.5rem]">
        <h2 className="text-lg sm:text-[1.375rem] font-bold text-main font-display leading-[1.3] tracking-tight max-w-[64ch]">
          {displayTitle}
        </h2>
        {displaySubtitle && (
          <div className="max-w-[62ch]">
            <p
              className={`text-sm font-normal text-sub leading-[1.55] ${
                isDescExpanded ? "" : "line-clamp-2 sm:line-clamp-1"
              }`}
            >
              {displaySubtitle}
            </p>
            {displaySubtitle.length > 90 && (
              <button
                type="button"
                aria-expanded={isDescExpanded}
                onClick={() => setIsDescExpanded((prev) => !prev)}
                className="mt-1 inline-flex items-center min-h-[2.75rem] sm:min-h-0 px-2 -mx-2 -my-1.5 sm:my-0 text-xs font-semibold text-brand-text hover:underline cursor-pointer rounded"
              >
                {isDescExpanded ? "Thu gọn" : "Xem thêm"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Daily Progress Bar & Single Solid Fountain Cobalt Primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-6 pt-1">
        <div className="flex-1 min-w-0 sm:max-w-sm space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-sub tabular-nums">
            <span className="truncate">
              {showPartLabel && activeRoadmapMission && (
                <>
                  <strong className="font-semibold text-main">
                    Phần {activeRoadmapMission.currentPart}/{activeRoadmapMission.totalParts}
                  </strong>
                  {" · "}
                </>
              )}
              Tiến độ hôm nay:{" "}
              <strong className="font-semibold text-main">{completedWords}/10 từ</strong>
            </span>
            <span className="font-semibold text-brand-text shrink-0">{progressPercent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Tiến độ mục tiêu ngày"
            className="h-2 rounded-full bg-canvas-subtle overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <Link
          href={targetHref}
          className="w-full sm:w-auto shrink-0 h-11 px-6 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold text-sm flex items-center justify-center cursor-pointer transition-colors whitespace-nowrap"
        >
          Học bài hôm nay
        </Link>
      </div>
    </div>
  );
});
