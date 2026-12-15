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
          className="absolute -top-9 z-20 flex flex-col items-center cursor-pointer animate-bounce motion-reduce:animate-none whitespace-nowrap"
        >
          <div className="px-3.5 py-1 rounded-xl bg-amber-accent text-[var(--text-inverse)] text-xs font-bold font-display uppercase tracking-wider shadow-md whitespace-nowrap">
            THI THỬ TỔNG HỢP!
          </div>
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-6 border-t-[var(--color-warning)]" />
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
                className="stroke-[var(--color-warning)] transition-all duration-500 ease-out"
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
            className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-150 cursor-not-allowed bg-surface-hover text-muted-theme border-b-[6px] border-theme-strong shadow-xs active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-ring)]"
          >
            <div className="absolute inset-x-3 top-1.5 h-6 bg-[var(--color-primary-contrast)]/20 rounded-t-full pointer-events-none" />
            <div className="relative z-10 flex items-center justify-center">
              {step.stepNumber === 144 ? (
                <Crown className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4] text-muted-theme fill-transparent" />
              ) : (
                <Trophy className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4] text-muted-theme fill-transparent" />
              )}
            </div>
          </button>
        ) : (
          <Link
            href={targetPracticeUrl}
            onClick={handleNodeClick}
            title={step.title}
            aria-label={`Chặng ${step.stepNumber}: ${step.title}`}
            className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--color-primary-ring)] ${
              isCompleted
                ? "bg-emerald-accent hover:bg-[var(--color-success-hover)] text-[var(--color-primary-contrast)] border-b-[6px] border-[var(--color-success-lip)] shadow-md active:translate-y-[4px] active:border-b-[2px]"
                : "bg-amber-accent hover:opacity-95 text-[var(--text-inverse)] border-b-[6px] border-[var(--warning-600)] shadow-lg active:translate-y-[4px] active:border-b-[2px] scale-105"
            }`}
          >
            {/* Specular Gloss Curve */}
            <div className="absolute inset-x-3 top-1.5 h-6 bg-[var(--color-primary-contrast)]/20 rounded-t-full pointer-events-none" />

            {/* Icon: Luôn hiển thị Trophy/Crown; kích thước w-7 h-7 đồng bộ nút thường */}
            <div className="relative z-10 flex items-center justify-center">
              {step.stepNumber === 144 ? (
                <Crown
                  className={`w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4] ${
                    isCompleted ? "text-[var(--color-primary-contrast)]" : "text-[var(--text-inverse)]"
                  }`}
                />
              ) : (
                <Trophy
                  className={`w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4] ${
                    isCompleted ? "text-[var(--color-primary-contrast)]" : "text-[var(--text-inverse)]"
                  }`}
                />
              )}
            </div>
          </Link>
        )}

        {/* 4. Tên bài bên hông nút (Bên phải, gọn nét >= 12px không cắt cụt) */}
        {isLocked ? (
          <button
            type="button"
            onClick={handleLockedAttempt}
            aria-disabled="true"
            title={`Cột Mốc ${step.stepNumber} đang khóa — Hoàn thành các chặng trước đó để mở khóa`}
            className="absolute top-1/2 -translate-y-1/2 left-[calc(100%+8px)] sm:left-[calc(100%+12px)] z-10 cursor-not-allowed w-[6.25rem] sm:w-[11rem] select-none text-left"
          >
            <p className="text-xs sm:text-[0.8125rem] font-bold font-display text-muted-theme leading-snug">
              {conciseTitle}
            </p>
          </button>
        ) : (
          <Link
            href={targetPracticeUrl}
            onClick={handleNodeClick}
            title={step.title}
            className="absolute top-1/2 -translate-y-1/2 left-[calc(100%+8px)] sm:left-[calc(100%+12px)] z-10 cursor-pointer w-[6.25rem] sm:w-[11rem] select-none text-left group/title"
          >
            <p className="text-xs sm:text-[0.8125rem] font-bold font-display text-main group-hover/title:text-brand-text leading-snug transition-colors">
              {conciseTitle}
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
