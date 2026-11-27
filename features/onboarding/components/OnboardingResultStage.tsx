"use client";
import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
  Zap,
} from "lucide-react";
import type { PlacementEvaluationResult } from "../services/placementEvaluator";
import type { StudyPlan } from "@/stores/studyPlanStore";

export interface CompletedOnboardingData {
  mode: "placement" | "quick_goal";
  evaluation: PlacementEvaluationResult;
  studyPlan: StudyPlan;
  xpAwarded: number;
  isRetake: boolean;
}

interface OnboardingResultStageProps {
  result: CompletedOnboardingData;
  onRetake: () => void;
  onGoDashboard: () => void;
}

export function OnboardingResultStage({
  result,
  onRetake,
  onGoDashboard,
}: OnboardingResultStageProps) {
  const [filterMode, setFilterMode] = useState<"all" | "wrong">("all");
  const { evaluation, studyPlan, xpAwarded, isRetake } = result;
  const firstDayTask = studyPlan.dailyTasks?.[0];

  const wrongItems = evaluation.breakdown.filter((b) => !b.isCorrect);
  const visibleBreakdown =
    filterMode === "wrong" ? wrongItems : evaluation.breakdown;

  const targetDisplay =
    studyPlan.targetExam === "IELTS"
      ? `IELTS Band ${studyPlan.targetScore}.0`
      : studyPlan.targetExam === "GENERAL"
      ? `Giao tiếp · ${studyPlan.targetScore} từ/ngày`
      : `TOEIC ${studyPlan.targetScore}`;

  return (
    <div className="space-y-7">
      {/* Unboxed Two-Column Editorial Summary (Hairline Divider, Zero Nested Boxes) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 pb-6 border-b border-theme items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-brand-tint text-brand-text">
              Chuẩn {evaluation.cefrRange}
            </span>
            {xpAwarded > 0 ? (
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1 tabular-nums">
                <Zap className="w-3.5 h-3.5" />+{xpAwarded} XP Khởi Đầu
              </span>
            ) : isRetake && result.mode === "placement" ? (
              <span className="text-xs font-semibold text-sub">
                Đã cập nhật trình độ mới (XP khởi đầu chỉ cộng lần đầu)
              </span>
            ) : null}
          </div>

          <h2 className="text-2xl sm:text-3xl font-display font-black text-main tracking-tight">
            Trình độ hiện tại: {evaluation.labelVn}
          </h2>
          <p className="text-sm text-sub leading-relaxed max-w-2xl">
            {evaluation.summaryVn}
          </p>

          {evaluation.breakdown.length > 0 && (
            <div className="grid grid-cols-2 gap-6 pt-3 border-t border-theme max-w-sm">
              <div>
                <div className="text-xl font-display font-black text-brand-text tabular-nums">
                  {evaluation.correctCount}/{evaluation.totalQuestions}
                </div>
                <div className="text-xs text-sub font-medium">
                  Câu trả lời đúng
                </div>
              </div>
              <div>
                <div className="text-xl font-display font-black text-main tabular-nums">
                  {evaluation.score}/{evaluation.maxScore}
                </div>
                <div className="text-xs text-sub font-medium">
                  Điểm trọng số
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Activated 30-Day StudyPlan & Day 1 Task */}
        <div className="lg:col-span-5 lg:border-l lg:border-theme lg:pl-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-text flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" /> Lộ trình 30 ngày đã lưu
            </span>
            <span className="text-xs font-mono font-semibold text-sub tabular-nums">
              {studyPlan.weeklyHours}h/tuần
            </span>
          </div>

          <div className="text-lg font-display font-bold text-main">
            Mục tiêu: {targetDisplay}
          </div>

          {firstDayTask && (
            <div className="p-3.5 rounded-xl bg-surface-hover/85 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-sub">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-brand-text" />
                  Nhiệm vụ Ngày 1
                </span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  +{firstDayTask.xpReward || 25} XP
                </span>
              </div>
              <p className="text-xs text-main font-medium leading-relaxed">
                {firstDayTask.description}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Link
              href={evaluation.recommendedStartPath}
              className="text-xs font-bold text-brand-text hover:underline inline-flex items-center gap-1.5"
            >
              <span>{evaluation.recommendedStartLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Unboxed 2-Column Diagnostic Review Breakdown */}
      {evaluation.breakdown.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-theme">
            <h3 className="text-sm font-display font-bold text-main flex items-center gap-2">
              <Compass className="w-4 h-4 text-brand-text" />
              <span>Phân tích chi tiết &amp; giải thích ngữ pháp</span>
            </h3>

            <div className="inline-flex items-center gap-4">
              <button
                type="button"
                onClick={() => setFilterMode("all")}
                className={`pb-1 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                  filterMode === "all"
                    ? "border-brand text-brand-text"
                    : "border-transparent text-sub hover:text-main"
                }`}
              >
                Tất cả ({evaluation.breakdown.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode("wrong")}
                className={`pb-1 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                  filterMode === "wrong"
                    ? "border-rose-500 text-rose-600 dark:text-rose-400"
                    : "border-transparent text-sub hover:text-main"
                }`}
              >
                Câu cần ôn ({wrongItems.length})
              </button>
            </div>
          </div>

          {visibleBreakdown.length === 0 ? (
            <p className="py-4 text-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Xuất sắc — bạn trả lời đúng 100% tất cả các câu hỏi!
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
              {visibleBreakdown.map((item) => {
                const correctText = item.options[item.correctIndex];
                const chosenText =
                  item.selectedIndex !== null ? item.options[item.selectedIndex] : "Chưa chọn";
                return (
                  <div
                    key={item.id}
                    className="pb-4 border-b border-theme flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {item.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-main">
                          Câu {item.id}: {item.text.replace("___", `[${correctText}]`)}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
                          <span className="text-sub">
                            {item.topic}
                          </span>
                          {!item.isCorrect && (
                            <span className="text-rose-600 dark:text-rose-400">
                              Chọn: <strong>{chosenText}</strong> → Đúng:{" "}
                              <strong className="text-emerald-600 dark:text-emerald-400">{correctText}</strong>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-sub leading-relaxed">
                          {item.explanationVn}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-sub shrink-0">
                      {item.difficulty === "easy" ? "Dễ" : item.difficulty === "medium" ? "TB" : "Khó"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Primary Action Footer */}
      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-theme">
        <button
          type="button"
          onClick={onRetake}
          className="h-10 px-4 rounded-xl border border-theme-strong text-xs font-bold text-main hover:bg-surface-hover inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Làm lại bài kiểm tra</span>
        </button>

        <button
          type="button"
          onClick={onGoDashboard}
          className="h-10.5 px-6 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Vào Dashboard Bắt Đầu Học</span>
        </button>
      </div>
    </div>
  );
}
