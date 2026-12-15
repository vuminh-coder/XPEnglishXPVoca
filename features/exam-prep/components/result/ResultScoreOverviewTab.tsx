import React from "react";
import { motion } from "framer-motion";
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
  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Radial Meter Hero Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ background: "var(--gradient-hero)" }}
        className="p-4 sm:p-6 rounded-2xl text-[var(--color-primary-contrast)] shadow-lg relative overflow-hidden border border-[var(--color-primary-contrast)]/15"
      >
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 sm:gap-6">
          {/* Left: Score Gauge */}
          <div className="flex items-center gap-4 sm:gap-5 w-full md:w-auto">
            {/* SVG Radial Gauge */}
            <div className="relative w-[5.75rem] h-[5.75rem] sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-[var(--color-primary-contrast)]/15"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  stroke="url(#scoreGradient)"
                  strokeWidth="8"
                  strokeDasharray={264}
                  strokeDashoffset={
                    264 - (264 * (examResult.accuracyPercent || 1)) / 100
                  }
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                  fill="transparent"
                />
                <defs>
                  <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: "var(--color-warning)" }} />
                    <stop offset="50%" style={{ stopColor: "var(--color-success)" }} />
                    <stop offset="100%" style={{ stopColor: "var(--color-primary-contrast)" }} />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs sm:text-sm font-black font-sans text-[var(--color-primary-contrast)]">
                  {examResult.accuracyPercent}%
                </span>
                <span className="text-[0.5rem] sm:text-[0.53125rem] uppercase tracking-wider text-[var(--color-primary-contrast)]/80 font-bold">
                  Độ chuẩn
                </span>
              </div>
            </div>

            {/* Score Numbers */}
            <div className="space-y-1 min-w-0 flex-1">
              <span className="inline-block px-2.5 py-0.5 rounded-md text-[0.5625rem] sm:text-[0.625rem] font-black uppercase tracking-wider bg-amber-tint text-amber-text border border-amber-accent/40 font-display">
                KẾT QUẢ QUY ĐỔI CHÍNH THỨC
              </span>
              <div className="text-2xl sm:text-3xl font-black font-display text-[var(--color-primary-contrast)] tracking-tight leading-tight">
                {examResult.scaledScore}{" "}
                <span className="text-sm sm:text-lg text-[var(--color-primary-contrast)]/80 font-semibold font-sans">
                  / {examResult.maxScore}
                </span>
              </div>
              <p className="text-[0.65625rem] sm:text-[0.6875rem] text-[var(--color-primary-contrast)]/90 font-medium truncate font-sans">
                Trả lời đúng{" "}
                <span className="font-bold text-[var(--color-primary-contrast)] font-mono">
                  {examResult.correctCount}/{examResult.totalQuestions}
                </span>{" "}
                câu
                <span className="hidden sm:inline">
                  {" "}• Làm bài trong{" "}
                  <span className="font-bold text-[var(--color-primary-contrast)] font-mono">
                    {formatTime(examResult.timeSpentSeconds)}
                  </span>
                </span>
              </p>
            </div>
          </div>

          {/* Subtle Separator on Mobile */}
          <div className="w-full h-px bg-[var(--color-primary-contrast)]/15 md:hidden" />

          {/* Right Sub-Skills Glass Cards & Rewards */}
          <div className="flex flex-col gap-2 sm:gap-2.5 w-full md:w-auto">
            <div className="grid grid-cols-2 gap-2 md:flex md:items-center">
              {examResult.listeningScore !== undefined && (
                <div className="md:w-44 px-3 py-2 rounded-xl bg-[var(--color-primary-contrast)]/10 backdrop-blur-md border border-[var(--color-primary-contrast)]/15 flex items-center justify-between text-[0.6875rem]">
                  <div className="flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5 text-[var(--color-primary-contrast)]" strokeWidth={1.8} />
                    <span className="font-bold text-[var(--color-primary-contrast)]">Listening</span>
                  </div>
                  <span className="font-black text-[var(--color-primary-contrast)] text-xs font-mono">
                    {examResult.listeningScore}{" "}
                    {examResult.examType.includes("IELTS") ? "/ 9.0" : "/ 495"}
                  </span>
                </div>
              )}
              {examResult.readingScore !== undefined && (
                <div className="md:w-44 px-3 py-2 rounded-xl bg-[var(--color-primary-contrast)]/10 backdrop-blur-md border border-[var(--color-primary-contrast)]/15 flex items-center justify-between text-[0.6875rem]">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[var(--color-primary-contrast)]" strokeWidth={1.8} />
                    <span className="font-bold text-[var(--color-primary-contrast)]">Reading</span>
                  </div>
                  <span className="font-black text-[var(--color-primary-contrast)] text-xs font-mono">
                    {examResult.readingScore}{" "}
                    {examResult.examType.includes("IELTS") ? "/ 9.0" : "/ 495"}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 md:flex md:items-center">
              <div className="flex-1 md:w-44 px-3 py-2 rounded-xl bg-emerald-tint border border-emerald-accent/35 text-emerald-text text-xs font-black flex items-center justify-center gap-1.5 font-mono">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.8} /> +
                {examResult.xpAwarded} XP Thưởng
              </div>
              <div className="flex-1 md:w-44 px-3 py-2 rounded-xl bg-amber-tint border border-amber-accent/40 text-amber-text text-xs font-black flex items-center justify-center gap-1.5 font-mono">
                <Award className="w-3.5 h-3.5" strokeWidth={1.8} /> +
                {examResult.coinsAwarded} Vàng Thưởng
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 4 Clean Unboxed Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-3 border-y border-theme">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-text shrink-0" strokeWidth={2} />
          <div>
            <span className="text-[0.65625rem] font-bold text-muted-theme uppercase tracking-wider block">
              Câu Làm Đúng
            </span>
            <div className="text-sm sm:text-base font-black text-emerald-text font-mono tabular-nums">
              {examResult.correctCount}{" "}
              <span className="text-xs text-muted-theme font-normal font-sans">
                / {examResult.totalQuestions}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <XCircle className="w-5 h-5 text-crimson-text shrink-0" strokeWidth={2} />
          <div>
            <span className="text-[0.65625rem] font-bold text-muted-theme uppercase tracking-wider block">
              Câu Làm Sai
            </span>
            <div className="text-sm sm:text-base font-black text-crimson-text font-mono tabular-nums">
              {examResult.incorrectCount}{" "}
              <span className="text-xs text-muted-theme font-normal font-sans">
                câu
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-sub shrink-0" strokeWidth={2} />
          <div>
            <span className="text-[0.65625rem] font-bold text-muted-theme uppercase tracking-wider block">
              Câu Bỏ Qua
            </span>
            <div className="text-sm sm:text-base font-black text-main font-mono tabular-nums">
              {examResult.skippedCount}{" "}
              <span className="text-xs text-muted-theme font-normal font-sans">
                câu
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5 text-brand-text shrink-0" strokeWidth={2} />
          <div>
            <span className="text-[0.65625rem] font-bold text-muted-theme uppercase tracking-wider block">
              Tốc Độ Trung Bình
            </span>
            <div className="text-sm sm:text-base font-black text-brand-text font-mono tabular-nums">
              {examResult.avgTimePerQuestion}s{" "}
              <span className="text-xs text-muted-theme font-normal font-sans">
                / câu
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Unboxed Part Analysis Breakdown (hairline list without nested boxes) */}
      <div className="pt-1 space-y-2">
        <div className="flex items-center justify-between pb-2">
          <h3 className="text-xs sm:text-[0.8125rem] font-bold uppercase tracking-wider text-main font-display flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-brand-text" strokeWidth={2} />
            <span>Phân Tích Độ Chính Xác Theo Từng Part</span>
          </h3>
        </div>

        <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
          {examResult.partAnalysis.map((part) => (
            <div
              key={part.partNumber}
              className="py-3 grid grid-cols-1 md:grid-cols-12 items-center gap-3 font-sans"
            >
              {/* Column 1: Grade & Title */}
              <div className="md:col-span-4 flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-16 text-[0.6875rem] font-bold font-mono uppercase shrink-0 ${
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
                <span className="text-xs font-bold text-main truncate font-display">
                  {part.partTitle}
                </span>
              </div>

              {/* Column 2: Progress Bar */}
              <div className="md:col-span-5 w-full">
                <div className="w-full h-1.5 rounded-full bg-surface-hover overflow-hidden">
                  <div
                    className={`h-full transition-all duration-700 ${
                      part.accuracyPercent >= 75
                        ? "bg-[var(--color-success)]"
                        : part.accuracyPercent >= 50
                          ? "bg-[var(--color-warning)]"
                          : "bg-[var(--color-danger)]"
                    }`}
                    style={{
                      width: `${Math.max(4, part.accuracyPercent)}%`,
                    }}
                  />
                </div>
              </div>

              {/* Column 3: Stats & Unboxed Link */}
              <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4 min-w-0">
                <span className="font-mono text-xs font-bold text-sub shrink-0 tabular-nums">
                  {part.correctCount}/{part.totalQuestions}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigateToReview(part.partNumber)}
                  className="min-h-[2.75rem] sm:min-h-0 text-brand-text hover:underline text-xs font-semibold transition-colors cursor-pointer flex items-center gap-0.5 shrink-0"
                >
                  Xem Part này <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Primary Bottom Action Button */}
      <div className="pt-2 flex items-center justify-center w-full">
        <button
          type="button"
          onClick={() => onNavigateToReview()}
          className="w-full sm:w-auto min-h-[2.75rem] sm:min-h-0 px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer font-display transition-all active:scale-95 group"
        >
          <span>Chuyển Sang Xem Lời Giải Từng Câu Chi Tiết</span>
          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}
