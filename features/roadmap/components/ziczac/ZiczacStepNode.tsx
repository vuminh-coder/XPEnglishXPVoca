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

/**
 * Calculates dynamic practice URL based on session progress for multi-session steps (e.g. part 1 vs part 2)
 */
export function getStepPracticeUrl(
  step: ZiczacPathStep,
  stepProgress?: ZiczacStepProgress,
  isCompleted?: boolean
): string {
  let url = step.practicePath;
  if (stepProgress && stepProgress.completedSessions > 0 && !isCompleted) {
    const nextPart = Math.min(stepProgress.completedSessions + 1, step.totalSessions || 2);
    if (url.includes("part=")) {
      url = url.replace(/part=\d+/, `part=${nextPart}`);
    } else if (
      url.includes("/study/word-link") ||
      url.includes("/study/sentence-builder") ||
      url.includes("/study/practice")
    ) {
      const separator = url.includes("?") ? "&" : "?";
      url = `${url}${separator}part=${nextPart}&totalParts=${step.totalSessions || 2}`;
    }
  }
  return url;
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
      {/* 1. DUOLINGO FLOATING BUBBLE OVER ACTIVE NODE */}
      {isCurrent && (
        <Link
          href={targetPracticeUrl}
          onClick={handleNodeClick}
          className="absolute -top-9 z-20 flex flex-col items-center cursor-pointer animate-bounce motion-reduce:animate-none whitespace-nowrap"
        >
          <div className="px-3 py-1 rounded-xl bg-[#0059bb] text-white text-xs font-bold font-display uppercase tracking-wider shadow-md shadow-[#0059bb]/30 whitespace-nowrap">
            BẮT ĐẦU!
          </div>
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-6 border-t-[#0059bb]" />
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
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeWidth="6"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="46"
                className="stroke-[#0059bb] dark:stroke-sky-400 transition-all duration-500 ease-out"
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
            className="relative w-18 h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-150 cursor-not-allowed bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-b-[6px] border-slate-300 dark:border-slate-700 shadow-xs active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/60"
          >
            <div className="absolute inset-x-3 top-1.5 h-6 bg-white/20 rounded-t-full pointer-events-none" />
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
            className={`relative w-18 h-18 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0059bb]/40 ${
              isCompleted
                ? "bg-emerald-500 hover:bg-emerald-400 text-white border-b-[6px] border-emerald-700 shadow-md shadow-emerald-600/20 active:translate-y-[4px] active:border-b-[2px]"
                : "bg-[#0059bb] hover:bg-blue-600 text-white border-b-[6px] border-[#003d82] shadow-lg shadow-[#0059bb]/30 active:translate-y-[4px] active:border-b-[2px] scale-105"
            }`}
          >
            {/* Specular 3D Gloss Curve on Top Half */}
            <div className="absolute inset-x-3 top-1.5 h-6 bg-white/20 rounded-t-full pointer-events-none" />

            {/* Icon: Luôn hiển thị biểu tượng kỹ năng tương ứng */}
            <div className="relative z-10 flex items-center justify-center">
              {getSkillIcon()}
            </div>
          </Link>
        )}

        {/* 4. Tên bài bên hông nút (Bên width ngắn hơn: Phải hoặc Trái, an toàn biên từ 360px+) */}
        {isLocked ? (
          <button
            type="button"
            onClick={handleLockedAttempt}
            aria-disabled="true"
            title={`Chặng ${step.stepNumber} đang khóa — Hoàn thành chặng hiện tại để mở`}
            className={`absolute top-1/2 -translate-y-1/2 z-10 cursor-not-allowed w-[74px] sm:w-[176px] select-none ${
              isLeft
                ? "right-[calc(100%+6px)] sm:right-[calc(100%+12px)] text-right"
                : "left-[calc(100%+6px)] sm:left-[calc(100%+12px)] text-left"
            }`}
          >
            <p className="text-xs sm:text-[13px] font-bold font-display text-slate-400 dark:text-slate-500 leading-snug">
              {conciseLabel}
            </p>
          </button>
        ) : (
          <Link
            href={targetPracticeUrl}
            onClick={handleNodeClick}
            title={step.title}
            className={`absolute top-1/2 -translate-y-1/2 z-10 cursor-pointer w-[74px] sm:w-[176px] select-none group/title ${
              isLeft
                ? "right-[calc(100%+6px)] sm:right-[calc(100%+12px)] text-right"
                : "left-[calc(100%+6px)] sm:left-[calc(100%+12px)] text-left"
            }`}
          >
            <p className="text-xs sm:text-[13px] font-bold font-display text-slate-800 dark:text-slate-200 group-hover/title:text-[#0059bb] dark:group-hover/title:text-sky-400 leading-snug transition-colors">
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
