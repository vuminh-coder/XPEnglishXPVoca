"use client";

import React from "react";
import {
  BookOpen,
  CheckCircle2,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { GrammarExercise } from "../../types/grammarTypes";

export interface GrammarResultReviewProps {
  exercises: GrammarExercise[];
  answers: Record<number, string>;
  topicName: string;
  onRetry: () => void;
  onReviewTheory: () => void;
  loading: boolean;
}

export function GrammarResultReview({
  exercises,
  answers,
  topicName,
  onRetry,
  onReviewTheory,
  loading,
}: GrammarResultReviewProps) {
  const total = exercises.length || 1;
  const correctCount = exercises.filter(
    (ex) => answers[ex.id] === ex.correctAnswer
  ).length;
  const score = Math.round((correctCount / total) * 100);
  const isMastered = score >= 60;
  const estimatedXp = correctCount * 5 + 10;

  return (
    <div className="space-y-6">
      {/* Unboxed Editorial Score Summary */}
      <div className="pb-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <span
              className={
                isMastered
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-amber-700 dark:text-amber-300"
              }
            >
              {isMastered ? "Đạt ngưỡng làm chủ chuyên đề" : "Cần ôn lại công thức"}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="text-slate-500 dark:text-slate-400 tabular-nums">
              +{estimatedXp} XP (tối đa +35 XP)
            </span>
          </div>

          <div className="flex items-baseline gap-3 flex-wrap">
            <span className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-slate-900 dark:text-white tabular-nums">
              {score}%
            </span>
            <span className="text-sm text-slate-600 dark:text-slate-400 tabular-nums">
              ({correctCount}/{exercises.length} câu đúng · {topicName})
            </span>
          </div>

          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {isMastered
              ? "Chủ điểm này đã được ghi nhận hoàn thành. Bạn có thể tạo bộ câu hỏi mới để luyện phản xạ sâu hơn."
              : "Đạt từ 60% trở lên để đánh dấu hoàn thành chủ điểm. Xem giải thích bên dưới trước khi làm lại nhé."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onReviewTheory}
            className="h-9 px-3.5 rounded-lg bg-[#f5f7fa] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0059bb]/40 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
            <span>Xem lại lý thuyết</span>
          </button>

          <button
            type="button"
            onClick={onRetry}
            disabled={loading}
            className="h-9 px-4 rounded-lg bg-[#0059bb] hover:bg-[#004696] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Làm bộ đề mới</span>
          </button>
        </div>
      </div>

      {/* Item-by-Item Answer Review */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Chi tiết từng câu hỏi
        </h3>

        <div className="border-t border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/75 dark:divide-slate-800/80">
          {exercises.map((ex, idx) => {
            const picked = answers[ex.id] || "";
            const isCorrect = picked === ex.correctAnswer;

            return (
              <div key={`${ex.id}-${idx}`} className="py-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                    <span className="text-slate-400 dark:text-slate-500 font-mono mr-2">
                      {idx + 1}.
                    </span>
                    {ex.sentence}
                  </p>

                  {isCorrect ? (
                    <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Đúng</span>
                    </span>
                  ) : (
                    <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Sai</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs pl-5">
                  <span>
                    Bạn chọn:{" "}
                    <strong
                      className={
                        isCorrect
                          ? "text-emerald-700 dark:text-emerald-300"
                          : "text-rose-700 dark:text-rose-300"
                      }
                    >
                      {picked || "Chưa chọn"}
                    </strong>
                  </span>
                  {!isCorrect && (
                    <span>
                      Đáp án chuẩn:{" "}
                      <strong className="text-emerald-700 dark:text-emerald-300">
                        {ex.correctAnswer}
                      </strong>
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pl-5">
                  {ex.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
