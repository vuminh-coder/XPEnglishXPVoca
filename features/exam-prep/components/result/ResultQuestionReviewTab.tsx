import React, { useId } from "react";
import {
  Layers,
  ListFilter,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Star,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Pause,
  Play,
  Check,
  Copy,
  Sparkles,
  RefreshCw,
  Brain,
} from "lucide-react";
import { ExamQuestion } from "@/features/exam-prep/data/exam-papers/types";
import { ExamResultSummary } from "@/features/exam-prep/utils/examScoringEngine";
import { FormattedExplanation } from "../FormattedExplanation";

export interface ResultQuestionReviewTabProps {
  examResult: ExamResultSummary;
  selectedReviewQIndex: number;
  setSelectedReviewQIndex: React.Dispatch<React.SetStateAction<number>>;
  reviewFilter: "ALL" | "CORRECT" | "INCORRECT" | "SKIPPED" | "FLAGGED";
  setReviewFilter: (filter: "ALL" | "CORRECT" | "INCORRECT" | "SKIPPED" | "FLAGGED") => void;
  reviewPartFilter: number | "ALL";
  setReviewPartFilter: (part: number | "ALL") => void;
  showReviewTranscript: boolean;
  setShowReviewTranscript: React.Dispatch<React.SetStateAction<boolean>>;
  playingAudioId: string | null;
  onPlayReviewAudio: (audioUrl: string, qId: string) => void;
  onCopyTranscript: () => void;
  copiedTranscript: boolean;
  aiExplainMap: Record<string, { loading: boolean; data?: any; error?: string }>;
  onRequestAiExplanation: (question: ExamQuestion, userChoice?: string) => void;
}

