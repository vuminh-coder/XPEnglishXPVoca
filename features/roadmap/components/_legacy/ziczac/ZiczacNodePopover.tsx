"use client";

import React from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ZiczacPathStep, ZiczacStepState, ZiczacStepProgress } from "../../../types";

export interface ZiczacNodePopoverProps {
  step: ZiczacPathStep;
  state: ZiczacStepState;
  onClose?: () => void;
  onToggleComplete?: (stepId: string) => void;
  onAdvanceSession?: (stepId: string) => void;
  stepProgress?: ZiczacStepProgress;
  placement?: "top" | "bottom";
  /** Horizontal percent (33..67) so mobile popovers anchor inward instead of clipping viewport edges */
  horizontalPercent?: number;
}

/**
 * Computes mobile-safe horizontal anchoring classes so popovers on extreme S-curve
 * edges (33% or 67%) stay strictly inside narrow mobile viewports while remaining
 * centered on tablet/desktop (`sm:`+).
 */
function getPopoverAlignment(horizontalPercent: number = 50) {
  if (horizontalPercent <= 45) {
    return {
      container: "left-[-20px] sm:left-1/2 sm:-translate-x-1/2",
      caret: "left-[47px] sm:left-1/2 sm:-translate-x-1/2",
    };
  }
  if (horizontalPercent >= 55) {
    return {
      container: "right-[-20px] sm:right-auto sm:left-1/2 sm:-translate-x-1/2",
      caret: "right-[47px] sm:right-auto sm:left-1/2 sm:-translate-x-1/2",
    };
  }
  return {
    container: "left-1/2 -translate-x-1/2",
    caret: "left-1/2 -translate-x-1/2",
  };
}

/**
 * Ultra-Tactile 3D Duolingo Speech Bubble Popover
 * Thiết kế chuẩn xác: khung nổi viền đáy 3D, mũi tên đồng trục node,
 * trạng thái gọn nhẹ (Rule #18) và một nút Primary duy nhất.
 */
export const ZiczacNodePopover: React.FC<ZiczacNodePopoverProps> = ({
  step,
  state,
  placement = "top",
  horizontalPercent = 50,
}) => {
  const isCompleted = state === "COMPLETED";
  const isCurrent = state === "CURRENT";
  const isBottom = placement === "bottom";
  const align = getPopoverAlignment(horizontalPercent);

  return (
    <div
      className={`absolute ${align.container} z-50 w-[min(284px,calc(100vw-24px))] sm:w-[20.5rem] p-3.5 sm:p-4 rounded-[22px] sm:rounded-[24px] bg-white dark:bg-slate-900 border-2 border-slate-200/90 dark:border-slate-700/80 border-b-[5px] border-b-slate-300 dark:border-b-slate-800 shadow-[0_16px_36px_-8px_rgba(15,23,42,0.18),0_6px_16px_-4px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.65)] pointer-events-none select-none transition-all duration-200 ease-out animate-in fade-in zoom-in-95 ${
        isBottom ? "top-[calc(100%+14px)]" : "bottom-[calc(100%+14px)]"
      }`}
    >
      {/* 3D Specular Top Rim Highlight */}
      <div className="absolute inset-x-8 top-0.5 h-[2px] bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/25 rounded-full pointer-events-none" />

      {/* Curved Caret Pointer aligned directly to the node center */}
      {isBottom ? (
        <div
          className={`absolute -top-[10px] ${align.caret} w-[1.125rem] h-[1.125rem] bg-white dark:bg-slate-900 border-l-2 border-t-2 border-slate-200/90 dark:border-slate-700/80 rotate-45 rounded-tl-[6px] pointer-events-none`}
        />
      ) : (
        <div
          className={`absolute -bottom-[10px] ${align.caret} w-[1.125rem] h-[1.125rem] bg-white dark:bg-slate-900 border-r-2 border-b-[3.5px] border-slate-300 dark:border-slate-800 rotate-45 rounded-br-[6px] pointer-events-none`}
        />
      )}

      {/* Full Descriptive Title */}
      <h4 className="text-sm font-extrabold font-display text-slate-900 dark:text-white leading-snug tracking-tight">
        {step.title}
      </h4>

      {/* Description / Scope */}
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2 mt-1 font-sans">
        {step.checkpointReviewScope || step.description}
      </p>

      {/* Footer: Subtle flat Status Badge + Single Primary CTA Button (AGENTS.md Rule #18) */}
      <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        {isCompleted ? (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold font-display text-xs bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Đã hoàn thành</span>
          </div>
        ) : isCurrent ? (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold font-display text-xs bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 whitespace-nowrap shrink-0">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Đang học</span>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium font-display text-xs bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span>Chưa hoàn thành</span>
          </div>
        )}

        {/* Single Primary CTA */}
        <div className="relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold font-display text-xs bg-[#0059bb] text-white border-b-[3px] border-[#003d82] shadow-sm shadow-[#0059bb]/30 whitespace-nowrap shrink-0">
          <div className="absolute inset-x-2 top-0.5 h-1.5 bg-white/20 rounded-t-full pointer-events-none" />
          <span className="relative z-10">
            {isCompleted ? "Ôn tập ngay" : "Vào học ngay"}
          </span>
          <ArrowRight className="relative z-10 w-3.5 h-3.5 stroke-[2.6]" />
        </div>
      </div>
    </div>
  );
};
