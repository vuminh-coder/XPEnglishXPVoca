"use client";
import React from "react";
import { ArrowLeft, Check, Loader2, Sparkles, HelpCircle } from "lucide-react";
import {
  LEVEL_METADATA,
  ONBOARDING_EXAM_CONFIGS,
  OnboardingExamTarget,
  PlacementLevelCode,
  WEEKLY_HOURS_OPTIONS,
} from "../data/placementQuestions";

interface OnboardingGoalStageProps {
  mode: "placement" | "quick_goal";
  selectedLevel: PlacementLevelCode;
  setSelectedLevel: (lvl: PlacementLevelCode) => void;
  targetExam: OnboardingExamTarget;
  onChangeExam: (exam: OnboardingExamTarget) => void;
  targetScore: number;
  setTargetScore: (score: number) => void;
  weeklyHours: number;
  setWeeklyHours: (hours: number) => void;
  isSubmitting: boolean;
  submitError: string | null;
  onBackToQuiz: () => void;
  onSubmit: () => void;
}

export function OnboardingGoalStage({
  mode,
  selectedLevel,
  setSelectedLevel,
  targetExam,
  onChangeExam,
  targetScore,
  setTargetScore,
  weeklyHours,
  setWeeklyHours,
  isSubmitting,
  submitError,
  onBackToQuiz,
  onSubmit,
}: OnboardingGoalStageProps) {
  const activeExamConfig =
    ONBOARDING_EXAM_CONFIGS.find((c) => c.id === targetExam) || ONBOARDING_EXAM_CONFIGS[0];
  const activePace =
    WEEKLY_HOURS_OPTIONS.find((w) => w.value === weeklyHours) || WEEKLY_HOURS_OPTIONS[1];
  const activeScoreLabel =
    activeExamConfig.scores.find((s) => s.value === targetScore)?.label || String(targetScore);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-start">
      {/* Left 8 Columns: Unboxed Configuration Controls */}
      <div className="lg:col-span-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3.5 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-white">
              Thiết lập mục tiêu &amp; nhịp độ học tập
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {mode === "placement"
                ? "Hệ thống kết hợp kết quả bài kiểm tra 10 câu với mục tiêu dưới đây để sinh lộ trình 30 ngày."
                : "Chọn trình độ hiện tại và mục tiêu của bạn để khởi tạo lộ trình 30 ngày."}
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToQuiz}
            className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-sky-400 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{mode === "placement" ? "Xem lại câu trả lời" : "Làm bài test 10 câu"}</span>
          </button>
        </div>

        {/* Direct Self-Selected Level (Only when skipping quiz - Rule 14 visible inline) */}
        {mode === "quick_goal" && (
          <div className="space-y-2.5">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Trình độ hiện tại của bạn
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Trình độ hiện tại">
              {(["Beginner", "Intermediate", "Advanced"] as const).map((lvl) => {
                const meta = LEVEL_METADATA[lvl];
                const isActive = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    role="radio"
                    aria-checked={isActive}
                    onClick={() => setSelectedLevel(lvl)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      isActive
                        ? "border-[#0059bb] bg-blue-50/70 dark:bg-sky-950/40 text-[#0059bb] dark:text-sky-300"
                        : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {meta.labelVn}
                      </span>
                      {isActive && <Check className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />}
                    </div>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Chuẩn {meta.cefrRange}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 1. Target Exam / Focus Track */}
        <div className="space-y-2.5">
          <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
            1. Chọn trọng tâm học tập
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Trọng tâm học tập">
            {ONBOARDING_EXAM_CONFIGS.map((cfg) => {
              const isActive = targetExam === cfg.id;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => onChangeExam(cfg.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    isActive
                      ? "border-[#0059bb] bg-blue-50/70 dark:bg-sky-950/40"
                      : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${
                        isActive
                          ? "text-[#0059bb] dark:text-sky-300"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {cfg.label}
                    </span>
                    {isActive && <Check className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                    {cfg.shortDesc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2 & 3. Target Score & Weekly Pace in Two Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
          <div className="space-y-2.5">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              2. {activeExamConfig.scoreLabel}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {activeExamConfig.scores.map((item) => {
                const isActive = targetScore === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setTargetScore(item.value)}
                    className={`h-9.5 px-3 rounded-xl border text-xs font-bold font-mono tabular-nums transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#0059bb] border-[#0059bb] text-white"
                        : "bg-white dark:bg-slate-900/70 border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              3. Thời lượng luyện tập mỗi tuần
            </span>
            <div className="grid grid-cols-2 gap-2">
              {WEEKLY_HOURS_OPTIONS.map((opt) => {
                const isActive = weeklyHours === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setWeeklyHours(opt.value)}
                    className={`h-9.5 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                      isActive
                        ? "bg-blue-50 dark:bg-sky-950/50 border-[#0059bb] text-[#0059bb] dark:text-sky-300"
                        : "bg-white dark:bg-slate-900/70 border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right 4 Columns: Unboxed Summary & Single Primary Submit CTA */}
      <aside className="lg:col-span-4 lg:border-l lg:border-slate-200/80 dark:lg:border-slate-800 lg:pl-7 space-y-4">
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Tóm tắt kế hoạch
          </h3>
          <dl className="divide-y divide-slate-200/70 dark:divide-slate-800 text-xs">
            <div className="py-2 flex items-center justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Trọng tâm</dt>
              <dd className="font-bold text-slate-900 dark:text-white">{activeExamConfig.label}</dd>
            </div>
            <div className="py-2 flex items-center justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Mục tiêu</dt>
              <dd className="font-mono font-bold text-[#0059bb] dark:text-sky-400">{activeScoreLabel}</dd>
            </div>
            <div className="py-2 flex items-center justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Nhịp độ gợi ý</dt>
              <dd className="font-bold text-slate-900 dark:text-white tabular-nums">
                {activePace.dailyMinutes} phút/ngày
              </dd>
            </div>
          </dl>
        </div>

        {submitError && (
          <div
            role="alert"
            className="py-2 pl-3 border-l-2 border-rose-500 text-xs font-medium text-rose-700 dark:text-rose-300 flex items-center gap-2"
          >
            <HelpCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={isSubmitting}
          onClick={onSubmit}
          className="w-full h-11 px-5 rounded-xl bg-[#0059bb] hover:bg-[#004696] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Đang chấm &amp; tạo lộ trình...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>
                {mode === "placement"
                  ? "Chấm Điểm & Tạo Lộ Trình"
                  : "Lưu Mục Tiêu & Tạo Lộ Trình"}
              </span>
            </>
          )}
        </button>

        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {mode === "placement"
            ? "Bài kiểm tra được chấm trực tiếp ở máy chủ và sinh giáo trình 30 ngày phù hợp."
            : "Giáo trình 30 ngày mới sẽ thay thế kế hoạch học tập cũ của bạn."}
        </p>
      </aside>
    </div>
  );
}
