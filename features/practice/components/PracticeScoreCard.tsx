"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Trophy, Target, CheckCircle2, Clock, RotateCcw, ArrowRight, Zap, Sparkles } from "lucide-react";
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
      className="flex-1 flex flex-col justify-between py-2 sm:py-4 gap-4 min-h-0 select-none"
    >
      {/* 1. Companion Character & Victory Headline */}
      <div className="flex flex-col items-center justify-center text-center space-y-2 pt-2">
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

        <div className="space-y-1">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-black uppercase tracking-wider shadow-2xs ${
              checkpointFailed
                ? "bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300"
                : "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
            }`}
          >
            {checkpointFailed ? <Target className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>
              {checkpointFailed
                ? "Chưa Đạt Chuẩn Mở Khóa (Cần >= 70%)"
                : isCheckpoint
                ? "Vượt Qua Cột Mốc Xuất Sắc"
                : totalParts && totalParts > 1
                ? `Hoàn Thành Phần ${currentPart}/${totalParts}`
                : "Hoàn Thành Xuất Sắc"}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900 dark:text-white tracking-tight">
            {checkpointFailed
              ? `Cố Lên! Cần Thêm Điểm${unitNumber ? ` Cho Unit ${unitNumber}` : ""}`
              : isCheckpoint
              ? "Đạt Chuẩn Cột Mốc Unit!"
              : "Tổng Kết Buổi Luyện Tập!"}
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
            {checkpointFailed
              ? `Bạn trả lời đúng ${safeCorrect}/${totalWords} câu (${accuracyPercent}%). Hãy đạt từ 70% trở lên để mở khóa Unit tiếp theo!`
              : isCheckpoint
              ? `Bạn đã hoàn thành bài thi tổng hợp ${totalWords} câu hỏi với kết quả ấn tượng!`
              : `Bạn đã ôn tập trọn vẹn ${totalWords} từ vựng với kết quả ấn tượng!`}
          </p>
        </div>
      </div>

      {/* 2. Key Metrics Grid (Flat 2D cards with crisp 1px border — zero 3D bottom ledge) */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4 max-w-xl mx-auto w-full">
        {/* XP Earned */}
        <div className="p-3 sm:p-4 rounded-2xl bg-amber-50/75 dark:bg-amber-950/35 border border-amber-200/80 dark:border-amber-800/70 text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-amber-700 dark:text-amber-300 text-xs font-bold">
            <Zap className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span>XP Thưởng</span>
          </div>
          <p className="text-xl sm:text-2xl font-black font-display text-amber-900 dark:text-amber-100 tabular-nums">
            +{totalEarnedXp}
          </p>
        </div>

        {/* Accuracy */}
        <div className="p-3 sm:p-4 rounded-2xl bg-emerald-50/75 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/70 text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Ghi nhớ</span>
          </div>
          <p className="text-xl sm:text-2xl font-black font-display text-emerald-900 dark:text-emerald-100 tabular-nums">
            {accuracyPercent}%
          </p>
        </div>

        {/* Elapsed Time */}
        <div className="p-3 sm:p-4 rounded-2xl bg-brand-tint border border-brand-subtle text-center space-y-1">
          <div className="flex items-center justify-center gap-1 text-brand-text text-xs font-bold">
            <Clock className="w-4 h-4" />
            <span>Thời gian</span>
          </div>
          <p className="text-xl sm:text-2xl font-black font-mono text-main tabular-nums">
            {formatElapsedTime(elapsedTime)}
          </p>
        </div>
      </div>

      {/* 3. Action Buttons Row (Flat Single Primary CTA - AGENTS.md Rule 18) */}
      <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 max-w-xl mx-auto w-full pt-2">
        {checkpointFailed ? (
          <>
            <Link
              href={roadmapReturnUrl}
              className="w-full sm:flex-1 h-11 rounded-full border border-theme bg-surface-input hover:bg-surface text-main text-sm font-bold font-display uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
            >
              <span>Quay về Lộ trình</span>
            </Link>
            <button
              type="button"
              onClick={onRestartSession}
              className="w-full sm:flex-1 h-11 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-black font-display uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.4]" />
              <span>Thi lại Cột mốc</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onRestartSession}
              className="w-full sm:flex-1 h-11 rounded-full border border-theme bg-surface-input hover:bg-surface text-main text-sm font-bold font-display uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.2]" />
              <span>{totalParts && totalParts > 1 ? "Luyện lại phần này" : "Luyện lại bài này"}</span>
            </button>

            {hasNextPart && onNextPart ? (
              <button
                type="button"
                onClick={onNextPart}
                className="w-full sm:flex-1 h-11 rounded-full bg-brand hover:bg-brand-hover text-white text-sm font-black font-display uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
              >
                <span>Sang Phần {nextPartNumber}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            ) : (
              <Link
                href={roadmapReturnUrl}
                className="w-full sm:flex-1 h-11 rounded-full bg-brand hover:bg-brand-hover text-white text-sm font-black font-display uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition-all"
              >
                <span>{returnLabel}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </Link>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
