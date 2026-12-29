"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Target, CheckCircle2, Clock, RotateCcw, ArrowRight, Zap } from "lucide-react";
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

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className="flex-1 flex flex-col items-center justify-center py-3 sm:py-6 gap-3 sm:gap-4 min-h-0 select-none"
    >
      {/* 1. Companion 3D Mascot (Giữ nguyên mô hình 3D & thanh tiến độ phía trên) */}
      <div className="shrink-0 flex justify-center">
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
      </div>

      {/* 2. Dashboard-Style Unified Summary Sheet (Hairline metrics + Single Primary CTA) */}
      <div
        data-testid="practice-summary-sheet"
        className="w-full max-w-lg mx-auto rounded-2xl bg-surface border border-theme-strong shadow-[var(--shadow-card)] overflow-hidden text-left divide-y divide-[var(--xp-border)]"
      >
        {/* Sheet Header: Eyebrow Status + Calm Editorial Headline */}
        <div className="p-4 sm:p-6 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
                checkpointFailed ? "text-crimson-text" : "text-emerald-text"
              }`}
            >
              {checkpointFailed && <Target className="w-3.5 h-3.5 shrink-0" />}
              <span>
                {checkpointFailed
                  ? "Chưa đạt chuẩn mở khóa"
                  : isCheckpoint
                  ? `Vượt qua cột mốc${unitNumber ? ` Unit ${unitNumber}` : ""}`
                  : totalParts && totalParts > 1
                  ? `Hoàn thành Phần ${currentPart}/${totalParts}`
                  : "Hoàn thành buổi luyện tập"}
              </span>
            </span>

            <span className="font-medium text-sub tabular-nums whitespace-nowrap">
              {checkpointFailed
                ? "Cần đạt từ 70%"
                : `${safeCorrect}/${totalWords} từ vựng`}
            </span>
          </div>

          <h2 className="text-lg sm:text-[1.375rem] font-bold font-display text-main tracking-tight leading-[1.3]">
            {checkpointFailed
              ? `Cố lên, cần thêm điểm${unitNumber ? ` cho Unit ${unitNumber}` : ""}`
              : isCheckpoint
              ? `Đạt chuẩn cột mốc${unitNumber ? ` Unit ${unitNumber}` : ""}`
              : "Tổng kết buổi luyện tập"}
          </h2>

          <p className="text-sm font-normal text-sub leading-relaxed">
            {checkpointFailed
              ? `Bạn trả lời đúng ${safeCorrect}/${totalWords} câu (${accuracyPercent}%). Hãy đạt từ 70% trở lên để mở khóa Unit tiếp theo.`
              : isCheckpoint
              ? `Bạn đã hoàn thành bài thi tổng hợp ${totalWords} câu hỏi với kết quả ấn tượng.`
              : `Bạn đã ôn tập trọn vẹn ${totalWords} từ vựng với kết quả ấn tượng.`}
          </p>
        </div>

        {/* Hairline Metric Strip (Matches DashboardHeroGreeting unboxed stat dividers) */}
        <div className="grid grid-cols-3 divide-x divide-[var(--xp-border)] bg-canvas-subtle/50">
          <div className="px-3 py-3.5 sm:px-5 sm:py-4 text-center space-y-0.5">
            <div className="inline-flex items-center justify-center gap-1 text-xs font-medium text-sub">
              <Zap className="w-3.5 h-3.5 text-amber-text shrink-0" />
              <span>XP thưởng</span>
            </div>
            <p className="text-lg sm:text-xl font-bold font-display text-main tabular-nums">
              +{totalEarnedXp}
            </p>
          </div>

          <div className="px-3 py-3.5 sm:px-5 sm:py-4 text-center space-y-0.5">
            <div className="inline-flex items-center justify-center gap-1 text-xs font-medium text-sub">
              <CheckCircle2
                className={`w-3.5 h-3.5 shrink-0 ${
                  checkpointFailed ? "text-crimson-text" : "text-emerald-text"
                }`}
              />
              <span>Ghi nhớ</span>
            </div>
            <p
              className={`text-lg sm:text-xl font-bold font-display tabular-nums ${
                checkpointFailed ? "text-crimson-text" : "text-emerald-text"
              }`}
            >
              {accuracyPercent}%
            </p>
          </div>

          <div className="px-3 py-3.5 sm:px-5 sm:py-4 text-center space-y-0.5">
            <div className="inline-flex items-center justify-center gap-1 text-xs font-medium text-sub">
              <Clock className="w-3.5 h-3.5 text-brand-text shrink-0" />
              <span>Thời gian</span>
            </div>
            <p className="text-lg sm:text-xl font-bold font-mono text-main tabular-nums">
              {formatElapsedTime(elapsedTime)}
            </p>
          </div>
        </div>

        {/* Clean Action Footer (Title Case, Secondary + Single Primary CTA — Rule 18) */}
        <div className="px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5 sm:gap-3 bg-surface">
          {checkpointFailed ? (
            <>
              <Link
                href={roadmapReturnUrl}
                className="w-full sm:w-auto h-10 px-4 rounded-full border border-theme bg-surface-input hover:bg-surface-hover text-main text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
              >
                <span>Quay về lộ trình</span>
              </Link>
              <button
                type="button"
                onClick={onRestartSession}
                className="w-full sm:w-auto h-10 px-6 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" />
                <span>Thi lại cột mốc</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onRestartSession}
                className="w-full sm:w-auto h-10 px-4 rounded-full border border-theme bg-surface-input hover:bg-surface-hover text-main text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" />
                <span>{totalParts && totalParts > 1 ? "Luyện lại phần này" : "Luyện lại bài này"}</span>
              </button>

              {hasNextPart && onNextPart ? (
                <button
                  type="button"
                  onClick={onNextPart}
                  className="w-full sm:w-auto sm:min-w-[10.5rem] h-10 px-6 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
                >
                  <span>Sang Phần {nextPartNumber}</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.3]" />
                </button>
              ) : (
                <Link
                  href={roadmapReturnUrl}
                  className="w-full sm:w-auto sm:min-w-[10.5rem] h-10 px-6 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] transition-colors whitespace-nowrap"
                >
                  <span>{returnLabel}</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.3]" />
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
