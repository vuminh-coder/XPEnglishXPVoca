import React from "react";
import {
  Layers,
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
  X,
  Copy,
  BookOpen,
  Wand2,
  RefreshCw,
  Lightbulb,
  Sparkles,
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
  const currentQRes =
    examResult.questionResults[selectedReviewQIndex] ||
    examResult.questionResults[0];
  const q = currentQRes?.question;
  const aiExplain = q ? aiExplainMap[q.id] : undefined;

  const flaggedCount = examResult.questionResults.filter((item) => item.isFlagged).length;

  const filterChips: Array<{
    id: "ALL" | "CORRECT" | "INCORRECT" | "SKIPPED" | "FLAGGED";
    label: string;
    count: number;
    Icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = [
    { id: "ALL", label: "Tất cả", count: examResult.questionResults.length },
    { id: "CORRECT", label: "Đúng", count: examResult.correctCount, Icon: CheckCircle2 },
    { id: "INCORRECT", label: "Sai", count: examResult.incorrectCount, Icon: XCircle },
    { id: "SKIPPED", label: "Bỏ qua", count: examResult.skippedCount, Icon: AlertCircle },
    { id: "FLAGGED", label: "Đánh dấu", count: flaggedCount, Icon: Star },
  ];

  const filteredQuestions = examResult.questionResults.filter((qItem) => {
    const matchesStatus =
      reviewFilter === "ALL" ||
      (reviewFilter === "CORRECT" && qItem.isCorrect) ||
      (reviewFilter === "INCORRECT" && !qItem.isCorrect && !qItem.isSkipped) ||
      (reviewFilter === "SKIPPED" && qItem.isSkipped) ||
      (reviewFilter === "FLAGGED" && qItem.isFlagged);
    const matchesPart =
      reviewPartFilter === "ALL" || qItem.partNumber === reviewPartFilter;
    return matchesStatus && matchesPart;
  });

  return (
    <div className="rounded-2xl bg-surface border border-theme grid grid-cols-1 lg:grid-cols-12 items-start divide-y lg:divide-y-0 lg:divide-x divide-[var(--xp-border)]">
      {/* LEFT PANE: QUESTION NAVIGATOR (Flat panel matching ExamDesktopAnswerSheet) */}
      <div className="lg:col-span-4 lg:sticky lg:top-4 divide-y divide-[var(--xp-border)]">
        {/* 1. Header */}
        <div className="px-4 py-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Layers className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <h2 className="text-sm font-bold text-main font-display truncate">
              Điều hướng câu hỏi
            </h2>
          </div>
          <span className="text-xs font-medium text-sub font-sans tabular-nums shrink-0">
            {examResult.questionResults.length} câu
          </span>
        </div>

        {/* 2. Filters */}
        <div className="p-4 space-y-3.5">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-sub block font-sans">
              Lọc theo trạng thái
            </span>
            <div className="flex flex-wrap gap-1.5">
              {filterChips.map(({ id, label, count, Icon }) => {
                const isActive = reviewFilter === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setReviewFilter(id)}
                    aria-pressed={isActive}
                    className={`px-2.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1 border font-sans tabular-nums ${
                      isActive
                        ? "bg-brand text-[var(--color-primary-contrast)] border-brand"
                        : "bg-surface-input text-sub border-theme hover:text-main hover:border-theme-strong"
                    }`}
                  >
                    {Icon && (
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? "text-[var(--color-primary-contrast)]" : "text-sub"
                        }`}
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {label} ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="review-part-filter-select"
              className="text-xs font-semibold text-sub block font-sans"
            >
              Phần thi (Part)
            </label>
            <div className="relative">
              <select
                id="review-part-filter-select"
                value={reviewPartFilter}
                onChange={(e) =>
                  setReviewPartFilter(
                    e.target.value === "ALL" ? "ALL" : Number(e.target.value),
                  )
                }
                className="w-full px-3 py-2 rounded-lg bg-surface-input border border-theme text-xs font-semibold text-main cursor-pointer outline-none focus:ring-1 focus:ring-brand transition-colors appearance-none pr-8 font-sans"
              >
                <option value="ALL">
                  Tất cả các Part ({examResult.totalQuestions} câu)
                </option>
                {examResult.partAnalysis.map((p) => (
                  <option key={p.partNumber} value={p.partNumber}>
                    {p.partTitle} ({p.correctCount}/{p.totalQuestions} đúng)
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-sub absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.85}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* 3. Answer Palette Matrix (Unboxed circular chips matching live ExamAnswerSheet) */}
        <div className="p-4">
          {filteredQuestions.length > 0 ? (
            <div className="max-h-[21rem] overflow-y-auto pr-0.5 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent">
              <div className="grid grid-cols-6 gap-1.5">
                {filteredQuestions.map((qRes) => {
                  const isSelected = qRes.questionNumber - 1 === selectedReviewQIndex;
                  const userChoice = qRes.userChoice;
                  const isAnswered = !qRes.isSkipped;
                  const isFlagged = qRes.isFlagged;

                  let chipStyle = "text-sub hover:bg-surface-hover";
                  if (isFlagged) {
                    chipStyle = "bg-amber-tint text-amber-text ring-1 ring-amber-accent/40";
                  } else if (qRes.isCorrect) {
                    chipStyle = "bg-emerald-tint text-emerald-text";
                  } else if (!qRes.isCorrect && isAnswered) {
                    chipStyle = "bg-crimson-tint text-crimson-text";
                  }

                  if (isSelected) {
                    chipStyle += " ring-2 ring-brand";
                  }

                  return (
                    <button
                      key={qRes.questionId}
                      type="button"
                      onClick={() => setSelectedReviewQIndex(qRes.questionNumber - 1)}
                      className={`h-8 rounded-full text-xs font-bold font-sans transition-colors cursor-pointer flex items-center justify-center gap-0.5 relative tabular-nums ${chipStyle}`}
                      title={`Câu ${qRes.questionNumber}: ${
                        qRes.isCorrect ? "Đúng" : qRes.isSkipped ? "Bỏ qua" : "Sai"
                      }`}
                    >
                      <span>{qRes.questionNumber}</span>
                      {userChoice && (
                        <span className="text-[0.6875rem] font-extrabold opacity-85">
                          {userChoice}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="text-xs text-sub text-center py-4 font-sans">
              Không có câu hỏi nào khớp bộ lọc đang chọn.
            </p>
          )}
        </div>

        {/* 4. Compact Footer Line */}
        <div className="px-4 py-3 flex items-center justify-between text-xs font-sans tabular-nums">
          <span className="text-sub font-medium">Đang xem</span>
          <span className="font-bold text-brand-text">
            Câu {selectedReviewQIndex + 1} / {examResult.totalQuestions}
          </span>
        </div>
      </div>

      {/* RIGHT PANE: QUESTION INSPECTOR & DEEP EXPLANATION */}
      <div className="lg:col-span-8 p-5 sm:p-6">
        {currentQRes && q && (
          <div className="space-y-5">
            {/* Header Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-theme">
              <div className="flex items-center gap-2 flex-wrap text-xs font-sans">
                <span className="font-bold text-brand-text tabular-nums">
                  Câu {currentQRes.questionNumber}/{examResult.totalQuestions}
                </span>
                <span className="text-sub" aria-hidden="true">·</span>
                <span className="font-medium text-main">{currentQRes.partTitle}</span>
                <span className="text-sub" aria-hidden="true">·</span>
                <span className="text-sub font-medium">{currentQRes.section}</span>
                {currentQRes.isFlagged && (
                  <>
                    <span className="text-sub" aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-text">
                      <Star
                        className="w-3.5 h-3.5 fill-[var(--color-warning)] text-amber-text"
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span>Đã đánh dấu</span>
                    </span>
                  </>
                )}
              </div>

              <div>
                {(() => {
                  const isConstructive =
                    q.section === "SPEAKING" || q.section === "WRITING";
                  if (currentQRes.isCorrect) {
                    return (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-text font-sans">
                        <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                        <span>
                          {isConstructive ? "Đã hoàn thành" : "Chính xác (+5 điểm)"}
                        </span>
                      </span>
                    );
                  }
                  if (currentQRes.isSkipped) {
                    return (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sub font-sans">
                        <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                        <span>
                          {isConstructive ? "Chưa thực hiện" : "Chưa trả lời (0 điểm)"}
                        </span>
                      </span>
                    );
                  }
                  return (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-crimson-text font-sans">
                      <XCircle className="w-4 h-4 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                      <span>Chưa chính xác</span>
                    </span>
                  );
                })()}
              </div>
            </div>

            {/* Image Preview */}
            {q.imageUrl && (
              <div className="max-w-md mx-auto">
                <img
                  src={q.imageUrl}
                  alt="Exam illustration"
                  className="w-full h-auto object-cover max-h-60 rounded-xl border border-theme"
                />
              </div>
            )}

            {/* Audio Player & Editorial Transcript Quote */}
            {q.audioUrl && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-canvas-subtle border border-theme flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <Headphones
                      className="w-4 h-4 text-brand-text shrink-0"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-bold text-main font-sans">
                      Audio câu {currentQRes.questionNumber}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {q.passageText && (
                      <button
                        type="button"
                        onClick={() => setShowReviewTranscript(!showReviewTranscript)}
                        className="px-3 py-1.5 rounded-full bg-surface text-main text-xs font-semibold border border-theme cursor-pointer hover:border-theme-strong transition-colors font-sans"
                      >
                        {showReviewTranscript ? "Ẩn lời thoại" : "Xem lời thoại"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onPlayReviewAudio(q.audioUrl!, q.id)}
                      className="px-3.5 py-1.5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors font-sans"
                    >
                      {playingAudioId === q.id ? (
                        <Pause className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                      )}
                      <span>
                        {playingAudioId === q.id ? "Tạm dừng" : "Phát lại audio"}
                      </span>
                    </button>
                  </div>
                </div>

                {showReviewTranscript && q.passageText && (
                  <div className="border-l-2 border-brand-subtle pl-4 py-1 space-y-2 text-xs sm:text-sm font-sans text-main leading-relaxed whitespace-pre-line select-text">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-brand-text">
                        Phụ đề âm thanh (Transcript)
                      </span>
                      <button
                        type="button"
                        onClick={onCopyTranscript}
                        className="px-2.5 py-1 rounded-full bg-surface-input border border-theme text-xs font-semibold text-sub flex items-center gap-1 hover:text-main hover:border-theme-strong cursor-pointer transition-colors"
                      >
                        {copiedTranscript ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-text" strokeWidth={2} aria-hidden="true" />
                            <span className="text-emerald-text">Đã chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                            <span>Sao chép</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div>{q.passageText}</div>
                  </div>
                )}
              </div>
            )}

            {/* Reading Passage */}
            {q.passageText && !q.audioUrl && (
              <div className="p-4 rounded-xl bg-canvas-subtle border border-theme space-y-1.5">
                <span className="text-xs font-semibold text-sub block font-sans">
                  Văn bản đọc hiểu tham chiếu
                </span>
                <p className="text-xs sm:text-sm text-main font-sans leading-relaxed whitespace-pre-line select-text">
                  {q.passageText}
                </p>
              </div>
            )}

            {/* Question Prompt */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-sub block font-sans">
                Nội dung câu hỏi
              </span>
              <h2 className="text-base sm:text-lg font-bold text-main leading-snug font-display select-text">
                {q.questionText}
              </h2>
            </div>

            {/* Speaking/Writing or MCQ Options */}
            {q.section === "SPEAKING" || q.section === "WRITING" ? (
              <div className="space-y-4">
                {(q.speakingPrompt || q.writingPrompt) && (
                  <div className="p-4 rounded-xl bg-canvas-subtle border border-theme space-y-1.5">
                    <span className="text-xs font-semibold text-sub font-sans block">
                      Yêu cầu nhiệm vụ ({q.section === "SPEAKING" ? "Speaking" : "Writing"})
                    </span>
                    <p className="text-xs sm:text-sm text-main font-medium leading-relaxed whitespace-pre-line font-sans">
                      {q.speakingPrompt || q.writingPrompt}
                    </p>
                    {q.minWordCount && (
                      <span className="inline-block text-xs font-semibold text-brand-text font-sans">
                        Tối thiểu: {q.minWordCount} từ
                      </span>
                    )}
                  </div>
                )}

                {q.sampleEssay && (
                  <div className="border-l-2 border-brand-subtle pl-4 py-1 space-y-1.5">
                    <span className="text-xs font-semibold text-brand-text font-sans block">
                      Bài mẫu tham khảo (Model Response)
                    </span>
                    <p className="text-xs sm:text-sm text-main font-normal leading-relaxed whitespace-pre-line font-sans select-text">
                      {q.sampleEssay}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-sub block font-sans">
                  Các lựa chọn
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options
                    .filter((opt) => !/\(not applicable in part 2\)/i.test(opt.text || ""))
                    .map((opt) => {
                      const isCorrectOpt = opt.key === q.correctAnswer;
                      const isUserPicked = currentQRes.userChoice === opt.key;

                      let cardStyle =
                        "bg-surface-input border-theme text-main";
                      if (isCorrectOpt) {
                        cardStyle =
                          "bg-emerald-tint/60 border-[var(--color-success)] text-main";
                      } else if (isUserPicked && !isCorrectOpt) {
                        cardStyle =
                          "bg-crimson-tint/60 border-[var(--color-danger)] text-main";
                      }

                      return (
                        <div
                          key={opt.key}
                          className={`px-4 py-3 rounded-xl border text-xs sm:text-sm leading-relaxed flex items-baseline gap-3 select-text ${cardStyle}`}
                        >
                          <span
                            className={`text-sm sm:text-base font-bold font-sans shrink-0 tabular-nums ${
                              isCorrectOpt
                                ? "text-emerald-text"
                                : isUserPicked
                                  ? "text-crimson-text"
                                  : "text-sub"
                            }`}
                          >
                            {opt.key}
                          </span>

                          <div className="flex-1 min-w-0">
                            <p className="font-medium font-sans">{opt.text}</p>
                            {isCorrectOpt && (
                              <span className="inline-flex items-center gap-1 mt-1 text-xs font-semibold text-emerald-text font-sans">
                                <Check className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                                <span>Đáp án đúng</span>
                              </span>
                            )}
                            {isUserPicked && !isCorrectOpt && (
                              <span className="inline-flex items-center gap-1 mt-1 text-xs font-semibold text-crimson-text font-sans">
                                <X className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                                <span>Bạn đã chọn</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Editorial Explanation Section (Flat hairline flow, zero stacked colored boxes or emoji) */}
            <div className="pt-4 border-t border-theme space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
                  <h3 className="text-sm sm:text-base font-bold text-main font-display">
                    Lý do & lời giải chi tiết
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onRequestAiExplanation(q, currentQRes.userChoice)}
                  disabled={aiExplain?.loading}
                  className="px-3.5 py-1.5 rounded-full bg-surface-input border border-theme hover:border-brand text-brand-text text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50 font-sans"
                >
                  {aiExplain?.loading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" strokeWidth={1.85} aria-hidden="true" />
                      <span>Đang phân tích...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                      <span>Hỏi AI giải thích thêm</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs sm:text-sm text-main leading-relaxed font-sans select-text">
                <FormattedExplanation
                  content={
                    q.explanation ||
                    currentQRes.explanation ||
                    `Đáp án chính xác là ${q.correctAnswer}.`
                  }
                />
              </div>

              {aiExplain?.error && (
                <p className="text-xs font-medium text-crimson-text font-sans">
                  {aiExplain.error}
                </p>
              )}

              {aiExplain?.data && (
                <div className="pt-3 border-t border-theme space-y-3 text-xs sm:text-sm font-sans">
                  <div className="border-l-2 border-brand-subtle pl-3.5 space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text">
                      <Sparkles className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                      <span>Dẫn chứng & nguyên lý cốt lõi</span>
                    </span>
                    <p className="text-sub leading-relaxed select-text">
                      {aiExplain.data.coreReason}
                    </p>
                  </div>

                  {aiExplain.data.trapAnalysis && (
                    <div className="border-l-2 border-[var(--color-danger)] pl-3.5 space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson-text">
                        <AlertCircle className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                        <span>Cảnh báo bẫy thi & phương án nhiễu</span>
                      </span>
                      <p className="text-sub leading-relaxed select-text">
                        {aiExplain.data.trapAnalysis}
                      </p>
                    </div>
                  )}

                  {aiExplain.data.grammarTip && (
                    <div className="border-l-2 border-[var(--color-success)] pl-3.5 space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-text">
                        <Lightbulb className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
                        <span>Mẹo làm bài & ghi nhớ nhanh</span>
                      </span>
                      <p className="text-sub leading-relaxed select-text">
                        {aiExplain.data.grammarTip}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Stepper Navigation Buttons (Single primary CTA on right) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-theme">
              <button
                type="button"
                disabled={selectedReviewQIndex === 0}
                onClick={() =>
                  setSelectedReviewQIndex((prev) => Math.max(0, prev - 1))
                }
                className="min-h-[2.25rem] px-4 py-2 rounded-full bg-surface-input text-xs font-semibold text-main hover:bg-surface-hover border border-theme cursor-pointer disabled:opacity-40 flex items-center gap-1.5 transition-colors font-sans"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
                <span>Câu trước</span>
              </button>

              <div className="text-center font-sans">
                <span className="text-xs font-bold text-main tabular-nums">
                  {selectedReviewQIndex + 1} / {examResult.questionResults.length}
                </span>
                <span className="hidden sm:block text-[0.6875rem] text-sub font-medium">
                  Dùng phím ← / → để chuyển câu
                </span>
              </div>

              <button
                type="button"
                disabled={selectedReviewQIndex === examResult.questionResults.length - 1}
                onClick={() =>
                  setSelectedReviewQIndex((prev) =>
                    Math.min(examResult.questionResults.length - 1, prev + 1),
                  )
                }
                className="min-h-[2.25rem] px-4 py-2 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold cursor-pointer disabled:opacity-40 flex items-center gap-1.5 transition-colors font-sans"
              >
                <span>Câu tiếp theo</span>
                <ChevronRight className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
