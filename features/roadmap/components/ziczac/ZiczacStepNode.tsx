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
    const iconClass = "w-6 h-6 sm:w-[1.625rem] sm:h-[1.625rem] stroke-[2.3]";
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
  const totalSessions = stepProgress?.totalSessions || step.totalSessions || 2;
  const completedSessions = stepProgress?.completedSessions ?? 0;
  const statusCaption = isCompleted
    ? "Đã hoàn thành"
    : isCurrent
      ? completedSessions > 0
        ? `Chặng ${step.stepNumber} · ${completedSessions}/${totalSessions} phiên`
        : `Chặng ${step.stepNumber} · Sẵn sàng`
      : `Chặng ${step.stepNumber}`;
  const statusCaptionClass = isCompleted
    ? "text-emerald-600 dark:text-emerald-400"
    : isCurrent
      ? "text-brand-text"
      : "text-muted-theme";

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
      {/* 1. DUOLINGO FLOATING BUBBLE OVER ACTIVE NODE (clears -inset-2 SVG progress ring cleanly) */}
      {isCurrent && (
        <Link
          href={targetPracticeUrl}
          onClick={handleNodeClick}
          className="absolute -top-[2.75rem] z-20 flex flex-col items-center cursor-pointer animate-bounce motion-reduce:animate-none whitespace-nowrap"
        >
          <div className="px-3 py-1 rounded-full bg-brand text-white text-xs font-bold font-display uppercase tracking-wider shadow-md shadow-[var(--color-primary-ring)] whitespace-nowrap">
            BẮT ĐẦU!
          </div>
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-[6px] border-t-[var(--color-primary)]" />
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
            className="relative w-14 h-14 min-[360px]:w-[3.75rem] min-[360px]:h-[3.75rem] sm:w-[4.25rem] sm:h-[4.25rem] rounded-full flex items-center justify-center transition-all duration-150 cursor-not-allowed bg-surface-hover text-muted-theme border-b-[5px] border-theme-strong shadow-xs active:translate-y-[2px] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300/60"
          >
            <div className="absolute inset-x-2.5 top-1.5 h-5 bg-white/20 rounded-t-full pointer-events-none" />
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
            className={`relative w-14 h-14 min-[360px]:w-[3.75rem] min-[360px]:h-[3.75rem] sm:w-[4.25rem] sm:h-[4.25rem] rounded-full flex items-center justify-center transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/40 ${
              isCompleted
                ? "bg-emerald-500 hover:bg-emerald-400 text-white border-b-[5px] border-emerald-700 shadow-md shadow-emerald-600/20 active:translate-y-[3px] active:border-b-[2px]"
                : "bg-brand hover:bg-brand-hover text-white border-b-[5px] border-brand-lip shadow-lg shadow-[var(--color-primary-ring)] active:translate-y-[3px] active:border-b-[2px] scale-[1.04]"
            }`}
          >
            {/* Specular 3D Gloss Curve on Top Half */}
            <div className="absolute inset-x-2.5 top-1.5 h-5 bg-white/20 rounded-t-full pointer-events-none" />

            {/* Icon: Luôn hiển thị biểu tượng kỹ năng tương ứng */}
            <div className="relative z-10 flex items-center justify-center">
              {getSkillIcon()}
            </div>
          </Link>
        )}

        {/* 4. Tên bài bên hông nút (Balanced font scale + mobile orphan-wrap prevention) */}
        {isLocked ? (
          <button
            type="button"
            onClick={handleLockedAttempt}
            aria-disabled="true"
            title={`Chặng ${step.stepNumber} đang khóa — Hoàn thành chặng hiện tại để mở`}
            className={`absolute top-1/2 -translate-y-1/2 z-10 cursor-not-allowed w-[4.375rem] min-[390px]:w-[4.875rem] sm:w-[12rem] select-none space-y-0.5 ${
              isLeft
                ? "right-[calc(100%+8px)] min-[390px]:right-[calc(100%+10px)] sm:right-[calc(100%+14px)] text-right"
                : "left-[calc(100%+8px)] min-[390px]:left-[calc(100%+10px)] sm:left-[calc(100%+14px)] text-left"
            }`}
          >
            <p className="text-[0.8125rem] sm:text-[0.9375rem] font-bold font-display text-sub leading-snug [text-wrap:balance]">
              {conciseLabel}
            </p>
            <p className={`hidden sm:block text-xs font-medium leading-tight tabular-nums ${statusCaptionClass}`}>
              {statusCaption}
            </p>
          </button>
        ) : (
          <Link
            href={targetPracticeUrl}
            onClick={handleNodeClick}
            title={step.title}
            className={`absolute top-1/2 -translate-y-1/2 z-10 cursor-pointer w-[4.375rem] min-[390px]:w-[4.875rem] sm:w-[12rem] select-none space-y-0.5 group/title ${
              isLeft
                ? "right-[calc(100%+8px)] min-[390px]:right-[calc(100%+10px)] sm:right-[calc(100%+14px)] text-right"
                : "left-[calc(100%+8px)] min-[390px]:left-[calc(100%+10px)] sm:left-[calc(100%+14px)] text-left"
            }`}
          >
            <p className="text-[0.8125rem] sm:text-[0.9375rem] font-bold font-display text-main group-hover/title:text-brand-text leading-snug [text-wrap:balance] transition-colors">
              {conciseLabel}
            </p>
            <p className={`hidden sm:block text-xs font-medium leading-tight tabular-nums ${statusCaptionClass}`}>
              {statusCaption}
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
