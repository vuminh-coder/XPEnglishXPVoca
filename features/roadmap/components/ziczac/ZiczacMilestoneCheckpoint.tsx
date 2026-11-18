"use client";

import React from "react";
import Link from "next/link";
import { Trophy, Crown } from "lucide-react";
import { ZiczacPathStep, ZiczacStepState, ZiczacStepProgress } from "../../types";
import { getConciseStepLabel } from "../../utils/roadmapStepLabel";

interface ZiczacMilestoneCheckpointProps {
  step: ZiczacPathStep;
  state: ZiczacStepState;
  isSelected?: boolean;
  isHovered?: boolean;
  onHoverChange?: (hovered: boolean) => void;
  stepProgress?: ZiczacStepProgress;
  onAdvanceSession?: (stepId: string) => void;
  isPopoverOpen?: boolean;
  onTogglePopover?: (step: ZiczacPathStep) => void;
  onClosePopover?: () => void;
  onSelect?: (step: ZiczacPathStep) => void;
  onToggleComplete?: (stepId: string) => void;
  onLockedClick?: (step: ZiczacPathStep) => void;
  placement?: "top" | "bottom";
}

const ZiczacMilestoneCheckpointComponent: React.FC<ZiczacMilestoneCheckpointProps> = ({
  step,
  state,
  stepProgress,
  onTogglePopover,
  onSelect,
  onLockedClick,
}) => {
  const isCompleted = state === "COMPLETED";
  const isCurrent = state === "CURRENT";
  const isLocked = state === "LOCKED";
  const [isShaking, setIsShaking] = React.useState(false);

  const conciseTitle = getConciseStepLabel(step);

  const handleNodeClick = () => {
    if (onSelect) onSelect(step);
    if (onTogglePopover) onTogglePopover(step);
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
          href={step.practicePath}
          onClick={handleNodeClick}
          className="absolute -top-9 z-20 flex flex-col items-center cursor-pointer animate-bounce motion-reduce:animate-none whitespace-nowrap"
        >
          <div className="px-3.5 py-1 rounded-xl bg-amber-500 text-white text-xs font-bold font-display uppercase tracking-wider shadow-md shadow-amber-500/30 whitespace-nowrap">
            THI THỬ TỔNG HỢP!
          </div>
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-6 border-t-amber-500" />
        </Link>
      )}

      {/* 2. DUOLINGO CIRCULAR 3D MILESTONE CHEST/TROPHY BUTTON (Chuẩn hóa cùng kích thước w-18 sm:w-20) */}
      <div className="relative">
        {/* Dynamic Progress Ring SVG: C = 2 * PI * 46 ~= 289 */}
        {(isCurrent || (stepProgress && stepProgress.completedSessions > 0 && !isCompleted)) && (
          <div className="absolute -inset-2 rounded-full pointer-events-none">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="46"
                className="stroke-slate-200 dark:stroke-slate-800"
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
            className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-150 cursor-not-allowed bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-b-[6px] border-slate-300 dark:border-slate-700 shadow-xs active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/60"
          >
            <div className="absolute inset-x-3 top-1.5 h-6 bg-white/20 rounded-t-full pointer-events-none" />
            <div className="relative z-10 flex items-center justify-center">
              {step.stepNumber === 144 ? (
                <Crown className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4] text-slate-400 dark:text-slate-500 fill-transparent" />
              ) : (
                <Trophy className="w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4] text-slate-400 dark:text-slate-500 fill-transparent" />
              )}
            </div>
          </button>
        ) : (
          <Link
            href={step.practicePath}
            onClick={handleNodeClick}
            title={step.title}
            aria-label={`Chặng ${step.stepNumber}: ${step.title}`}
            className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-500/40 ${
              isCompleted
                ? "bg-emerald-500 hover:bg-emerald-400 text-white border-b-[6px] border-emerald-700 shadow-md shadow-emerald-600/20 active:translate-y-[4px] active:border-b-[2px]"
                : "bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-white border-b-[6px] border-amber-700 shadow-lg shadow-amber-500/30 active:translate-y-[4px] active:border-b-[2px] scale-105"
            }`}
          >
            {/* Specular Gloss Curve */}
            <div className="absolute inset-x-3 top-1.5 h-6 bg-white/20 rounded-t-full pointer-events-none" />

            {/* Icon: Luôn hiển thị Trophy/Crown; kích thước w-7 h-7 đồng bộ nút thường */}
            <div className="relative z-10 flex items-center justify-center">
              {step.stepNumber === 144 ? (
                <Crown
                  className={`w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4] ${
                    isCompleted ? "fill-emerald-100 text-white" : "fill-amber-100 text-white"
                  }`}
                />
              ) : (
                <Trophy
                  className={`w-7 h-7 sm:w-8 sm:h-8 stroke-[2.4] ${
                    isCompleted ? "fill-emerald-100 text-white" : "fill-amber-100 text-white"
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
            className="absolute top-1/2 -translate-y-1/2 left-[calc(100%+8px)] sm:left-[calc(100%+12px)] z-10 cursor-not-allowed w-[100px] sm:w-[176px] select-none text-left"
          >
            <p className="text-xs sm:text-[13px] font-bold font-display text-slate-400 dark:text-slate-500 leading-snug">
              {conciseTitle}
            </p>
          </button>
        ) : (
          <Link
            href={step.practicePath}
            onClick={handleNodeClick}
            title={step.title}
            className="absolute top-1/2 -translate-y-1/2 left-[calc(100%+8px)] sm:left-[calc(100%+12px)] z-10 cursor-pointer w-[100px] sm:w-[176px] select-none text-left group/title"
          >
            <p className="text-xs sm:text-[13px] font-bold font-display text-slate-800 dark:text-slate-200 group-hover/title:text-[#0059bb] dark:group-hover/title:text-sky-400 leading-snug transition-colors">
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
