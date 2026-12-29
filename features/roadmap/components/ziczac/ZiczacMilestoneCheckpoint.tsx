"use client";

import React from "react";
import Link from "next/link";
import { Trophy, Crown } from "lucide-react";
import { ZiczacPathStep, ZiczacStepState, ZiczacStepProgress } from "../../types";
import { getConciseStepLabel } from "../../utils/roadmapStepLabel";
import { getStepPracticeUrl } from "../../utils/roadmapNavigation";

interface ZiczacMilestoneCheckpointProps {
  step: ZiczacPathStep;
  state: ZiczacStepState;
  isSelected?: boolean;
  stepProgress?: ZiczacStepProgress;
  onSelect?: (step: ZiczacPathStep) => void;
  onLockedClick?: (step: ZiczacPathStep) => void;
}

const ZiczacMilestoneCheckpointComponent: React.FC<ZiczacMilestoneCheckpointProps> = ({
  step,
  state,
  stepProgress,
  onSelect,
  onLockedClick,
}) => {
  const isCompleted = state === "COMPLETED";
  const isCurrent = state === "CURRENT";
  const isLocked = state === "LOCKED";
  const [isShaking, setIsShaking] = React.useState(false);

  const conciseTitle = getConciseStepLabel(step);
  const targetPracticeUrl = getStepPracticeUrl(step, stepProgress, isCompleted);
  const milestoneCaption = isCompleted
    ? `Đã vượt mốc · +${step.xpReward} XP`
    : `Tổng kết · +${step.xpReward} XP`;
  const milestoneCaptionClass = isCompleted
    ? "text-emerald-600 dark:text-emerald-400"
    : isCurrent
      ? "text-amber-600 dark:text-amber-400"
      : "text-muted-theme";

  const handleNodeClick = () => {
    if (onSelect) onSelect(step);
  };

  const handleLockedAttempt = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsShaking(true);
    window.setTimeout(() => setIsShaking(false), 420);
    if (onSelect) onSelect(step);
    if (onLockedClick) onLockedClick(step);
  };

  return (
    <div className={`relative flex flex-col items-center group select-none z-10 ${isShaking ? "animate-shake" : ""}`}>
      {/* 1. DUOLINGO FLOATING BUBBLE OVER ACTIVE CHECKPOINT */}
      {isCurrent && (
        <Link
          href={targetPracticeUrl}
          onClick={handleNodeClick}
          className="absolute -top-[2.75rem] z-20 flex flex-col items-center cursor-pointer animate-bounce motion-reduce:animate-none whitespace-nowrap"
        >
          <div className="px-3.5 py-1 rounded-full bg-amber-500 text-white text-xs font-bold font-display uppercase tracking-wider shadow-md shadow-amber-500/30 whitespace-nowrap">
            THI THỬ TỔNG HỢP!
          </div>
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-[6px] border-t-amber-500" />
        </Link>
      )}

      {/* 2. DUOLINGO CIRCULAR 3D MILESTONE CHEST/TROPHY BUTTON */}
      <div className="relative">
        {/* Dynamic Progress Ring SVG: C = 2 * PI * 46 ~= 289 */}
        {(isCurrent || (stepProgress && stepProgress.completedSessions > 0 && !isCompleted)) && (
          <div className="absolute -inset-2 rounded-full pointer-events-none">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="46"
                className="stroke-[var(--xp-border)]"
                strokeWidth="6"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="46"
                className="stroke-amber-500 dark:stroke-amber-400 transition-all duration-500 ease-out"
                strokeWidth="6"
                strokeDasharray="289"
                strokeDashoffset={Math.round(
                  289 *
                    (1 -
                      (isCurrent && (!stepProgress || stepProgress.progressPercent === 0)
                        ? 6
                        : stepProgress?.progressPercent || 0) /
                        100)
                )}
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>
        )}

        {isLocked ? (
          <button
            type="button"
            onClick={handleLockedAttempt}
            aria-disabled="true"
            title={`Cột Mốc ${step.stepNumber} đang khóa — Hoàn thành các chặng trước đó để mở khóa`}
            aria-label={`Chặng ${step.stepNumber}: ${step.title} (Đang khóa)`}
            className="relative w-[3.875rem] h-[3.875rem] min-[360px]:w-[4.125rem] min-[360px]:h-[4.125rem] sm:w-[4.625rem] sm:h-[4.625rem] rounded-full flex items-center justify-center transition-all duration-150 cursor-not-allowed bg-surface-hover text-muted-theme border-b-[5px] border-theme-strong shadow-xs active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/60"
          >
            <div className="absolute inset-x-3 top-1.5 h-5 bg-white/20 rounded-t-full pointer-events-none" />
            <div className="relative z-10 flex items-center justify-center">
              {step.stepNumber === 144 ? (
                <Crown className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.3] text-muted-theme fill-transparent" />
              ) : (
                <Trophy className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.3] text-muted-theme fill-transparent" />
              )}
            </div>
          </button>
        ) : (
          <Link
            href={targetPracticeUrl}
            onClick={handleNodeClick}
            title={step.title}
            aria-label={`Chặng ${step.stepNumber}: ${step.title}`}
            className={`relative w-[3.875rem] h-[3.875rem] min-[360px]:w-[4.125rem] min-[360px]:h-[4.125rem] sm:w-[4.625rem] sm:h-[4.625rem] rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/40 ${
              isCompleted
                ? "bg-emerald-500 hover:bg-emerald-400 text-white border-b-[5px] border-emerald-700 shadow-md shadow-emerald-600/20 active:translate-y-[3px] active:border-b-[2px]"
                : "bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-white border-b-[5px] border-amber-700 shadow-lg shadow-amber-500/30 active:translate-y-[3px] active:border-b-[2px] scale-[1.04]"
            }`}
          >
            {/* Specular Gloss Curve */}
            <div className="absolute inset-x-3 top-1.5 h-5 bg-white/20 rounded-t-full pointer-events-none" />

            {/* Icon: Luôn hiển thị Trophy/Crown nổi bật nhẹ so với chặng thường */}
            <div className="relative z-10 flex items-center justify-center">
              {step.stepNumber === 144 ? (
                <Crown
                  className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.3] ${
                    isCompleted ? "fill-emerald-100 text-white" : "fill-amber-100 text-white"
                  }`}
                />
              ) : (
                <Trophy
                  className={`w-6 h-6 sm:w-7 sm:h-7 stroke-[2.3] ${
                    isCompleted ? "fill-emerald-100 text-white" : "fill-amber-100 text-white"
                  }`}
                />
              )}
            </div>
          </Link>
        )}

        {/* 4. Tên bài bên hông nút */}
        {isLocked ? (
          <button
            type="button"
            onClick={handleLockedAttempt}
            aria-disabled="true"
            title={`Cột Mốc ${step.stepNumber} đang khóa — Hoàn thành các chặng trước đó để mở khóa`}
            className="absolute top-1/2 -translate-y-1/2 left-[calc(100%+10px)] sm:left-[calc(100%+14px)] z-10 cursor-not-allowed w-[6.5rem] min-[390px]:w-[7.25rem] sm:w-[12.5rem] select-none text-left space-y-0.5"
          >
            <p className="text-[0.8125rem] sm:text-[0.9375rem] font-bold font-display text-sub leading-snug [text-wrap:balance]">
              {conciseTitle}
            </p>
            <p className={`hidden sm:block text-xs font-medium leading-tight tabular-nums ${milestoneCaptionClass}`}>
              {milestoneCaption}
            </p>
          </button>
        ) : (
          <Link
            href={targetPracticeUrl}
            onClick={handleNodeClick}
            title={step.title}
            className="absolute top-1/2 -translate-y-1/2 left-[calc(100%+10px)] sm:left-[calc(100%+14px)] z-10 cursor-pointer w-[6.5rem] min-[390px]:w-[7.25rem] sm:w-[12.5rem] select-none text-left space-y-0.5 group/title"
          >
            <p className="text-[0.8125rem] sm:text-[0.9375rem] font-bold font-display text-main group-hover/title:text-brand-text leading-snug [text-wrap:balance] transition-colors">
              {conciseTitle}
            </p>
            <p className={`hidden sm:block text-xs font-medium leading-tight tabular-nums ${milestoneCaptionClass}`}>
              {milestoneCaption}
            </p>
          </Link>
        )}
      </div>
    </div>
  );
};

const areMilestonePropsEqual = (
  prev: ZiczacMilestoneCheckpointProps,
  next: ZiczacMilestoneCheckpointProps
): boolean => {
  return (
    prev.step.id === next.step.id &&
    prev.state === next.state &&
    prev.isSelected === next.isSelected &&
    prev.stepProgress?.completedSessions === next.stepProgress?.completedSessions &&
    prev.stepProgress?.isCompleted === next.stepProgress?.isCompleted &&
    prev.stepProgress?.totalSessions === next.stepProgress?.totalSessions
  );
};

export const MemoizedZiczacMilestoneCheckpoint = React.memo(
  ZiczacMilestoneCheckpointComponent,
  areMilestonePropsEqual
);
MemoizedZiczacMilestoneCheckpoint.displayName = "MemoizedZiczacMilestoneCheckpoint";

export const ZiczacMilestoneCheckpoint: React.FC<ZiczacMilestoneCheckpointProps> = Object.assign(
  function ZiczacMilestoneCheckpoint(props: ZiczacMilestoneCheckpointProps) {
    return <MemoizedZiczacMilestoneCheckpoint {...props} />;
  },
  MemoizedZiczacMilestoneCheckpoint
);
ZiczacMilestoneCheckpoint.displayName = "ZiczacMilestoneCheckpoint";