export function ResultQuestionReviewTab({
  examResult,
  selectedReviewQIndex,
  setSelectedReviewQIndex,
  reviewFilter,
  setReviewFilter,
  reviewPartFilter,
  setReviewPartFilter,
  showReviewTranscript,
  setShowReviewTranscript,
  playingAudioId,
  onPlayReviewAudio,
  onCopyTranscript,
  copiedTranscript,
  aiExplainMap,
  onRequestAiExplanation,
}: ResultQuestionReviewTabProps) {
  const partSelectId = useId();
  const currentQRes =
    examResult.questionResults[selectedReviewQIndex] ||
    examResult.questionResults[0];
  const q = currentQRes?.question;
  const aiExplain = q ? aiExplainMap[q.id] : undefined;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* ========================================================= */}
      {/* LEFT COLUMN: STICKY QUESTION NAVIGATOR (lg:col-span-4) */}
      {/* ========================================================= */}
      <div className="lg:col-span-4 lg:sticky lg:top-4 max-h-[calc(100vh-80px)] overflow-y-auto space-y-3 pr-0.5">
        <div className="p-3.5 sm:p-4 rounded-xl bg-surface border border-theme shadow-2xs space-y-3.5">
          {/* 1. Refined Navigator Header with Icon Well */}
          <div className="flex items-center justify-between border-b border-theme pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-tint text-brand-text flex items-center justify-center shadow-2xs">
                <Layers className="w-4 h-4" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-xs sm:text-[0.8125rem] font-bold text-main font-display">
                  Điều Hướng Câu Hỏi
                </h3>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-canvas-subtle text-sub text-xs font-mono font-bold border border-theme">
              {examResult.questionResults.length} câu
            </span>
          </div>

          {/* 2. Structured Filter Buttons (Balanced Layout with Clear Lucide Icons) */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-muted-theme uppercase tracking-wider block font-sans">
              Lọc trạng thái câu hỏi:
            </span>

            {/* Top full-width button for 'Tất cả câu hỏi' */}
            <button
              type="button"
              onClick={() => setReviewFilter("ALL")}
              className={`min-h-[2.75rem] sm:min-h-0 w-full px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between font-sans ${
                reviewFilter === "ALL"
                  ? "bg-brand font-bold text-[var(--color-primary-contrast)]"
                  : "bg-canvas-subtle text-main border border-theme hover:bg-surface-hover font-semibold"
              }`}
            >
              <div className="flex items-center gap-2">
                <ListFilter
                  className={`w-4 h-4 ${reviewFilter === "ALL" ? "text-[var(--color-primary-contrast)]" : "text-brand-text"}`}
                  strokeWidth={2}
                />
                <span>Tất cả câu hỏi</span>
              </div>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                  reviewFilter === "ALL"
                    ? "bg-[var(--color-primary-contrast)]/20 text-[var(--color-primary-contrast)]"
                    : "bg-surface-hover text-sub"
                }`}
              >
                {examResult.questionResults.length}
              </span>
            </button>

            {/* 2x2 Balanced Grid for 4 Status States */}
            <div className="grid grid-cols-2 gap-1.5">
              {/* Đúng */}
              <button
                type="button"
                onClick={() => setReviewFilter("CORRECT")}
                className={`min-h-[2.75rem] sm:min-h-0 px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between font-sans ${
                  reviewFilter === "CORRECT"
                    ? "bg-[var(--color-success)] font-bold text-[var(--color-primary-contrast)]"
                    : "bg-canvas-subtle text-main border border-theme hover:bg-surface-hover font-semibold"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${reviewFilter === "CORRECT" ? "text-[var(--color-primary-contrast)]" : "text-emerald-text"}`}
                    strokeWidth={2.2}
                  />
                  <span className="truncate">Đúng</span>
                </div>
                <span
                  className={`text-xs font-mono font-bold px-1.5 py-0.2 rounded-md ${
                    reviewFilter === "CORRECT"
                      ? "bg-[var(--color-primary-contrast)]/20 text-[var(--color-primary-contrast)]"
                      : "bg-emerald-tint text-emerald-text"
                  }`}
                >
                  {examResult.correctCount}
                </span>
              </button>

              {/* Sai */}
              <button
                type="button"
                onClick={() => setReviewFilter("INCORRECT")}
                className={`min-h-[2.75rem] sm:min-h-0 px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-between font-sans ${
                  reviewFilter === "INCORRECT"
                    ? "bg-[var(--color-danger)] font-bold text-[var(--color-primary-contrast)]"
                    : "bg-canvas-subtle text-main border border-theme hover:bg-surface-hover font-semibold"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <XCircle
                    className={`w-3.5 h-3.5 shrink-0 ${reviewFilter === "INCORRECT" ? "text-[var(--color-primary-contrast)]" : "text-crimson-text"}`}
                    strokeWidth={2.2}
                  />
                  <span className="truncate">Sai</span>
                </div>
                <span
                  className={`text-[0.6875rem] font-mono font-bold px-1.5 py-0.2 rounded-md ${
                    reviewFilter === "INCORRECT"
                      ? "bg-[var(--color-primary-contrast)]/20 text-[var(--color-primary-contrast)]"
                      : "bg-crimson-tint text-crimson-text"
                  }`}
                >
                  {examResult.incorrectCount}
                </span>
              </button>

              {/* Bỏ qua */}
              <button
                type="button"
                onClick={() => setReviewFilter("SKIPPED")}
                className={`min-h-[2.75rem] sm:min-h-0 px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-between border font-sans ${
                  reviewFilter === "SKIPPED"
                    ? "bg-surface-hover text-main border-brand ring-1 ring-[var(--color-primary-ring)] shadow-2xs"
                    : "bg-canvas-subtle text-main border-theme hover:bg-surface-hover"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <AlertCircle
                    className={`w-3.5 h-3.5 shrink-0 ${reviewFilter === "SKIPPED" ? "text-main" : "text-muted-theme"}`}
                    strokeWidth={2}
                  />
                  <span className="truncate">Bỏ qua</span>
                </div>
                <span
                  className={`text-[0.6875rem] font-mono font-bold px-1.5 py-0.2 rounded-md ${
                    reviewFilter === "SKIPPED"
                      ? "bg-brand-tint text-brand-text"
                      : "bg-surface-hover text-sub"
                  }`}
                >
                  {examResult.skippedCount}
                </span>
              </button>

              {/* Đánh dấu */}
              <button
                type="button"
                onClick={() => setReviewFilter("FLAGGED")}
                className={`min-h-[2.75rem] sm:min-h-0 px-2.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-between border font-sans ${
                  reviewFilter === "FLAGGED"
                    ? "bg-amber-tint text-amber-text border-amber-accent ring-1 ring-[var(--color-warning)]/50 shadow-2xs"
                    : "bg-canvas-subtle text-sub border-theme hover:bg-surface-hover"
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <Star
                    className="w-3.5 h-3.5 shrink-0 fill-[var(--color-warning)] text-amber-text"
                    strokeWidth={2}
                  />
                  <span className="truncate">Đánh dấu</span>
                </div>
                <span
                  className="text-[0.6875rem] font-mono font-bold px-1.5 py-0.2 rounded-md bg-amber-tint text-amber-text"
                >
                  {examResult.questionResults.filter((item) => item.isFlagged).length}
                </span>
              </button>
            </div>
          </div>

          {/* 3. Part Selector Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor={partSelectId} className="text-[0.6875rem] font-bold text-muted-theme uppercase tracking-wider block font-sans">
              Chọn phần thi (Part):
            </label>
            <div className="relative">
              <select
                id={partSelectId}
                value={reviewPartFilter}
                onChange={(e) =>
                  setReviewPartFilter(
                    e.target.value === "ALL"
                      ? "ALL"
                      : Number(e.target.value),
                  )
                }
                className="w-full min-h-[2.75rem] sm:min-h-0 px-3 py-2 rounded-lg bg-surface-input border border-theme text-base sm:text-xs font-semibold text-main cursor-pointer outline-none focus:ring-1 focus:ring-brand transition-all appearance-none pr-8 font-sans"
              >
                <option value="ALL">
                  Tất cả các Part ({examResult.totalQuestions} câu)
                </option>
                {examResult.partAnalysis.map((p) => (
                  <option key={p.partNumber} value={p.partNumber}>
                    {p.partTitle} ({p.correctCount}/{p.totalQuestions} câu
                    đúng)
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-muted-theme absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* 4. 6-Column Palette Matrix (Styled matching the live exam answer sheet UI) */}
          <div className="pt-2 border-t border-theme space-y-2">
            {/* 3 Segmented Legend Badges with Live Counts */}
            <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
              <div className="px-1.5 py-1 rounded-lg bg-emerald-tint text-emerald-text border border-emerald-accent/30 text-[0.6875rem] sm:text-xs font-bold flex items-center justify-center gap-1 font-sans shadow-2xs">
                <CheckCircle2 className="w-3 h-3 shrink-0 text-emerald-text stroke-[2.2]" />
                <span>Đúng: <strong className="font-mono font-bold text-xs">{examResult.correctCount}</strong></span>
              </div>
              <div className="px-1.5 py-1 rounded-lg bg-crimson-tint text-crimson-text border border-crimson-accent/30 text-[0.6875rem] sm:text-xs font-bold flex items-center justify-center gap-1 font-sans shadow-2xs">
                <XCircle className="w-3 h-3 shrink-0 text-crimson-text stroke-[2.2]" />
                <span>Sai: <strong className="font-mono font-bold text-xs">{examResult.incorrectCount}</strong></span>
              </div>
              <div className="px-1.5 py-1 rounded-lg bg-canvas-subtle text-sub border border-theme text-[0.6875rem] sm:text-xs font-bold flex items-center justify-center gap-1 font-sans shadow-2xs">
                <AlertCircle className="w-3 h-3 shrink-0 text-muted-theme stroke-[2.2]" />
                <span>Bỏ qua: <strong className="font-mono font-bold text-xs">{examResult.skippedCount}</strong></span>
              </div>
            </div>

            <div className="max-h-[23.75rem] overflow-y-auto p-1.5 bg-canvas-subtle rounded-xl border border-theme">
              <div className="grid grid-cols-5 sm:grid-cols-6 gap-1.5">
                {examResult.questionResults
                  .filter((qItem) => {
                    const matchesStatus =
                      reviewFilter === "ALL" ||
                      (reviewFilter === "CORRECT" && qItem.isCorrect) ||
                      (reviewFilter === "INCORRECT" &&
                        !qItem.isCorrect &&
                        !qItem.isSkipped) ||
                      (reviewFilter === "SKIPPED" && qItem.isSkipped) ||
                      (reviewFilter === "FLAGGED" && qItem.isFlagged);
                    const matchesPart =
                      reviewPartFilter === "ALL" ||
                      qItem.partNumber === reviewPartFilter;
                    return matchesStatus && matchesPart;
                  })
                  .map((qRes) => {
                    const isSelected =
                      qRes.questionNumber - 1 === selectedReviewQIndex;
                    const userChoice = qRes.userChoice;
                    const isAnswered = !qRes.isSkipped;
                    const isFlagged = qRes.isFlagged;

                    let btnStyle =
                      "text-sub hover:bg-surface-hover";
                    if (isFlagged) {
                      btnStyle =
                        "bg-amber-tint text-amber-text ring-1 ring-[var(--color-warning)]/60";
                    } else if (qRes.isCorrect) {
                      btnStyle =
                        "bg-emerald-tint text-emerald-text";
                    } else if (!qRes.isCorrect && isAnswered) {
                      btnStyle =
                        "bg-crimson-tint text-crimson-text";
                    }

                    if (isSelected) {
                      btnStyle +=
                        " ring-2 ring-brand z-10";
                    }

                    return (
                      <button
                        key={qRes.questionId}
                        type="button"
                        onClick={() =>
                          setSelectedReviewQIndex(
                            qRes.questionNumber - 1,
                          )
                        }
                        className={`h-11 sm:h-8 rounded-md text-xs font-bold font-mono transition-colors cursor-pointer flex items-center justify-center gap-0.5 relative tabular-nums ${btnStyle}`}
                        title={`Câu ${qRes.questionNumber}: ${qRes.isCorrect ? "Đúng" : qRes.isSkipped ? "Bỏ qua" : "Sai"}`}
                      >
                        <span>{qRes.questionNumber}</span>
                        {userChoice && (
                          <span className="text-[0.625rem] font-extrabold opacity-80">
                            {userChoice}
                          </span>
                        )}
                        {isFlagged && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-warning)] absolute top-1 right-1" />
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* 5. Footer Status Pill */}
          <div className="p-2.5 rounded-lg bg-canvas-subtle border border-theme flex items-center justify-between text-xs font-sans">
            <span className="text-sub font-medium">
              Đang chọn xem:
            </span>
            <span className="font-bold text-brand-text bg-brand-tint px-2.5 py-0.5 rounded-md border border-brand-subtle font-mono">
              Câu {selectedReviewQIndex + 1} /{" "}
              {examResult.totalQuestions}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* RIGHT COLUMN: RICH QUESTION DEEP INSPECTOR (lg:col-span-8) */}
      {/* ========================================================= */}
      <div className="lg:col-span-8 space-y-4">
        {currentQRes && q && (
          <div className="p-4 sm:p-6 rounded-xl bg-surface border border-theme shadow-2xs space-y-4">
            {/* Header: Question Status Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-theme pb-3.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-1 rounded-md bg-brand text-[var(--color-primary-contrast)] text-xs font-black font-sans">
                  CÂU {currentQRes.questionNumber} /{" "}
                  {examResult.totalQuestions}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-surface-hover text-main text-xs font-bold font-sans">
                  {currentQRes.partTitle}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-brand-tint text-brand-text border border-brand-subtle text-[0.625rem] font-black font-sans uppercase">
                  {currentQRes.section}
                </span>
                {currentQRes.isFlagged && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-tint text-amber-text border border-amber-accent/40 text-xs font-bold flex items-center gap-1 font-sans">
                    Đã đánh dấu
                  </span>
                )}
              </div>

              {/* Result Tag */}
              <div>
                {currentQRes.isCorrect ? (
                  <span className="px-3 py-1 rounded-md bg-emerald-tint text-emerald-text border border-emerald-accent/35 text-xs font-black flex items-center gap-1.5 shadow-2xs font-sans">
                    <CheckCircle2 className="w-4 h-4" /> CHÍNH XÁC
                  </span>
                ) : currentQRes.isSkipped ? (
                  <span className="px-3 py-1 rounded-md bg-canvas-subtle text-sub border border-theme text-xs font-bold flex items-center gap-1.5 font-sans">
                    <AlertCircle className="w-4 h-4" /> CHƯA TRẢ LỜI (0
                    Điểm)
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-md bg-crimson-tint text-crimson-text border border-crimson-accent/40 text-xs font-black flex items-center gap-1.5 shadow-2xs font-sans">
                    <XCircle className="w-4 h-4" /> CHƯA CHÍNH XÁC
                  </span>
                )}
              </div>
            </div>

            {/* Image Preview if available */}
            {q.imageUrl && (
              <div className="max-w-md mx-auto rounded-xl overflow-hidden border border-theme shadow-xs">
                <img
                  src={q.imageUrl}
                  alt="Exam illustration"
                  className="w-full h-auto object-cover max-h-60 rounded-xl"
                />
              </div>
            )}

            {/* Audio Player Studio with Waveform & Transcript Toggle */}
            {q.audioUrl && (
              <div className="p-3.5 rounded-xl bg-brand-tint border border-brand-subtle space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                  <div className="flex items-center gap-2">
                    <Headphones
                      className="w-4 h-4 text-brand-text shrink-0"
                      strokeWidth={1.8}
                    />
                    <span className="text-xs font-bold text-main font-display">
                      Audio Bài Nghe Câu {currentQRes.questionNumber}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {q.passageText && (
                      <button
                        type="button"
                        onClick={() =>
                          setShowReviewTranscript(!showReviewTranscript)
                        }
                        className="min-h-[2.75rem] sm:min-h-0 px-2.5 py-1 rounded-md bg-surface text-main text-xs font-bold border border-theme cursor-pointer shadow-2xs hover:bg-surface-hover transition-colors font-sans"
                      >
                        {showReviewTranscript
                          ? "Ẩn Lời Thoại"
                          : "Xem Lời Thoại • Transcript"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onPlayReviewAudio(q.audioUrl!, q.id)
                      }
                      className="min-h-[2.75rem] sm:min-h-0 px-3.5 py-1.5 rounded-md bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs font-sans"
                    >
                      {playingAudioId === q.id ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {playingAudioId === q.id
                          ? "Tạm Dừng"
                          : "Phát Lại Audio"}
                      </span>
                    </button>
                  </div>
                </div>

                {showReviewTranscript && q.passageText && (
                  <div className="p-3 rounded-xl bg-surface/95 border border-brand-subtle text-xs sm:text-[0.8125rem] font-sans text-main leading-relaxed whitespace-pre-line select-text">
                    <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-theme">
                      <span className="text-[0.65625rem] font-bold uppercase text-brand-text font-mono">
                        Phụ đề âm thanh (Transcript):
                      </span>
                      <button
                        type="button"
                        onClick={onCopyTranscript}
                        className="min-h-[2.25rem] sm:min-h-0 px-2 py-0.5 rounded-md bg-canvas-subtle border border-theme text-[0.625rem] font-bold text-sub flex items-center gap-1 hover:bg-surface-hover hover:text-main cursor-pointer transition-colors"
                      >
                        {copiedTranscript ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-text" />
                            <span className="text-emerald-text">Đã chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Sao chép</span>
                          </>
                        )}
                      </button>
                    </div>
                    {q.passageText}
                  </div>
                )}
              </div>
            )}

            {/* Reading Passage View if available */}
            {q.passageText && !q.audioUrl && (
              <div className="p-4 rounded-xl bg-canvas-subtle border border-theme space-y-1.5">
                <span className="text-[0.6875rem] font-bold uppercase text-muted-theme tracking-wider font-sans">
                  Đoạn văn đọc hiểu / Văn bản tham chiếu:
                </span>
                <p className="text-xs sm:text-[0.875rem] text-main font-sans leading-relaxed whitespace-pre-line select-text">
                  {q.passageText}
                </p>
              </div>
            )}

            {/* Question Text */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[0.6875rem] font-bold text-muted-theme uppercase tracking-wider font-sans">
                Nội dung câu hỏi:
              </span>
              <h3 className="text-base sm:text-lg font-bold text-main leading-snug font-sans select-text">
                {q.questionText}
              </h3>
            </div>

            {/* Options Matrix (A, B, C, D) */}
            <div className="space-y-2 pt-1">
              <span className="text-[0.6875rem] font-bold text-muted-theme uppercase tracking-wider font-sans">
                Các lựa chọn & So sánh phương án:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt) => {
                  const isCorrectOpt = opt.key === q.correctAnswer;
                  const isUserPicked =
                    currentQRes.userChoice === opt.key;

                  let cardStyle =
                    "bg-canvas-subtle border-theme text-sub";
                  if (isCorrectOpt) {
                    cardStyle =
                      "bg-emerald-tint border-emerald-accent text-main ring-1 ring-[var(--color-success)]/60 shadow-2xs";
                  } else if (isUserPicked && !isCorrectOpt) {
                    cardStyle =
                      "bg-crimson-tint border-crimson-accent text-main ring-1 ring-[var(--color-danger)]/60 shadow-2xs";
                  }

                  return (
                    <div
                      key={opt.key}
                      className={`p-3.5 rounded-xl border text-xs sm:text-[0.8125rem] leading-relaxed flex items-start gap-3 transition-all select-text ${cardStyle}`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md font-mono font-black text-xs flex items-center justify-center shrink-0 shadow-2xs ${
                          isCorrectOpt
                            ? "bg-[var(--color-success)] text-[var(--color-primary-contrast)]"
                            : isUserPicked
                              ? "bg-[var(--color-danger)] text-[var(--color-primary-contrast)]"
                              : "bg-surface-hover text-sub"
                        }`}
                      >
                        {opt.key}
                      </span>

                      <div className="flex-1 min-w-0">
                        <p className="font-medium font-sans text-main">{opt.text}</p>
                        {isCorrectOpt && (
                          <span className="inline-block mt-1.5 px-2 py-0.5 rounded-md bg-[var(--color-success)] text-[var(--color-primary-contrast)] text-[0.625rem] font-black tracking-wider font-sans">
                            ✓ ĐÁP ÁN CHÍNH XÁC
                          </span>
                        )}
                        {isUserPicked && !isCorrectOpt && (
                          <span className="inline-block mt-1.5 px-2 py-0.5 rounded-md bg-[var(--color-danger)] text-[var(--color-primary-contrast)] text-[0.625rem] font-black tracking-wider font-sans">
                            ✗ BẠN ĐÃ CHỌN
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* DEEP EXPLANATION VAULT */}
            <div className="p-4 sm:p-5 rounded-xl bg-amber-tint border border-amber-accent/40 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-text" />
                  <h4 className="text-xs sm:text-sm font-bold text-amber-text font-display">
                    Lý Do & Lời Giải Chuyên Sâu
                  </h4>
                </div>

                {/* Ask AI Coach Button */}
                <button
                  type="button"
                  onClick={() =>
                    onRequestAiExplanation(
                      q,
                      currentQRes.userChoice,
                    )
                  }
                  disabled={aiExplain?.loading}
                  className="min-h-[2.75rem] sm:min-h-0 px-3 py-1.5 rounded-md bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 disabled:opacity-50 font-sans"
                >
                  {aiExplain?.loading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>AI Đang Phân Tích...</span>
                    </>
                  ) : (
                    <>
                      <Brain className="w-3.5 h-3.5" />
                      <span>Hỏi AI Giải Thích Thêm</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs sm:text-[0.84375rem] text-main leading-relaxed font-sans select-text">
                <FormattedExplanation
                  content={
                    q.explanation ||
                    currentQRes.explanation ||
                    `Đáp án chính xác là ${q.correctAnswer}.`
                  }
                />
              </div>

              {/* AI Enhanced Breakdown View if loaded */}
              <div aria-live="polite">
                {aiExplain?.data && (
                  <div className="mt-3 pt-3 border-t border-amber-accent/35 space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-surface border border-theme space-y-1">
                      <span className="font-bold text-brand-text block font-sans">
                        Dẫn chứng & Nguyên lý cốt lõi:
                      </span>
                      <p className="text-sub leading-relaxed font-sans select-text">
                        {aiExplain.data.coreReason}
                      </p>
                    </div>

                    {aiExplain.data.trapAnalysis && (
                      <div className="p-3 rounded-xl bg-crimson-tint border border-crimson-accent/35 space-y-1">
                        <span className="font-bold text-crimson-text block font-sans">
                          Cảnh báo bẫy thi & Phương án gây nhiễu:
                        </span>
                        <p className="text-sub leading-relaxed font-sans select-text">
                          {aiExplain.data.trapAnalysis}
                        </p>
                      </div>
                    )}

                    {aiExplain.data.grammarTip && (
                      <div className="p-3 rounded-xl bg-emerald-tint border border-emerald-accent/35 space-y-1">
                        <span className="font-bold text-emerald-text block font-sans">
                          Mẹo làm bài nhanh & Công thức ghi nhớ:
                        </span>
                        <p className="text-sub leading-relaxed font-sans select-text">
                          {aiExplain.data.grammarTip}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Stepper Navigation Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-theme">
              <button
                type="button"
                disabled={selectedReviewQIndex === 0}
                onClick={() =>
                  setSelectedReviewQIndex((prev) =>
                    Math.max(0, prev - 1),
                  )
                }
                className="min-h-[2.75rem] sm:min-h-[2.25rem] px-3.5 sm:px-4 py-2 rounded-xl bg-surface-hover text-xs font-bold text-main hover:bg-canvas-subtle border border-theme cursor-pointer disabled:opacity-40 flex items-center gap-1.5 transition-all shadow-2xs font-sans"
              >
                <ChevronLeft className="w-4 h-4" /> Câu Trước
              </button>

              <div className="text-center font-sans">
                <span className="text-xs font-bold text-sub font-mono">
                  {selectedReviewQIndex + 1} /{" "}
                  {examResult.questionResults.length}
                </span>
                <span className="hidden sm:block text-[0.625rem] text-muted-theme font-medium">
                  (Dùng phím ← / → để chuyển câu)
                </span>
              </div>

              <button
                type="button"
                disabled={
                  selectedReviewQIndex ===
                  examResult.questionResults.length - 1
                }
                onClick={() =>
                  setSelectedReviewQIndex((prev) =>
                    Math.min(
                      examResult.questionResults.length - 1,
                      prev + 1,
                    ),
                  )
                }
                className="min-h-[2.75rem] sm:min-h-[2.25rem] px-3.5 sm:px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold shadow-2xs cursor-pointer disabled:opacity-40 flex items-center gap-1.5 transition-all font-sans"
              >
                Câu Tiếp Theo <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
