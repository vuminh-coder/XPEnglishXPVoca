"use client";

import React from "react";
import {
  RotateCw,
  Volume2,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Trophy,
} from "lucide-react";
import { VocabItemData } from "../shared/VocabCardItem";

export interface QuizArenaPaneProps {
  quizFinished: boolean;
  currentQuizItem?: VocabItemData;
  quizIndex: number;
  totalQuestions: number;
  quizScore: number;
  quizOptions: string[];
  selectedAnswer: number | null;
  isQuizSubmitted: boolean;
  vocabs?: VocabItemData[];
  answeredByIndex?: Record<number, number>;
  onAnswerQuiz: (optIndex: number) => void;
  onPrevQuestion: () => void;
  onNextQuestion: () => void;
  onResetQuiz: () => void;
  onSpeak: (word: string) => void;
}

/**
 * Balanced 8/12 + 4/12 editorial quiz stage for vocabulary recognition practice.
 */
export function QuizArenaPane({
  quizFinished,
  currentQuizItem,
  quizIndex,
  totalQuestions,
  quizScore,
  quizOptions,
  selectedAnswer,
  isQuizSubmitted,
  vocabs = [],
  answeredByIndex = {},
  onAnswerQuiz,
  onPrevQuestion,
  onNextQuestion,
  onResetQuiz,
  onSpeak,
}: QuizArenaPaneProps) {
  if (quizFinished) {
    const percentage = totalQuestions > 0 ? Math.round((quizScore / totalQuestions) * 100) : 0;
    const isStrong = percentage >= 80;
    const isMedium = percentage >= 50 && percentage < 80;

    return (
      <div className="max-w-2xl mx-auto py-8 sm:py-12 text-center space-y-6">
        <div className="flex flex-col items-center gap-3">
          <Trophy
            className={`w-11 h-11 ${
              isStrong
                ? "text-amber-text"
                : isMedium
                ? "text-brand-text"
                : "text-muted-theme"
            }`}
          />
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme">
            Kết quả bài kiểm tra
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-main font-display">
            {percentage}% chính xác
          </h2>
          <p className="text-[0.875rem] text-sub">
            Bạn trả lời đúng{" "}
            <span className="font-bold text-main">{quizScore}</span> trên{" "}
            <span className="font-bold text-main">{totalQuestions}</span> câu hỏi.
          </p>
        </div>

        <div className="max-w-sm mx-auto space-y-2">
          <div className="w-full h-1.5 rounded-full bg-surface-hover overflow-hidden">
            <div
              className="h-full rounded-full bg-brand transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="text-[0.78125rem] text-sub">
            {isStrong
              ? "Nền tảng từ vựng rất vững. Bạn đã sẵn sàng chuyển sang chủ đề tiếp theo."
              : isMedium
              ? "Tiến độ khá tốt. Ôn lại vài từ còn ngập ngừng bằng Flashcard để đạt 100%."
              : "Hãy xem lại nghĩa và ví dụ ở tab Flashcard hoặc Danh sách trước khi thử lại."}
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onResetQuiz}
            className="inline-flex items-center gap-2 min-h-[2.75rem] px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-[0.84375rem] font-semibold transition-colors cursor-pointer"
          >
            <RotateCw className="w-4 h-4" />
            <span>Làm lại bài kiểm tra</span>
          </button>
        </div>
      </div>
    );
  }

  if (!currentQuizItem || totalQuestions === 0 || quizOptions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-2">
        <p className="text-[0.9375rem] font-bold text-main">
          Chưa đủ từ vựng để tạo bài kiểm tra
        </p>
        <p className="text-[0.8125rem] text-sub">
          Chủ đề cần tối thiểu 2 từ vựng có nghĩa hoàn chỉnh.
        </p>
      </div>
    );
  }

  const progressPct = Math.round(((quizIndex + 1) / totalQuestions) * 100);
  const selectedText = selectedAnswer !== null ? quizOptions[selectedAnswer] : null;
  const isCorrectChoice =
    isQuizSubmitted && selectedText === currentQuizItem.definitionVn;
  const optionLetters = ["A", "B", "C", "D"];
  const answeredCount = Object.keys(answeredByIndex).length;
  const remainingCount = Math.max(0, totalQuestions - answeredCount);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
      {/* LEFT STAGE (8/12): Active Question + Answer Options */}
      <div className="lg:col-span-8 min-w-0 space-y-6">
        <div className="pb-3.5 border-b border-theme space-y-2">
          <div className="flex items-center justify-between text-[0.8125rem]">
            <span className="font-semibold text-main">
              Câu {quizIndex + 1} / {totalQuestions}
            </span>
            <span className="font-semibold text-emerald-text">
              {quizScore} câu đúng
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-hover overflow-hidden">
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme">
            Chọn nghĩa tiếng Việt đúng cho từ sau
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-main font-display">
              {currentQuizItem.word}
            </h2>
            {currentQuizItem.pos && (
              <span className="text-[0.75rem] font-bold uppercase tracking-wider text-brand-text">
                {currentQuizItem.pos}
              </span>
            )}
            {currentQuizItem.phonetic && (
              <span className="font-mono text-[0.875rem] text-sub">
                {currentQuizItem.phonetic}
              </span>
            )}
            <button
              type="button"
              onClick={() => onSpeak(currentQuizItem.word)}
              aria-label={`Nghe phát âm ${currentQuizItem.word}`}
              className="w-11 h-11 sm:w-8 sm:h-8 rounded-full border border-theme text-sub hover:border-brand-subtle hover:text-brand-text hover:bg-surface-hover flex items-center justify-center transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {quizOptions.map((optionText, idx) => {
            const isSelected = selectedAnswer === idx;
            const isCorrectOption = optionText === currentQuizItem.definitionVn;

            let styleClasses =
              "border border-theme bg-surface text-main hover:border-brand-subtle";

            if (isQuizSubmitted) {
              if (isCorrectOption) {
                styleClasses =
                  "border-2 border-emerald-accent bg-emerald-tint text-emerald-text";
              } else if (isSelected) {
                styleClasses =
                  "border-2 border-crimson-accent bg-crimson-tint text-crimson-text";
              } else {
                styleClasses =
                  "border border-theme bg-canvas-subtle text-sub opacity-60";
              }
            }

            return (
              <button
                key={`${quizIndex}-${idx}`}
                type="button"
                disabled={isQuizSubmitted}
                onClick={() => onAnswerQuiz(idx)}
                className={`w-full min-h-[3rem] text-left px-4 py-3.5 rounded-xl flex items-start gap-3 transition-colors ${
                  !isQuizSubmitted ? "cursor-pointer" : "cursor-default"
                } ${styleClasses}`}
              >
                <span
                  className={`w-6 h-6 rounded-md text-[0.6875rem] font-bold flex items-center justify-center shrink-0 mt-0.5 border ${
                    isQuizSubmitted && isCorrectOption
                      ? "border-emerald-accent bg-emerald-accent text-[var(--color-primary-contrast)]"
                      : isQuizSubmitted && isSelected
                      ? "border-crimson-accent bg-crimson-accent text-[var(--color-primary-contrast)]"
                      : "border-theme text-sub"
                  }`}
                >
                  {isQuizSubmitted && isCorrectOption ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : isQuizSubmitted && isSelected ? (
                    <X className="w-3.5 h-3.5" />
                  ) : (
                    <>
                      {optionLetters[idx] ?? idx + 1}
                      <span className="sr-only"> </span>
                    </>
                  )}
                </span>{" "}
                <span className="text-[0.875rem] font-medium leading-snug">{optionText}</span>
              </button>
            );
          })}
        </div>

        {isQuizSubmitted && (
          <div
            aria-live="polite"
            className={`pl-4 py-1 border-l-2 space-y-1 ${
              isCorrectChoice
                ? "border-emerald-accent"
                : "border-crimson-accent"
            }`}
          >
            <p
              className={`text-[0.8125rem] font-bold ${
                isCorrectChoice
                  ? "text-emerald-text"
                  : "text-crimson-text"
              }`}
            >
              {isCorrectChoice
                ? "Chính xác!"
                : `Đáp án đúng: ${currentQuizItem.definitionVn}`}
            </p>
            {currentQuizItem.examples && currentQuizItem.examples.length > 0 && (
              <p className="text-[0.78125rem] italic text-sub">
                Ví dụ: “{currentQuizItem.examples[0]}”
              </p>
            )}
          </div>
        )}

        <div className="pt-4 border-t border-theme flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onPrevQuestion}
            disabled={quizIndex === 0}
            className="inline-flex items-center gap-1.5 min-h-[2.75rem] sm:min-h-0 px-3.5 py-2 rounded-lg border border-theme text-[0.8125rem] font-semibold text-sub hover:border-theme-strong hover:text-main disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Câu trước</span>
          </button>

          <button
            type="button"
            onClick={onNextQuestion}
            disabled={!isQuizSubmitted}
            className="inline-flex items-center gap-1.5 min-h-[2.75rem] sm:min-h-0 px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-[0.8125rem] font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <span>{quizIndex + 1 === totalQuestions ? "Xem kết quả" : "Câu tiếp theo"}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* RIGHT RAIL (4/12): Live Quiz Progress & Question Overview */}
      <aside className="lg:col-span-4 lg:border-l lg:border-theme lg:pl-7 space-y-5 min-w-0 pt-5 lg:pt-0 border-t lg:border-t-0 border-theme">
        <div className="space-y-3">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme">
            Tiến độ bài kiểm tra
          </p>
          <div className="grid grid-cols-3 gap-2 text-center border-y border-theme py-3">
            <div>
              <div className="text-lg font-extrabold text-main tabular-nums">
                {answeredCount}
              </div>
              <div className="text-[0.6875rem] text-sub">Đã trả lời</div>
            </div>
            <div className="border-x border-theme">
              <div className="text-lg font-extrabold text-emerald-text tabular-nums">
                {quizScore}
              </div>
              <div className="text-[0.6875rem] text-sub">Câu đúng</div>
            </div>
            <div>
              <div className="text-lg font-extrabold text-sub tabular-nums">
                {remainingCount}
              </div>
              <div className="text-[0.6875rem] text-sub">Còn lại</div>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme">
            Lộ trình câu hỏi ({totalQuestions} từ)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {Array.from({ length: totalQuestions }, (_, idx) => {
              const isCurrent = idx === quizIndex;
              const isDone = answeredByIndex[idx] !== undefined;
              const labelWord = vocabs[idx]?.word;
              return (
                <span
                  key={idx}
                  title={labelWord ? `Câu ${idx + 1}: ${labelWord}` : `Câu ${idx + 1}`}
                  className={`h-7 min-w-7 px-2 rounded-md text-xs font-bold inline-flex items-center justify-center border tabular-nums ${
                    isCurrent
                      ? "bg-brand border-brand text-[var(--color-primary-contrast)]"
                      : isDone
                      ? "bg-emerald-tint border-emerald-accent/40 text-emerald-text"
                      : "bg-surface border-theme text-sub"
                  }`}
                >
                  {idx + 1}
                </span>
              );
            })}
          </div>
          <p className="text-[0.71875rem] text-muted-theme pt-1 leading-relaxed">
            Phím tắt nhanh: nhấn <kbd className="font-mono font-semibold text-sub">1–4</kbd> chọn đáp án,{" "}
            <kbd className="font-mono font-semibold text-sub">Enter</kbd> qua câu,{" "}
            <kbd className="font-mono font-semibold text-sub">P</kbd> nghe phát âm.
          </p>
        </div>
      </aside>
    </div>
  );
}
