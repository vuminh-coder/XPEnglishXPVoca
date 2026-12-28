"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { ZiczacPathStep, ZiczacStepProgress } from "../types";
import { getConciseStepLabel } from "../utils/roadmapStepLabel";

export interface RoadmapFocusDeckProps {
  nextActiveStep?: ZiczacPathStep;
  nextActiveStepUrl: string;
  stepProgress?: ZiczacStepProgress;
  isAllCompleted: boolean;
}

/**
 * Elevated single focal card matching `DashboardMissionDeck` visual hierarchy.
 * Holds the single primary Royal Blue CTA (`Học tiếp: Chặng N`) for the `/roadmap` view.
 */
export const RoadmapFocusDeck = React.memo(function RoadmapFocusDeck({
  nextActiveStep,
  nextActiveStepUrl,
  stepProgress,
  isAllCompleted,
}: RoadmapFocusDeckProps) {
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const unitNumber = nextActiveStep?.unitNumber ?? 1;
  const stepNumber = nextActiveStep?.stepNumber ?? 1;
  const stageInUnit = ((stepNumber - 1) % 6) + 1;
  const conciseStage = nextActiveStep ? getConciseStepLabel(nextActiveStep) : "Từ vựng cốt lõi";
  const displayTitle = nextActiveStep?.title || "Từ Vựng Cốt Lõi: Chào Hỏi & Giao Tiếp Lịch Sự";
  const displayDesc =
    nextActiveStep?.description ||
    "Học các từ vựng trọng tâm và cấu trúc giao tiếp nền tảng theo đúng nhịp lộ trình.";

  const totalSessions = Math.max(1, stepProgress?.totalSessions ?? nextActiveStep?.totalSessions ?? 1);
  const completedSessions = Math.min(totalSessions, stepProgress?.completedSessions ?? 0);
  const progressPercent = stepProgress?.progressPercent ?? 0;

  return (
    <div id="roadmap-focus-deck" className="space-y-3.5 text-left">
      {/* Top Meta Row */}
      <div className="animate-section-reveal flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-brand-text whitespace-nowrap">
          Bài {unitNumber}, chặng {stageInUnit}/6 · {conciseStage}
        </span>
        <span className="text-xs font-medium text-sub tabular-nums whitespace-nowrap">
          Khoảng {nextActiveStep?.durationMinutes ?? 15} phút,{" "}
          <strong className="font-semibold text-amber-text">
            thưởng {nextActiveStep?.xpReward ?? 25} XP
          </strong>
        </span>
      </div>

      {/* Headline & Expandable Brief */}
      <div className="animate-section-reveal space-y-1.5">
        <h3 className="text-base sm:text-lg font-bold text-main font-display leading-[1.32] tracking-tight">
          {displayTitle}
        </h3>
        {displayDesc && (
          <div>
            <p
              className={`text-xs sm:text-sm font-normal text-sub leading-[1.55] ${
                isDescExpanded ? "" : "line-clamp-2"
              }`}
            >
              {displayDesc}
            </p>
            {displayDesc.length > 90 && (
              <button
                type="button"
                aria-expanded={isDescExpanded}
                onClick={() => setIsDescExpanded((prev) => !prev)}
                className="mt-1 text-xs font-semibold text-brand-text hover:underline cursor-pointer rounded"
              >
                {isDescExpanded ? "Thu gọn" : "Xem thêm"}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Progress & Single Solid Primary CTA */}
      <div className="space-y-3 pt-0.5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-sub tabular-nums">
            <span className="truncate">
              {totalSessions > 1 ? (
                <>
                  <strong className="font-semibold text-main">
                    Phần {Math.min(completedSessions + 1, totalSessions)}/{totalSessions}
                  </strong>
                  {" · "}Tiến độ chặng: {completedSessions}/{totalSessions}
                </>
              ) : (
                <>Tiến độ chặng hiện tại</>
              )}
            </span>
            <span className="font-semibold text-brand-text shrink-0">{progressPercent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Tiến độ chặng đang học"
            className="h-2 rounded-full bg-canvas-subtle overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <Link
          href={nextActiveStepUrl}
          className="w-full h-11 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] transition-all whitespace-nowrap font-display"
          title={`Tiếp tục: Chặng ${stepNumber} - ${displayTitle}`}
        >
          <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
          <span>
            {isAllCompleted ? `Ôn lại: Chặng ${stepNumber}` : `Học tiếp: Chặng ${stepNumber}`}
          </span>
        </Link>
      </div>
    </div>
  );
});
