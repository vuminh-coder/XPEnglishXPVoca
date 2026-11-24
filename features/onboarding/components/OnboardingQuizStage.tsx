"use client";
import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { PUBLIC_PLACEMENT_QUESTIONS } from "../data/placementQuestions";

export interface ExistingOnboardingPlanSummary {
  targetExam: string;
  targetScore: number | null;
  currentLevel: string | null;
  weeklyHours: number;
}

interface OnboardingQuizStageProps {
  currentIndex: number;
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
  answers: Record<number, number>;
  onSelectAnswer: (questionId: number, optionIndex: number) => void;
  onProceedToGoal: () => void;
  onSkipToQuickGoal: () => void;
  existingPlan: ExistingOnboardingPlanSummary | null;
  hasCompletedPlacement: boolean;
}

export function OnboardingQuizStage({
  currentIndex,
  setCurrentIndex,
  answers,
  onSelectAnswer,
  onProceedToGoal,
  onSkipToQuickGoal,
  existingPlan,
  hasCompletedPlacement,
}: OnboardingQuizStageProps) {
  const question = PUBLIC_PLACEMENT_QUESTIONS[currentIndex];
  const answeredCount = PUBLIC_PLACEMENT_QUESTIONS.filter(
    (q) => answers[q.id] !== undefined
  ).length;
  const allAnswered = answeredCount === PUBLIC_PLACEMENT_QUESTIONS.length;
  const isLastQuestion = currentIndex === PUBLIC_PLACEMENT_QUESTIONS.length - 1;
  const currentChoice = answers[question.id];
  const progressBarWidth = Math.max(
    8,
    Math.round((answeredCount / PUBLIC_PLACEMENT_QUESTIONS.length) * 100)
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      const keyUpper = e.key.toUpperCase();
      if (e.key >= "1" && e.key <= "4") {
        e.preventDefault();
        onSelectAnswer(question.id, Number(e.key) - 1);
      } else if (["A", "B", "C", "D"].includes(keyUpper)) {
        e.preventDefault();
        onSelectAnswer(question.id, keyUpper.charCodeAt(0) - 65);
      } else if (e.key === "ArrowLeft" && currentIndex > 0) {
        e.preventDefault();
        setCurrentIndex((prev) => Math.max(0, prev - 1));
      } else if (e.key === "ArrowRight" && currentIndex < PUBLIC_PLACEMENT_QUESTIONS.length - 1) {
        e.preventDefault();
        setCurrentIndex((prev) => Math.min(PUBLIC_PLACEMENT_QUESTIONS.length - 1, prev + 1));
      } else if (e.key === "Enter" && currentChoice !== undefined) {
        e.preventDefault();
        if (!isLastQuestion) {
          setCurrentIndex((prev) => prev + 1);
        } else if (allAnswered) {
          onProceedToGoal();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    question.id,
    currentIndex,
    currentChoice,
    isLastQuestion,
    allAnswered,
    onSelectAnswer,
    onProceedToGoal,
    setCurrentIndex,
  ]);

  const difficultyMeta =
    question.difficulty === "easy"
      ? { label: "Cơ bản", cls: "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50" }
      : question.difficulty === "medium"
      ? { label: "Trung bình", cls: "text-[#0059bb] dark:text-sky-300 bg-blue-50 dark:bg-sky-950/50" }
      : { label: "Nâng cao", cls: "text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50" };

  return (
    <div className="space-y-5">
      {(existingPlan || hasCompletedPlacement) && (
        <div className="py-2 pl-3.5 border-l-2 border-[#0059bb] dark:border-sky-400 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="text-slate-600 dark:text-slate-300 font-medium">
            {existingPlan ? (
              <span>
                Lộ trình hiện tại:{" "}
                <strong className="text-slate-900 dark:text-white">
                  {existingPlan.targetExam}
                  {existingPlan.targetScore ? ` ${existingPlan.targetScore}` : ""}
                </strong>{" "}
                · Trình độ{" "}
                <strong className="text-[#0059bb] dark:text-sky-400">
                  {existingPlan.currentLevel || "Intermediate"}
                </strong>
                .{" "}
              </span>
            ) : null}
            {hasCompletedPlacement && (
              <span className="text-slate-500 dark:text-slate-400">
                Làm lại sẽ cập nhật trình độ &amp; lộ trình mới (XP khởi đầu chỉ cộng 1 lần).
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onSkipToQuickGoal}
            className="text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline shrink-0 text-left sm:text-right cursor-pointer"
          >
            Chỉ cập nhật mục tiêu →
          </button>
        </div>
      )}

      {/* Unboxed Two-Column Studio (8/12 Question Flow + 4/12 Question Navigator) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
        {/* Left: Unboxed Question & 2-Column Options */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
              <span className="font-mono text-slate-900 dark:text-white">
                Câu {currentIndex + 1} / {PUBLIC_PLACEMENT_QUESTIONS.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{question.topic}</span>
            </div>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md ${difficultyMeta.cls}`}>
              {difficultyMeta.label}
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Chọn đáp án đúng nhất để điền vào chỗ trống:
            </p>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900 dark:text-white leading-snug">
              {question.text}
            </h2>
          </div>

          {/* 2-Column Answer Grid */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            role="radiogroup"
            aria-label={`Các lựa chọn cho câu ${currentIndex + 1}`}
          >
            {question.options.map((option, optIdx) => {
              const isSelected = currentChoice === optIdx;
              const letter = String.fromCharCode(65 + optIdx);
              return (
                <button
                  key={optIdx}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectAnswer(question.id, optIdx)}
                  className={`w-full px-4 py-3.5 rounded-xl text-sm font-semibold text-left transition-colors border flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                    isSelected
                      ? "border-[#0059bb] bg-blue-50/70 dark:bg-sky-950/40 text-[#0059bb] dark:text-sky-300"
                      : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/70 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono shrink-0 ${
                        isSelected
                          ? "bg-[#0059bb] text-white"
                          : "bg-[#f5f7fa] dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="truncate">{option}</span>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="w-4.5 h-4.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Hairline Navigation Actions */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center justify-between sm:justify-start gap-4">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                className="h-10 px-4 rounded-xl border border-slate-200/90 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Câu trước</span>
              </button>

              <button
                type="button"
                onClick={onSkipToQuickGoal}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors cursor-pointer"
              >
                Tự chọn trình độ
              </button>
            </div>

            {!isLastQuestion ? (
              <button
                type="button"
                disabled={currentChoice === undefined}
                onClick={() => setCurrentIndex((prev) => prev + 1)}
                className="h-10 px-6 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>Câu tiếp theo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!allAnswered}
                onClick={onProceedToGoal}
                className="h-10 px-6 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {allAnswered
                    ? "Tiếp tục chọn mục tiêu"
                    : `Còn ${PUBLIC_PLACEMENT_QUESTIONS.length - answeredCount} câu chưa chọn`}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Unboxed Question Navigator & Shortcut Guide */}
        <aside className="lg:col-span-4 lg:border-l lg:border-slate-200/80 dark:lg:border-slate-800 lg:pl-7 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-300">
              Danh sách câu hỏi
            </span>
            <span className="font-mono font-bold tabular-nums text-slate-500 dark:text-slate-400">
              {answeredCount}/{PUBLIC_PLACEMENT_QUESTIONS.length} đã chọn
            </span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0059bb] dark:bg-sky-400 transition-all duration-300"
              style={{ width: `${progressBarWidth}%` }}
            />
          </div>

          <div
            className="grid grid-cols-5 gap-2"
            role="tablist"
            aria-label="Chọn câu hỏi đánh giá"
          >
            {PUBLIC_PLACEMENT_QUESTIONS.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[q.id] !== undefined;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Câu ${idx + 1}${isAnswered ? " (đã chọn)" : ""}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`h-9 rounded-lg text-xs font-bold font-mono tabular-nums transition-colors border cursor-pointer ${
                    isCurrent
                      ? "bg-[#0059bb] border-[#0059bb] text-white"
                      : isAnswered
                      ? "bg-blue-50 dark:bg-sky-950/50 border-blue-200 dark:border-sky-800 text-[#0059bb] dark:text-sky-300"
                      : "bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800 text-slate-500 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
            <p className="font-semibold text-slate-700 dark:text-slate-300">Phím tắt nhanh</p>
            <p>Phím A–D hoặc 1–4 để chọn đáp án · Enter để sang câu tiếp · ← / → để chuyển câu.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
