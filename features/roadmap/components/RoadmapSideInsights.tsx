"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Lightbulb, Lock, Sparkles, Trophy } from "lucide-react";
import { ZiczacPathStep, ZiczacStepProgress } from "../types";
import { getConciseStepLabel } from "../utils/roadmapStepLabel";
import { getStepPracticeUrl } from "../utils/roadmapNavigation";

export interface RoadmapMilestoneInsightProps {
  nextCheckpointStep?: ZiczacPathStep;
  stepsUntilNextCheckpoint: number;
  unitCompletedCount: number;
  unitTotalCount: number;
  isCheckpointUnlocked: boolean;
}

/**
 * Quiet unboxed panel summarizing the upcoming unit milestone checkpoint (Desktop Sticky Desk).
 */
export const RoadmapMilestoneInsight = React.memo(function RoadmapMilestoneInsight({
  nextCheckpointStep,
  stepsUntilNextCheckpoint,
  unitCompletedCount,
  unitTotalCount,
  isCheckpointUnlocked,
}: RoadmapMilestoneInsightProps) {
  if (!nextCheckpointStep) {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-emerald-text">
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-main">Đã chinh phục đủ 24 cột mốc</h3>
        </div>
        <p className="text-xs text-sub leading-relaxed">
          Bạn đã hoàn thành toàn bộ hệ thống kiểm tra tổng hợp. Có thể mở lại bất kỳ chặng nào để ôn luyện thêm.
        </p>
      </div>
    );
  }

  const checkpointUrl = getStepPracticeUrl(nextCheckpointStep, undefined, false);
  const unitPercent = Math.round((unitCompletedCount / Math.max(1, unitTotalCount)) * 100);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Trophy className="w-4 h-4 text-amber-text shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-main truncate">Cột mốc đánh giá kế tiếp</h3>
        </div>
        <span className="text-xs font-semibold text-amber-text tabular-nums shrink-0">
          Unit {nextCheckpointStep.unitNumber}
        </span>
      </div>

      <div className="space-y-1">
        <p className="text-sm font-bold text-main font-display leading-snug">
          {nextCheckpointStep.title}
        </p>
        {nextCheckpointStep.checkpointReviewScope && (
          <p className="text-xs text-sub leading-relaxed line-clamp-2">
            {nextCheckpointStep.checkpointReviewScope}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs text-sub tabular-nums">
          <span>
            Hoàn thành Unit {nextCheckpointStep.unitNumber}:{" "}
            <strong className="font-semibold text-main">
              {unitCompletedCount}/{unitTotalCount} chặng
            </strong>
          </span>
          <span className="font-semibold text-amber-text">
            +{nextCheckpointStep.xpReward} XP · +{nextCheckpointStep.coinsReward} Vàng
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={unitPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Tiến độ mở khóa cột mốc Unit ${nextCheckpointStep.unitNumber}`}
          className="h-1.5 rounded-full bg-canvas-subtle overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-amber-accent transition-all duration-300"
            style={{ width: `${unitPercent}%` }}
          />
        </div>
      </div>

      {isCheckpointUnlocked ? (
        <Link
          href={checkpointUrl}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text hover:underline"
        >
          <span>Vào bài thi thử tổng hợp</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      ) : (
        <p className="text-xs text-sub tabular-nums">
          Hoàn thành thêm <strong className="font-semibold text-main">{stepsUntilNextCheckpoint} chặng</strong> để mở khóa cột mốc này.
        </p>
      )}
    </div>
  );
});

export interface RoadmapSelectedStepInsightProps {
  step: ZiczacPathStep;
  stepProgress?: ZiczacStepProgress;
  isCompleted: boolean;
  isLocked: boolean;
}

/**
 * Quiet unboxed panel showing learning tips & quick action for whichever node is selected on the map.
 */
export const RoadmapSelectedStepInsight = React.memo(function RoadmapSelectedStepInsight({
  step,
  stepProgress,
  isCompleted,
  isLocked,
}: RoadmapSelectedStepInsightProps) {
  const conciseLabel = getConciseStepLabel(step);
  const practiceUrl = getStepPracticeUrl(step, stepProgress, isCompleted);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Lightbulb className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-main truncate">Chi tiết chặng đang chọn</h3>
        </div>
        {isCompleted ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-text shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Đã xong</span>
          </span>
        ) : isLocked ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-theme shrink-0">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Chưa mở</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text shrink-0">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Đang học</span>
          </span>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-xs font-semibold text-sub tabular-nums">
          Chặng {step.stepNumber} · Unit {step.unitNumber} · {conciseLabel}
        </p>
        <p className="text-sm font-bold text-main font-display leading-snug">{step.title}</p>
        <p className="text-xs text-sub leading-relaxed">{step.description}</p>
      </div>

      {step.tips && step.tips.length > 0 && (
        <ul className="space-y-1.5 text-xs text-sub leading-relaxed pt-1 border-t border-theme">
          {step.tips.slice(0, 2).map((tip, idx) => (
            <li key={`tip-${idx}`} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand mt-1.5 shrink-0" aria-hidden="true" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      )}

      {!isLocked && (
        <div className="pt-0.5">
          <Link
            href={practiceUrl}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-input hover:bg-surface border border-theme hover:border-theme-strong text-xs font-semibold text-main transition-colors"
          >
            <span>{isCompleted ? "Ôn luyện lại chặng này" : "Mở phòng luyện tập"}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-sub" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
});
