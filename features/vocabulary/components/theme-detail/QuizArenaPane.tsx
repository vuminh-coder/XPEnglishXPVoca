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
                ? "text-[#0059bb] dark:text-sky-400"
                : "text-slate-400 dark:text-slate-500"
            }`}
          />
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Kết quả bài kiểm tra
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
            {percentage}% chính xác
          </h2>
          <p className="text-[14px] text-slate-600 dark:text-slate-300">
            Bạn trả lời đúng{" "}
            <span className="font-bold text-slate-900 dark:text-white">{quizScore}</span> trên{" "}
            <span className="font-bold text-slate-900 dark:text-white">{totalQuestions}</span> câu hỏi.
          </p>
        </div>

        <div className="max-w-sm mx-auto space-y-2">
          <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0059bb] dark:bg-sky-400 transition-all duration-500"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0059bb] hover:bg-[#004696] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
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
        <p className="text-[15px] font-bold text-slate-800 dark:text-slate-100">
          Chưa đủ từ vựng để tạo bài kiểm tra
        </p>
        <p className="text-[13px] text-slate-500 dark:text-slate-400">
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
        <div className="pb-3.5 border-b border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-[13px]">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Câu {quizIndex + 1} / {totalQuestions}
            </span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {quizScore} câu đúng
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0059bb] dark:bg-sky-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Chọn nghĩa tiếng Việt đúng cho từ sau
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
              {currentQuizItem.word}
            </h2>
            {currentQuizItem.pos && (
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400">
                {currentQuizItem.pos}
              </span>
            )}
            {currentQuizItem.phonetic && (
              <span className="font-mono text-[14px] text-slate-500 dark:text-slate-400">
                {currentQuizItem.phonetic}
              </span>
            )}
            <button
              type="button"
              onClick={() => onSpeak(currentQuizItem.word)}
              aria-label={`Nghe phát âm ${currentQuizItem.word}`}
              className="w-8 h-8 rounded-full border border-slate-200/90 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-[#0059bb]/50 hover:text-[#0059bb] dark:hover:text-sky-400 flex items-center justify-center transition-colors cursor-pointer"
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
              "border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 hover:border-[#0059bb]/50 dark:hover:border-sky-400/50";

            if (isQuizSubmitted) {
              if (isCorrectOption) {
                styleClasses =
                  "border-2 border-emerald-500 dark:border-emerald-400 bg-emerald-50/85 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-100";
              } else if (isSelected) {
                styleClasses =
                  "border-2 border-rose-500 dark:border-rose-400 bg-rose-50/85 dark:bg-rose-950/35 text-rose-950 dark:text-rose-100";
              } else {
                styleClasses =
                  "border border-slate-200/70 dark:border-slate-800/70 bg-white/50 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 opacity-60";
              }
            }

            return (
              <button
                key={`${quizIndex}-${idx}`}
                type="button"
                disabled={isQuizSubmitted}
                onClick={() => onAnswerQuiz(idx)}
                className={`w-full text-left px-4 py-3.5 rounded-xl flex items-start gap-3 transition-colors ${
                  !isQuizSubmitted ? "cursor-pointer" : "cursor-default"
                } ${styleClasses}`}
              >
                <span
                  className={`w-6 h-6 rounded-md text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 border ${
                    isQuizSubmitted && isCorrectOption
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : isQuizSubmitted && isSelected
                      ? "border-rose-500 bg-rose-500 text-white"
                      : "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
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
                <span className="text-[14px] font-medium leading-snug">{optionText}</span>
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
              className={`text-[13px] font-bold ${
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
              <p className="text-[12.5px] italic text-slate-600 dark:text-slate-400">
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[13px] font-semibold text-slate-600 dark:text-slate-300 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Câu trước</span>
          </button>

          <button
            type="button"
            onClick={onNextQuestion}
            disabled={!isQuizSubmitted}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0059bb] hover:bg-[#004696] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-[13px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            <span>{quizIndex + 1 === totalQuestions ? "Xem kết quả" : "Câu tiếp theo"}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* RIGHT RAIL (4/12): Live Quiz Progress & Question Overview */}
      <aside className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-7 space-y-5 min-w-0 pt-5 lg:pt-0 border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800">
        <div className="space-y-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Tiến độ bài kiểm tra
          </p>
          <div className="grid grid-cols-3 gap-2 text-center border-y border-slate-200/75 dark:border-slate-800 py-3">
            <div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
                {answeredCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Đã trả lời</div>
            </div>
            <div className="border-x border-slate-200/75 dark:border-slate-800">
              <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {quizScore}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Câu đúng</div>
            </div>
            <div>
              <div className="text-lg font-extrabold text-slate-500 dark:text-slate-400 tabular-nums">
                {remainingCount}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Còn lại</div>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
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
                      ? "bg-[#0059bb] border-[#0059bb] text-white"
                      : isDone
                      ? "bg-emerald-50/85 dark:bg-emerald-950/45 border-emerald-300/80 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                      : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {idx + 1}
                </span>
              );
            })}
          </div>
          <p className="text-[11.5px] text-slate-400 dark:text-slate-500 pt-1 leading-relaxed">
            Phím tắt nhanh: nhấn <kbd className="font-mono font-semibold text-slate-500 dark:text-slate-400">1–4</kbd> chọn đáp án,{" "}
            <kbd className="font-mono font-semibold text-slate-500 dark:text-slate-400">Enter</kbd> qua câu,{" "}
            <kbd className="font-mono font-semibold text-slate-500 dark:text-slate-400">P</kbd> nghe phát âm.
          </p>
        </div>
      </aside>
    </div>
  );
}
