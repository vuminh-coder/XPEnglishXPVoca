import React from "react";
import {
  Headphones,
  BookOpen,
  Sparkles,
  Award,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  TrendingUp,
  ChevronRight,
} from "lucide-react";
import { ExamResultSummary } from "@/features/exam-prep/utils/examScoringEngine";

export interface ResultScoreOverviewTabProps {
  examResult: ExamResultSummary;
  formatTime: (sec: number) => string;
  onNavigateToReview: (partNumber?: number) => void;
}

export function ResultScoreOverviewTab({
  examResult,
  formatTime,
  onNavigateToReview,
}: ResultScoreOverviewTabProps) {
  const ringCircumference = 264;
  const accuracy = Math.max(0, Math.min(100, examResult.accuracyPercent || 0));

  return (
    <div className="space-y-5">
      {/* Primary Folio Score Summary Sheet (Flat paper surface + hairline split, zero AI gradients or frosted pills) */}
      <div className="rounded-2xl bg-surface border border-theme grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--xp-border)]">
        {/* Left: Clean Radial Accuracy Gauge & Official Score */}
        <div className="lg:col-span-8 p-5 sm:p-6 flex items-center gap-5 sm:gap-6">
          <div className="relative w-24 h-24 sm:w-[6.5rem] sm:h-[6.5rem] shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="var(--color-border)"
                strokeWidth="7"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="var(--color-primary)"
                strokeWidth="7"
                strokeDasharray={ringCircumference}
                strokeDashoffset={
                  ringCircumference - (ringCircumference * Math.max(2, accuracy)) / 100
                }
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
                fill="transparent"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span className="text-base sm:text-lg font-bold font-sans text-main leading-none tabular-nums">
                {examResult.accuracyPercent}%
              </span>
              <span className="text-[0.6875rem] text-sub font-semibold mt-1 leading-none">
                Độ chuẩn
              </span>
            </div>
          </div>

          <div className="space-y-1.5 min-w-0 flex-1">
            <span className="block text-xs font-semibold text-brand-text font-sans">
              Kết quả quy đổi chính thức
            </span>
            <div className="text-3xl sm:text-4xl font-bold font-display text-main tracking-tight leading-none tabular-nums">
              {examResult.scaledScore}{" "}
              <span className="text-base sm:text-lg text-sub font-semibold font-sans">
                / {examResult.maxScore}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-sub font-sans tabular-nums">
              Trả lời đúng{" "}
              <strong className="font-semibold text-main">
                {examResult.correctCount}/{examResult.totalQuestions}
              </strong>{" "}
              câu
              <span className="hidden sm:inline">
                , hoàn thành trong{" "}
                <strong className="font-semibold text-main">
                  {formatTime(examResult.timeSpentSeconds)}
                </strong>
              </span>
            </p>
          </div>
        </div>

        {/* Right: Unboxed Skill Subscores & Rewards */}
        <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-center gap-3.5">
          {(examResult.listeningScore !== undefined ||
            examResult.readingScore !== undefined) && (
            <div className="grid grid-cols-2 gap-4">
              {examResult.listeningScore !== undefined && (
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-sub">
                    <Headphones className="w-3.5 h-3.5 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
                    <span>Listening</span>
                  </div>
                  <div className="text-base font-bold text-main tabular-nums font-sans">
                    {examResult.listeningScore}{" "}
                    <span className="text-xs font-normal text-sub">
                      {examResult.examType.includes("IELTS") ? "/ 9.0" : "/ 495"}
                    </span>
                  </div>
                </div>
              )}

              {examResult.readingScore !== undefined && (
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-sub">
                    <BookOpen className="w-3.5 h-3.5 text-emerald-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
                    <span>Reading</span>
                  </div>
                  <div className="text-base font-bold text-main tabular-nums font-sans">
                    {examResult.readingScore}{" "}
                    <span className="text-xs font-normal text-sub">
                      {examResult.examType.includes("IELTS") ? "/ 9.0" : "/ 495"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="pt-3 border-t border-theme flex items-center justify-between gap-4 text-xs font-semibold tabular-nums font-sans">
            <span className="inline-flex items-center gap-1.5 text-emerald-text">
              <Sparkles className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>+{examResult.xpAwarded} XP thưởng</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-text">
              <Award className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
              <span>+{examResult.coinsAwarded} Vàng thưởng</span>
            </span>
          </div>
        </div>
      </div>

      {/* Unboxed Horizontal Metrics Strip (Matching DashboardHeroGreeting hairline rhythm) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-0 py-3.5 border-y border-theme lg:divide-x lg:divide-[var(--xp-border)]">
        <div className="flex items-center gap-3 px-1 lg:px-5 first:lg:pl-0">
          <CheckCircle2 className="w-4 h-4 text-emerald-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
          <div className="min-w-0">
            <span className="text-xs font-medium text-sub block">
              Câu làm đúng
            </span>
            <div className="text-base font-bold text-main font-sans tabular-nums">
              {examResult.correctCount}{" "}
              <span className="text-xs text-sub font-normal">
                / {examResult.totalQuestions}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-1 lg:px-5">
          <XCircle className="w-4 h-4 text-crimson-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
          <div className="min-w-0">
            <span className="text-xs font-medium text-sub block">
              Câu làm sai
            </span>
            <div className="text-base font-bold text-crimson-text font-sans tabular-nums">
              {examResult.incorrectCount}{" "}
              <span className="text-xs text-sub font-normal">
                câu
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-1 lg:px-5">
          <AlertCircle className="w-4 h-4 text-sub shrink-0" strokeWidth={1.85} aria-hidden="true" />
          <div className="min-w-0">
            <span className="text-xs font-medium text-sub block">
              Câu bỏ qua
            </span>
            <div className="text-base font-bold text-main font-sans tabular-nums">
              {examResult.skippedCount}{" "}
              <span className="text-xs text-sub font-normal">
                câu
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-1 lg:px-5">
          <Clock className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
          <div className="min-w-0">
            <span className="text-xs font-medium text-sub block">
              Tốc độ trung bình
            </span>
            <div className="text-base font-bold text-brand-text font-sans tabular-nums">
              {examResult.avgTimePerQuestion}s{" "}
              <span className="text-xs text-sub font-normal">
                / câu
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Unboxed Part Analysis Breakdown (Hairline rows without nested boxes) */}
      <div className="pt-1 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-main font-display flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-text" strokeWidth={1.85} aria-hidden="true" />
            <span>Phân tích độ chính xác theo từng Part</span>
          </h2>
        </div>

        <div className="divide-y divide-[var(--xp-border)] border-y border-theme">
          {examResult.partAnalysis.map((part) => (
            <div
              key={part.partNumber}
              className="py-3 grid grid-cols-1 md:grid-cols-12 items-center gap-3 font-sans"
            >
              <div className="md:col-span-4 flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-16 text-xs font-bold font-sans tabular-nums shrink-0 ${
                    part.grade === "A+" || part.grade === "A"
                      ? "text-emerald-text"
                      : part.grade === "B"
                        ? "text-brand-text"
                        : part.grade === "C"
                          ? "text-amber-text"
                          : "text-crimson-text"
                  }`}
                >
                  Grade {part.grade}
                </span>
                <span className="text-xs sm:text-sm font-semibold text-main truncate">
                  {part.partTitle}
                </span>
              </div>

              <div className="md:col-span-5 w-full">
                <div className="w-full h-1.5 rounded-full bg-canvas-subtle overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      part.accuracyPercent >= 75
                        ? "bg-emerald-accent"
                        : part.accuracyPercent >= 50
                          ? "bg-amber-accent"
                          : "bg-crimson-accent"
                    }`}
                    style={{
                      width: `${Math.max(4, part.accuracyPercent)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4 min-w-0">
                <span className="font-sans text-xs font-semibold text-sub shrink-0 tabular-nums">
                  {part.correctCount}/{part.totalQuestions}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateToReview(part.partNumber)}
                  className="text-brand-text hover:underline text-xs font-semibold transition-colors cursor-pointer flex items-center gap-0.5 shrink-0"
                >
                  <span>Xem Part này</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Single Primary CTA */}
      <div className="pt-2 flex items-center justify-center w-full">
        <button
          type="button"
          onClick={() => onNavigateToReview()}
          className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold flex items-center justify-center gap-2 cursor-pointer font-sans transition-colors group"
        >
          <span>Chuyển sang xem lời giải từng câu chi tiết</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
