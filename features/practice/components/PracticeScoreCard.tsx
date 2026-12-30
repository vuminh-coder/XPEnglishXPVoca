"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Trophy, Target, CheckCircle2, Clock, RotateCcw, ArrowRight, Zap } from "lucide-react";
import {
  XP_CHARACTERS,
  pickRandomCharacterIndex,
} from "@/features/games/data/characterRoster";
import { CompanionMascot3D } from "@/shared/components/feedback";

interface PracticeScoreCardProps {
  totalWords: number;
  totalEarnedXp: number;
  elapsedTime: number;
  formatElapsedTime: (seconds: number) => string;
  correctCount: number;
  onRestartSession: () => void;
  // Partition & Navigation
  currentPart?: number;
  totalParts?: number;
  hasNextPart?: boolean;
  nextPartNumber?: number;
  onNextPart?: () => void;
  isCheckpoint?: boolean;
  isCheckpointPassed?: boolean;
  roadmapReturnUrl?: string;
  returnLabel?: string;
  unitNumber?: number;
  characterIdx?: number;
}

export function PracticeScoreCard({
  totalWords,
  totalEarnedXp,
  elapsedTime,
  formatElapsedTime,
  correctCount,
  onRestartSession,
  currentPart,
  totalParts,
  hasNextPart,
  nextPartNumber,
  onNextPart,
  isCheckpoint,
  isCheckpointPassed = true,
  roadmapReturnUrl = "/vocabulary",
  returnLabel = "Chọn bài khác",
  unitNumber,
  characterIdx,
}: PracticeScoreCardProps) {
  const safeCorrect = Math.max(0, Math.min(totalWords, correctCount));
  const accuracyPercent =
    totalWords > 0 ? Math.round((safeCorrect / totalWords) * 100) : 0;
  const checkpointFailed = Boolean(isCheckpoint && !isCheckpointPassed);

  const [randomIdx, setRandomIdx] = useState(0);
  useEffect(() => {
    if (characterIdx === undefined) {
      setRandomIdx((prev) => pickRandomCharacterIndex(prev));
    }
  }, [characterIdx]);

  const resolvedIdx = characterIdx ?? randomIdx;
  const character = XP_CHARACTERS[resolvedIdx % XP_CHARACTERS.length] || XP_CHARACTERS[0];

  const statusEyebrow = checkpointFailed
    ? {
        icon: Target,
        colorClass: "text-crimson-text",
        text: "Chưa đạt chuẩn mở khóa (cần từ 70%)",
      }
    : isCheckpoint
    ? {
        icon: Trophy,
        colorClass: "text-emerald-text",
        text: "Vượt qua cột mốc xuất sắc",
      }
    : totalParts && totalParts > 1
    ? {
        icon: CheckCircle2,
        colorClass: "text-emerald-text",
        text: `Hoàn thành Phần ${currentPart}/${totalParts}`,
      }
    : {
        icon: CheckCircle2,
        colorClass: "text-emerald-text",
        text: "Hoàn thành buổi ôn tập",
      };
  const StatusIcon = statusEyebrow.icon;

  const summaryMetrics = [
    {
      key: "xp",
      label: "XP thưởng",
      value: `+${totalEarnedXp}`,
      icon: Zap,
      iconClass: "text-amber-text",
      valueClass: "text-amber-text",
    },
    {
      key: "accuracy",
      label: "Ghi nhớ",
      value: `${accuracyPercent}%`,
      icon: CheckCircle2,
      iconClass: checkpointFailed ? "text-crimson-text" : "text-emerald-text",
      valueClass: checkpointFailed ? "text-crimson-text" : "text-emerald-text",
    },
    {
      key: "time",
      label: "Thời gian",
      value: formatElapsedTime(elapsedTime),
      icon: Clock,
      iconClass: "text-brand-text",
      valueClass: "text-main",
    },
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="flex-1 flex flex-col items-center justify-center py-4 sm:py-6 px-2 gap-6 sm:gap-7 max-w-lg mx-auto w-full min-h-0 select-none"
    >
      {/* 1. Companion Character (preserved) & Unboxed Editorial Headline */}
      <div className="flex flex-col items-center justify-center text-center space-y-3 w-full">
        <CompanionMascot3D
          characterId={character.id}
          name={character.name}
          action={
            checkpointFailed
              ? "encourage"
              : accuracyPercent >= 80
              ? "achievement"
              : "celebrating"
          }
          size="lg"
        />

        <div className="space-y-1.5">
          <p className={`inline-flex items-center justify-center gap-1.5 text-xs font-semibold ${statusEyebrow.colorClass}`}>
            <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{statusEyebrow.text}</span>
          </p>
          <h2 className="text-xl sm:text-[1.625rem] font-bold font-display text-main tracking-tight leading-snug">
            {checkpointFailed
              ? `Cố lên! Cần thêm điểm${unitNumber ? ` cho Unit ${unitNumber}` : ""}`
              : isCheckpoint
              ? "Đạt chuẩn cột mốc Unit!"
              : "Tổng Kết Buổi Luyện Tập!"}
          </h2>
          <p className="text-sm font-normal text-sub leading-relaxed max-w-md mx-auto">
            {checkpointFailed
              ? `Bạn trả lời đúng ${safeCorrect}/${totalWords} câu (${accuracyPercent}%). Hãy đạt từ 70% trở lên để mở khóa Unit tiếp theo!`
              : isCheckpoint
              ? `Bạn đã hoàn thành bài thi tổng hợp ${totalWords} câu hỏi với kết quả ấn tượng!`
              : `Bạn đã ôn tập trọn vẹn ${totalWords} từ vựng với kết quả ấn tượng!`}
          </p>
        </div>
      </div>

      {/* 2. Dashboard-style Borderless Hairline Metrics Strip (separate open section, zero pastel boxes) */}
      <div
        data-testid="practice-score-metrics"
        className="w-full grid grid-cols-3 border-y border-theme divide-x divide-[var(--xp-border)] py-3.5 sm:py-4"
      >
        {summaryMetrics.map((metric) => {
          const MetricIcon = metric.icon;
          return (
            <div
              key={metric.key}
              className="px-2 sm:px-4 flex flex-col items-center justify-center text-center space-y-1 min-w-0"
            >
              <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-sub">
                <MetricIcon className={`w-3.5 h-3.5 shrink-0 ${metric.iconClass}`} aria-hidden="true" />
                <span className="truncate">{metric.label}</span>
              </div>
              <p className={`text-xl sm:text-2xl font-bold font-display tabular-nums leading-tight ${metric.valueClass}`}>
                {metric.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* 3. Action Buttons Row (Single Primary CTA - AGENTS.md Rule 18) */}
      <div className="flex flex-col-reverse sm:flex-row items-center gap-3.5 sm:gap-6 pt-1 w-full">
        {checkpointFailed ? (
          <>
            <Link
              href={roadmapReturnUrl}
              className="w-full sm:flex-1 h-11 px-5 rounded-full border border-theme bg-surface-input hover:bg-surface hover:border-theme-strong text-main text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
            >
              <span>Quay về lộ trình</span>
            </Link>
            <button
              type="button"
              onClick={onRestartSession}
              className="w-full sm:flex-1 h-11 px-6 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              <span>Thi lại cột mốc</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onRestartSession}
              className="w-full sm:flex-1 h-11 px-5 rounded-full border border-theme bg-surface-input hover:bg-surface hover:border-theme-strong text-main text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              <span>{totalParts && totalParts > 1 ? "Luyện lại phần này" : "Luyện lại bài này"}</span>
            </button>

            {hasNextPart && onNextPart ? (
              <button
                type="button"
                onClick={onNextPart}
                className="w-full sm:flex-1 h-11 px-6 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
              >
                <span>Sang Phần {nextPartNumber}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              </button>
            ) : (
              <Link
                href={roadmapReturnUrl}
                className="w-full sm:flex-1 h-11 px-6 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
              >
                <span>{returnLabel}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              </Link>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
