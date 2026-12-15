"use client";

import React, { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, RotateCcw } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

export interface ShadowingEvaluationWord {
  word: string;
  score?: number;
  status: "perfect" | "good" | "needs_work";
}

export interface ShadowingEvaluationData {
  overallScore?: number;
  pronunciationScore?: number;
  fluencyScore?: number;
  completenessScore?: number;
  feedback?: string;
  wordAccuracy?: ShadowingEvaluationWord[];
}

export interface ShadowingEvaluationStripProps {
  isAnalyzing: boolean;
  isRecording: boolean;
  score?: number;
  aiAnalysisResult?: ShadowingEvaluationData | null;
  autoNextSentence?: boolean;
  onRetryRecord: () => void;
  onResetSentence?: () => void;
  onPracticeWord: (word: string) => void;
}

function cleanWordDisplay(raw: string): string {
  return raw
    .replace(/^[.,/#!$%^&*;:{}=\-_`~()?"'“”‘’]+|[.,/#!$%^&*;:{}=\-_`~()?"'“”‘’]+$/g, "")
    .trim();
}

/**
 * Unboxed single-row inline evaluation strip ("đừng làm khối" grammar):
 * Compact pill on left + bold status + muted inline coaching + subtle action on right.
 * Zero outer card box, zero heavy square icon, zero slashed monospace zeros.
 */
export const ShadowingEvaluationStrip: React.FC<ShadowingEvaluationStripProps> = React.memo(
  function ShadowingEvaluationStrip({
    isAnalyzing,
    isRecording,
    score,
    aiAnalysisResult,
    autoNextSentence = true,
    onRetryRecord,
    onResetSentence,
    onPracticeWord,
  }) {
    const weakWordSummary = useMemo(() => {
      const items = aiAnalysisResult?.wordAccuracy || [];
      const seen = new Set<string>();
      const collected: string[] = [];

      for (const item of items) {
        if (item.status !== "needs_work") continue;
        const cleaned = cleanWordDisplay(item.word || "");
        if (!cleaned) continue;
        const lower = cleaned.toLowerCase();
        if (seen.has(lower)) continue;
        seen.add(lower);
        collected.push(cleaned);
      }

      return {
        shown: collected.slice(0, 3),
        remainingCount: Math.max(0, collected.length - 3),
      };
    }, [aiAnalysisResult?.wordAccuracy]);

    // Rule #1: Unboxed single-line Skeleton Shimmer (no outer card box, no spinner)
    if (isAnalyzing) {
      return (
        <div
          role="status"
          aria-label="AI đang chấm điểm phát âm"
          className="pt-2.5 mt-1 border-t border-theme flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <ShimmerBox className="h-6 w-16 rounded-full shrink-0" />
            <ShimmerBox className="h-3.5 w-48 sm:w-64 rounded-md" />
          </div>
          <span className="hidden sm:inline text-xs font-medium text-muted-theme shrink-0">
            Đang chấm điểm...
          </span>
        </div>
      );
    }

    const resolvedScore =
      score !== undefined
        ? score
        : typeof aiAnalysisResult?.overallScore === "number"
          ? aiAnalysisResult.overallScore
          : undefined;

    return (
      <AnimatePresence mode="wait">
        {resolvedScore !== undefined && !isRecording && (
          <motion.div
            key={`eval_${resolvedScore}`}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="pt-2.5 mt-1 border-t border-theme flex items-center justify-between gap-2.5 flex-wrap"
          >
            {/* Left Inline Row: [Single Soft Badge]  Bold Status  ·  Unboxed Inline Coaching */}
            <div className="flex items-center gap-2 flex-wrap min-w-0 text-xs">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold font-sans tabular-nums border shrink-0 ${
                  resolvedScore >= 80
                    ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/30"
                    : resolvedScore >= 50
                      ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/30"
                      : resolvedScore > 0
                        ? "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/30"
                        : "bg-surface-hover text-sub border-theme"
                }`}
              >
                {resolvedScore >= 80 && <Check className="w-3 h-3 stroke-[2.6]" />}
                <span>{resolvedScore} điểm</span>
              </span>

              <span className="font-bold text-main">
                {resolvedScore >= 80
                  ? "Đạt chuẩn phát âm"
                  : resolvedScore >= 50
                    ? "Gần đạt chuẩn"
                    : resolvedScore > 0
                      ? "Chưa đạt chuẩn"
                      : "Chưa nghe rõ"}
              </span>

              <span aria-hidden="true" className="text-muted-theme">
                ·
              </span>

              {resolvedScore >= 80 ? (
                <span className="text-sub font-medium">
                  <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    +15 XP
                  </span>
                  {" · "}
                  {autoNextSentence
                    ? "Tự động chuyển câu sau 5s"
                    : "Bấm Enter sang câu tiếp theo"}
                </span>
              ) : resolvedScore === 0 ? (
                <span className="text-sub font-medium">
                  Hãy đọc to và rõ vào micro để chấm điểm nhé
                </span>
              ) : weakWordSummary.shown.length > 0 ? (
                <span className="inline-flex items-center gap-1 flex-wrap text-sub font-medium">
                  <span>Cần đọc rõ:</span>
                  {weakWordSummary.shown.map((word, idx) => (
                    <React.Fragment key={word}>
                      <button
                        type="button"
                        lang="en"
                        onClick={() => onPracticeWord(word)}
                        title={`Nghe phát âm mẫu từ "${word}"`}
                        className="font-semibold text-main underline decoration-[var(--color-border-strong)] underline-offset-4 hover:text-brand-text hover:decoration-[var(--color-primary)] transition-colors cursor-pointer"
                      >
                        {word}
                      </button>
                      {idx < weakWordSummary.shown.length - 1 && (
                        <span aria-hidden="true" className="text-muted-theme">
                          ,
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                  {weakWordSummary.remainingCount > 0 && (
                    <span className="text-xs font-medium text-muted-theme tabular-nums">
                      (+{weakWordSummary.remainingCount})
                    </span>
                  )}
                </span>
              ) : (
                <span className="text-sub font-medium tabular-nums">
                  Cần đạt từ 80 điểm trở lên để qua câu
                </span>
              )}
            </div>

            {/* Right Clean Pill Action (Thu lại when < 80, Làm lại when >= 80) */}
            {resolvedScore < 80 ? (
              <button
                type="button"
                onClick={onRetryRecord}
                className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold bg-surface border border-theme text-main hover:bg-surface-hover transition-colors cursor-pointer active:scale-95 shrink-0 ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              >
                <RotateCcw className="w-3 h-3 text-brand-text" />
                <span>Thu lại</span>
              </button>
            ) : (
              onResetSentence && (
                <button
                  type="button"
                  onClick={onResetSentence}
                  aria-label="Làm lại câu này"
                  title="Xóa bản thu & làm lại câu này"
                  className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full text-xs font-semibold bg-surface border border-theme text-main hover:bg-surface-hover transition-colors cursor-pointer active:scale-95 shrink-0 ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
                >
                  <RotateCcw className="w-3 h-3 text-brand-text" />
                  <span>Làm lại</span>
                </button>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
);
