"use client";

import React from "react";
import Link from "next/link";
import {
  Headphones,
  BookOpen,
  BookMarked,
  Mic,
  BookText,
  PenTool,
  Trophy,
  Star,
  Dumbbell,
  Puzzle,
  Shuffle,
} from "lucide-react";
import { ZiczacPathStep, ZiczacStepState, ZiczacStepProgress } from "../../types";
import { getConciseStepLabel } from "../../utils/roadmapStepLabel";
import { getStepPracticeUrl } from "../../utils/roadmapNavigation";

export { getStepPracticeUrl };

interface ZiczacStepNodeProps {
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
  side?: "left" | "right";
  placement?: "top" | "bottom";
  horizontalPercent?: number;
}

const ZiczacStepNodeComponent: React.FC<ZiczacStepNodeProps> = ({
  step,
  state,
  stepProgress,
  onTogglePopover,
  onSelect,
  onLockedClick,
  side = "right",
}) => {
  const isLeft = side === "left";
  const [isShaking, setIsShaking] = React.useState(false);

  // Duolingo skill icons
  const getSkillIcon = () => {
    const iconClass = "w-7 h-7 stroke-[2.4]";
    switch (step.skillType) {
      case "SENTENCE":
        return <Puzzle className={iconClass} />;
      case "MATCH":
        return <Shuffle className={iconClass} />;
      case "DUMBBELL":
        return <Dumbbell className={iconClass} />;
      case "STORY":
        return <BookOpen className={iconClass} />;
      case "VOCAB":
        return <Star className={iconClass} />;
      case "LISTENING":
        return <Headphones className={iconClass} />;
      case "GRAMMAR":
        return <BookMarked className={iconClass} />;
      case "SPEAKING":
        return <Mic className={iconClass} />;
      case "READING":
        return <BookText className={iconClass} />;
      case "WRITING":
        return <PenTool className={iconClass} />;
      case "CHECKPOINT":
        return <Trophy className={iconClass} />;
      default:
        return <Star className={iconClass} />;
    }
  };

  const isCompleted = state === "COMPLETED";
  const isCurrent = state === "CURRENT";
  const isLocked = state === "LOCKED";

  const targetPracticeUrl = getStepPracticeUrl(step, stepProgress, isCompleted);
  const conciseLabel = getConciseStepLabel(step);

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
      {/* 1. CALM FOLIO FLOATING LABEL OVER ACTIVE NODE */}
      {isCurrent && (
        <Link
          href={targetPracticeUrl}
          onClick={handleNodeClick}
          className="absolute -top-9 z-20 flex flex-col items-center cursor-pointer whitespace-nowrap group/start"
        >
          <div className="px-3 py-0.5 rounded-full bg-brand text-white text-xs font-semibold font-display shadow-xs group-hover/start:bg-brand-hover transition-colors whitespace-nowrap">
            BẮT ĐẦU!
          </div>
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-5 border-t-[var(--color-primary)]" />
        </Link>
      )}

      {/* 2. DUOLINGO CIRCULAR 3D STEP BUTTON (Vòng Tròn Nổi Duolingo) */}
      <div className="relative">
        {/* Dynamic Progress Ring SVG: C = 2 * PI * 46 ~= 289. Phản ánh đúng số phiên 0% -> 33% -> 66% -> 100% */}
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
                className="stroke-[var(--color-primary)] transition-all duration-500 ease-out"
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
            title={`Chặng ${step.stepNumber} đang khóa — Hoàn thành chặng hiện tại để mở`}
            aria-label={`Chặng ${step.stepNumber}: ${step.title} (Đang khóa)`}
            className="relative w-16 h-16 min-[360px]:w-18 min-[360px]:h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-150 cursor-not-allowed bg-surface text-muted-theme border border-theme border-b-[3px] border-b-theme-strong active:translate-y-[1px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/60"
          >
            <div className="relative z-10 flex items-center justify-center">
              {getSkillIcon()}
            </div>
          </button>
        ) : (
          <Link
            href={targetPracticeUrl}
            onClick={handleNodeClick}
            title={step.title}
            aria-label={`Chặng ${step.stepNumber}: ${step.title}`}
            className={`relative w-16 h-16 min-[360px]:w-18 min-[360px]:h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/40 ${
              isCompleted
                ? "bg-emerald-accent hover:opacity-95 text-white border border-emerald-700/20 border-b-[3px] border-b-emerald-700/60 active:translate-y-[2px] active:border-b"
                : "bg-brand hover:bg-brand-hover text-white border border-brand-lip border-b-[3px] ring-4 ring-brand-tint active:translate-y-[2px] active:border-b"
            }`}
          >
            {/* Icon: Luôn hiển thị biểu tượng kỹ năng tương ứng */}
            <div className="relative z-10 flex items-center justify-center">
              {getSkillIcon()}
            </div>
          </Link>
        )}

        {/* 4. Tên bài bên hông nút (Bên width ngắn hơn: Phải hoặc Trái, an toàn biên từ 320px+) */}
        {isLocked ? (
          <button
            type="button"
            onClick={handleLockedAttempt}
            aria-disabled="true"
            title={`Chặng ${step.stepNumber} đang khóa — Hoàn thành chặng hiện tại để mở`}
            className={`absolute top-1/2 -translate-y-1/2 z-10 cursor-not-allowed w-[4rem] min-[360px]:w-[4.25rem] sm:w-[11rem] select-none ${
              isLeft
                ? "right-[calc(100%+10px)] min-[360px]:right-[calc(100%+12px)] sm:right-[calc(100%+14px)] text-right"
                : "left-[calc(100%+10px)] min-[360px]:left-[calc(100%+12px)] sm:left-[calc(100%+14px)] text-left"
            }`}
          >
            <p className="text-xs sm:text-[0.8125rem] font-bold font-display text-muted-theme leading-snug">
              {conciseLabel}
            </p>
          </button>
        ) : (
          <Link
            href={targetPracticeUrl}
            onClick={handleNodeClick}
            title={step.title}
            className={`absolute top-1/2 -translate-y-1/2 z-10 cursor-pointer w-[4rem] min-[360px]:w-[4.25rem] sm:w-[11rem] select-none group/title ${
              isLeft
                ? "right-[calc(100%+10px)] min-[360px]:right-[calc(100%+12px)] sm:right-[calc(100%+14px)] text-right"
                : "left-[calc(100%+10px)] min-[360px]:left-[calc(100%+12px)] sm:left-[calc(100%+14px)] text-left"
            }`}
          >
            <p className="text-xs sm:text-[0.8125rem] font-bold font-display text-main group-hover/title:text-brand-text leading-snug transition-colors">
              {conciseLabel}
            </p>
          </Link>
        )}
      </div>
    </div>
  );
};

const areStepNodePropsEqual = (
  prev: ZiczacStepNodeProps,
  next: ZiczacStepNodeProps
): boolean => {
  return (
    prev.step.id === next.step.id &&
    prev.state === next.state &&
    prev.isSelected === next.isSelected &&
    prev.side === next.side &&
    prev.stepProgress?.completedSessions === next.stepProgress?.completedSessions &&
    prev.stepProgress?.isCompleted === next.stepProgress?.isCompleted &&
    prev.stepProgress?.totalSessions === next.stepProgress?.totalSessions
  );
};

export const MemoizedZiczacStepNode = React.memo(
  ZiczacStepNodeComponent,
  areStepNodePropsEqual
);
MemoizedZiczacStepNode.displayName = "MemoizedZiczacStepNode";

export const ZiczacStepNode: React.FC<ZiczacStepNodeProps> = Object.assign(
  function ZiczacStepNode(props: ZiczacStepNodeProps) {
    return <MemoizedZiczacStepNode {...props} />;
  },
  MemoizedZiczacStepNode
);
ZiczacStepNode.displayName = "ZiczacStepNode";
