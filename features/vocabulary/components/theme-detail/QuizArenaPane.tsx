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
                ? "text-amber-500 dark:text-amber-400"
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
            className="inline-flex items-center gap-2 h-10 px-6 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-semibold font-sans transition-colors cursor-pointer"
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
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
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
              <span className="font-sans font-medium text-[0.9375rem] text-sub">
                {currentQuizItem.phonetic}
              </span>
            )}
            <button
              type="button"
              onClick={() => onSpeak(currentQuizItem.word)}
              aria-label={`Nghe phát âm ${currentQuizItem.word}`}
              className="w-9 h-9 rounded-full bg-surface-input border border-theme hover:bg-surface hover:border-brand-subtle text-sub hover:text-brand-text flex items-center justify-center transition-colors cursor-pointer"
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
              "border border-theme bg-surface-input/75 text-main hover:bg-surface hover:border-brand-subtle";
            let letterClasses = "text-brand-text";

            if (isQuizSubmitted) {
              if (isCorrectOption) {
                styleClasses =
                  "border-2 border-emerald-500 dark:border-emerald-400 bg-emerald-50/85 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100";
                letterClasses = "text-emerald-600 dark:text-emerald-400";
              } else if (isSelected) {
                styleClasses =
                  "border-2 border-rose-500 dark:border-rose-400 bg-rose-50/85 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100";
                letterClasses = "text-rose-600 dark:text-rose-400";
              } else {
                styleClasses =
                  "border border-slate-200/70 dark:border-slate-800/70 bg-white/50 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 opacity-60";
                letterClasses = "text-muted-theme";
              }
            }

            return (
              <button
                key={`${quizIndex}-${idx}`}
                type="button"
                disabled={isQuizSubmitted}
                onClick={() => onAnswerQuiz(idx)}
                className={`w-full text-left px-4 py-3.5 rounded-[20px] flex items-start gap-3 transition-colors ${
                  !isQuizSubmitted ? "cursor-pointer" : "cursor-default"
                } ${styleClasses}`}
              >
                <span
                  className={`min-w-[1.25rem] pt-0.5 text-[0.9375rem] sm:text-base font-extrabold font-sans leading-snug inline-flex items-center justify-center shrink-0 ${letterClasses}`}
                >
                  {isQuizSubmitted && isCorrectOption ? (
                    <Check className="w-4 h-4 mt-0.5" />
                  ) : isQuizSubmitted && isSelected ? (
                    <X className="w-4 h-4 mt-0.5" />
                  ) : (
                    <>
                      {optionLetters[idx] ?? idx + 1}
                      <span className="sr-only"> </span>
                    </>
                  )}
                </span>{" "}
                <span className="text-[0.9375rem] font-medium font-sans leading-snug">{optionText}</span>
              </button>
            );
          })}
        </div>

        {isQuizSubmitted && (
          <div
            className={`pl-4 py-1 border-l-2 space-y-1 ${
              isCorrectChoice
                ? "border-emerald-500 dark:border-emerald-400"
                : "border-rose-500 dark:border-rose-400"
            }`}
          >
            <p
              className={`text-[0.8125rem] font-bold ${
                isCorrectChoice
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-rose-700 dark:text-rose-300"
              }`}
            >
              {isCorrectChoice
                ? "Chính xác!"
                : `Đáp án đúng: ${currentQuizItem.definitionVn}`}
            </p>
            {currentQuizItem.examples && currentQuizItem.examples.length > 0 && (
              <p className="text-[0.78125rem] italic text-slate-600 dark:text-slate-400">
                Ví dụ: “{currentQuizItem.examples[0]}”
              </p>
            )}
          </div>
        )}

        <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onPrevQuestion}
            disabled={quizIndex === 0}
            className="inline-flex items-center gap-1.5 h-10 px-4 sm:px-5 rounded-full bg-surface-input border border-theme text-xs sm:text-sm font-semibold font-sans text-main hover:bg-surface disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Câu trước</span>
          </button>

          <button
            type="button"
            onClick={onNextQuestion}
            disabled={!isQuizSubmitted}
            className="inline-flex items-center gap-1.5 h-10 px-5 sm:px-6 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-semibold font-sans disabled:bg-surface-input disabled:text-muted-theme disabled:border disabled:border-theme disabled:cursor-not-allowed cursor-pointer transition-colors"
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
              <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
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
                  className={`h-8 min-w-8 px-2.5 rounded-full text-xs font-bold font-sans inline-flex items-center justify-center border tabular-nums ${
                    isCurrent
                      ? "bg-brand border-brand text-white"
                      : isDone
                      ? "bg-emerald-50/85 dark:bg-emerald-950/45 border-emerald-300/80 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                      : "bg-surface-input border-theme text-sub"
                  }`}
                >
                  {idx + 1}
                </span>
              );
            })}
          </div>
          <p className="text-[0.71875rem] text-muted-theme pt-1 leading-relaxed">
            Phím tắt nhanh: nhấn <kbd className="px-1.5 py-0.5 rounded bg-surface-input border border-theme font-sans font-semibold text-sub">1–4</kbd> chọn đáp án,{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-surface-input border border-theme font-sans font-semibold text-sub">Enter</kbd> qua câu,{" "}
            <kbd className="px-1.5 py-0.5 rounded bg-surface-input border border-theme font-sans font-semibold text-sub">P</kbd> nghe phát âm.
          </p>
        </div>
      </aside>
    </div>
  );
}
