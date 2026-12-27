"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Trophy,
  Sparkles,
  Target,
  CheckCircle,
  RotateCcw,
  Mic,
  Headphones,
  Brain,
  ChevronRight,
} from "lucide-react";
import { LessonCoverImage } from "@/shared/components/feedback/LessonCoverImage";
import { formatLevelBadge } from "./InteractiveTranscriptSidebar";

export interface UnifiedCompletionScreenProps {
  practiceMode: "dictation" | "shadowing";
  currentLesson: any;
  lessonsList: any[];
  totalSentencesCount: number;
  completedCount?: number;
  xpEarned?: number;
  elapsedTime: number;
  accuracy?: number | null;
  onRestart: () => void;
  onSwitchPracticeMode: (nextMode: "dictation" | "shadowing") => void;
  onNextLesson?: (nextLessonId: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onBackToListing: () => void;
  onOpenQuiz?: () => void;
  roadmapReturnUrl?: string;
  roadmapUnitNumber?: number;
  formatElapsedTime: (sec: number) => string;
}

export const UnifiedCompletionScreen: React.FC<UnifiedCompletionScreenProps> = ({
  practiceMode,
  currentLesson,
  lessonsList,
  totalSentencesCount,
  completedCount,
  xpEarned,
  elapsedTime,
  accuracy = 100,
  onRestart,
  onSwitchPracticeMode,
  onNextLesson,
  onSelectLesson,
  onBackToListing,
  onOpenQuiz,
  roadmapReturnUrl,
  roadmapUnitNumber,
  formatElapsedTime,
}) => {
  const currentLessonIndex = lessonsList.findIndex(
    (l) => l.id === currentLesson?.id
  );
  const hasNextLesson =
    currentLessonIndex >= 0 && currentLessonIndex + 1 < lessonsList.length;
  const nextLesson = hasNextLesson ? lessonsList[currentLessonIndex + 1] : null;

  const isShadowing = practiceMode === "shadowing";
  const resolvedCompletedCount =
    completedCount !== undefined ? completedCount : totalSentencesCount;
  const isFullyCompleted =
    totalSentencesCount > 0 && resolvedCompletedCount >= totalSentencesCount;
  const resolvedXpEarned =
    xpEarned !== undefined ? xpEarned : isFullyCompleted ? 50 : 0;
  const hasAccuracyValue = typeof accuracy === "number" && Number.isFinite(accuracy);
  const hasAiComprehension = Boolean(
    currentLesson?.videoMetadata ||
      currentLesson?.sourceType === "YOUTUBE" ||
      currentLesson?.audioUrl?.includes("youtube") ||
      currentLesson?.quiz
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.99 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full min-h-[calc(100vh-60px)] flex flex-col justify-between p-4 sm:p-6 lg:p-8 space-y-6 max-w-6xl mx-auto font-sans"
    >
      {/* 1. Top Navigation Bar */}
      <div className="flex items-center justify-between border-b border-theme pb-4 gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToListing}
            className="h-8 px-2 -ml-1 rounded-xl text-sub hover:text-brand-text hover:bg-surface-hover text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
            <span>Quay lại</span>
          </button>
          <span className="text-xs font-mono font-bold text-brand-text pl-2.5 border-l border-theme shrink-0 leading-none">
            {formatLevelBadge(currentLesson?.level)}
          </span>
          <h2 className="text-sm sm:text-base font-bold text-main font-display truncate max-w-xl">
            {currentLesson?.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
          <Clock className="w-3.5 h-3.5" />
          <span className="tabular-nums">{formatElapsedTime(elapsedTime)}</span>
        </div>
      </div>

      {/* 2. Center-Stage Celebration Hero */}
      <div className="py-6 sm:py-8 px-4 sm:px-8 border-b border-theme flex flex-col items-center text-center relative overflow-hidden">
        <div className="relative mb-3.5 flex items-center justify-center">
          <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-amber-500 text-white flex items-center justify-center">
            <Trophy className="w-9 h-9 sm:w-10 sm:h-10 stroke-[2.2]" />
          </div>
          <Sparkles className="w-5 h-5 text-amber-400 absolute -top-1 -right-1 animate-pulse" />
        </div>

        <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-main font-display tracking-tight">
          {resolvedCompletedCount === 0
            ? isShadowing
              ? "Đã kết thúc lượt xem Shadowing"
              : "Đã kết thúc lượt xem Dictation"
            : !isFullyCompleted
              ? isShadowing
                ? "Đã kết thúc lượt luyện Shadowing"
                : "Đã kết thúc lượt luyện Dictation"
              : isShadowing
                ? "Chúc Mừng! Bạn Đã Hoàn Thành Bài Shadowing!"
                : "Chúc Mừng! Bạn Đã Hoàn Thành Bài Dictation!"}
        </h3>
        <p className="text-xs sm:text-sm font-medium text-sub mt-1 max-w-md">
          {resolvedCompletedCount === 0
            ? isShadowing
              ? "Bạn chưa thu âm câu nào trong bài này. Hãy chọn làm lại để bắt đầu ghi điểm."
              : "Bạn chưa tự gõ câu nào trong bài này. Hãy chọn làm lại để tích lũy XP."
            : !isFullyCompleted
              ? isShadowing
                ? `Bạn đã luyện ${resolvedCompletedCount}/${totalSentencesCount} câu. Hoàn thành toàn bộ bài để nhận thưởng +50 XP.`
                : `Bạn đã tự nghe và hoàn thành ${resolvedCompletedCount}/${totalSentencesCount} câu. Hoàn thành toàn bộ bài để nhận thưởng +50 XP.`
              : isShadowing
                ? `Bạn đã luyện ${resolvedCompletedCount}/${totalSentencesCount} câu theo ngữ điệu tự nhiên.`
                : `Bạn đã tự nghe và hoàn thành ${resolvedCompletedCount}/${totalSentencesCount} câu trong bài học này.`}
        </p>

        {/* 4 Editorial Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] w-full max-w-3xl mt-7 py-2 border-y border-theme">
          <div className="py-2 px-3 flex flex-col items-center justify-center">
            <span
              className={`text-2xl sm:text-3xl font-black font-sans tabular-nums ${
                resolvedXpEarned > 0
                  ? "text-amber-500 dark:text-amber-400"
                  : "text-sub"
              }`}
            >
              {resolvedXpEarned > 0 ? `+${resolvedXpEarned} XP` : "0 XP"}
            </span>
            <span className="text-xs font-bold text-sub flex items-center gap-1 mt-1">
              <Sparkles
                className={`w-3.5 h-3.5 ${
                  resolvedXpEarned > 0 ? "text-amber-500" : "text-muted-theme"
                }`}
              />
              <span>Thưởng kinh nghiệm</span>
            </span>
          </div>

          <div className="py-2 px-3 flex flex-col items-center justify-center">
            <span
              className={`text-xl sm:text-2xl font-black font-sans tabular-nums ${
                hasAccuracyValue
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-sub"
              }`}
            >
              {hasAccuracyValue
                ? `${Math.max(0, Math.min(100, Math.round(accuracy)))}%`
                : isShadowing
                  ? "Chưa thu câu nào"
                  : "Chưa gõ câu nào"}
            </span>
            <span className="text-xs font-bold text-sub flex items-center gap-1 mt-1">
              <Target
                className={`w-3.5 h-3.5 ${
                  hasAccuracyValue ? "text-emerald-500" : "text-muted-theme"
                }`}
              />
              <span>{isShadowing ? "Điểm phát âm TB" : "Độ chính xác"}</span>
            </span>
          </div>

          <div className="py-2 px-3 flex flex-col items-center justify-center">
            <span className="text-2xl sm:text-3xl font-black font-sans text-brand-text tabular-nums">
              {resolvedCompletedCount}/{totalSentencesCount}
            </span>
            <span className="text-xs font-bold text-sub flex items-center gap-1 mt-1">
              {isShadowing ? (
                <Mic className="w-3.5 h-3.5 text-brand-text" />
              ) : (
                <CheckCircle className="w-3.5 h-3.5 text-brand-text" />
              )}
              <span>
                {isShadowing
                  ? `Đã luyện ${resolvedCompletedCount}/${totalSentencesCount} câu`
                  : `Đã gõ ${resolvedCompletedCount}/${totalSentencesCount} câu`}
              </span>
            </span>
          </div>

          <div className="py-2 px-3 flex flex-col items-center justify-center">
            <span className="text-2xl sm:text-3xl font-black font-mono text-main tabular-nums">
              {formatElapsedTime(elapsedTime)}
            </span>
            <span className="text-[0.71875rem] font-bold text-sub flex items-center gap-1 mt-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Thời gian hoàn thành</span>
            </span>
          </div>
        </div>

        {/* Action Buttons — Strict Rule #18: Single Primary CTA */}
        <div className="flex items-center justify-center gap-2.5 pt-6 flex-wrap w-full">
          <button
            type="button"
            onClick={onRestart}
            className="px-4 py-2.5 rounded-xl bg-surface-hover/85 border border-theme hover:bg-surface-hover text-main font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Luyện lại bài này</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSwitchPracticeMode(isShadowing ? "dictation" : "shadowing")
            }
            className="px-4 py-2.5 rounded-xl bg-surface-hover/85 border border-theme hover:bg-surface-hover text-main font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors active:scale-95"
          >
            {isShadowing ? (
              <>
                <Headphones className="w-4 h-4 text-brand-text" />
                <span>Chuyển sang Dictation bài này</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 text-brand-text" />
                <span>
                  Luyện tiếp Shadowing{" "}
                  <span className="text-violet-600 dark:text-violet-400 font-black">
                    AI
                  </span>
                </span>
              </>
            )}
          </button>

          {hasAiComprehension && currentLesson?.id && (
            <Link
              href={`/study/listening-speaking/video/comprehension/${currentLesson.id}`}
              className="px-4 py-2.5 rounded-xl bg-surface-hover/85 border border-theme hover:bg-violet-500/10 text-main font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors active:scale-95"
            >
              <Brain className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span>
                Đọc hiểu{" "}
                <span className="text-violet-600 dark:text-violet-400 font-black">
                  AI
                </span>{" "}
                <span className="text-amber-600 dark:text-amber-400 font-mono text-xs">
                  (+40 XP)
                </span>
              </span>
            </Link>
          )}

          {currentLesson?.quizzes &&
            currentLesson.quizzes.length > 0 &&
            onOpenQuiz && (
              <button
                type="button"
                onClick={onOpenQuiz}
                className="px-4 py-2.5 rounded-xl bg-surface-hover/85 border border-theme hover:bg-violet-500/10 text-main font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors active:scale-95"
              >
                <Brain className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span>Làm Quiz ({currentLesson.quizzes.length} câu)</span>
              </button>
            )}

          {nextLesson && (
            <button
              type="button"
              onClick={() =>
                onNextLesson
                  ? onNextLesson(nextLesson.id)
                  : onSelectLesson(nextLesson.id)
              }
              className={`px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-colors active:scale-95 ${
                roadmapReturnUrl
                  ? "bg-surface-hover/85 border border-theme hover:bg-surface-hover text-main"
                  : "bg-brand hover:bg-brand-hover text-white"
              }`}
            >
              <span>Bài học tiếp theo</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          )}

          {roadmapReturnUrl && (
            <Link
              href={roadmapReturnUrl}
              className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm shadow-xs flex items-center gap-2 cursor-pointer transition-all active:scale-95"
            >
              <span>
                {roadmapUnitNumber
                  ? `Tiếp tục Lộ trình (Unit ${roadmapUnitNumber})`
                  : "Tiếp tục Lộ trình"}
              </span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </Link>
          )}
        </div>
      </div>

      {/* 3. Recommended Lessons Grid */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-main">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Bài học đề xuất tiếp theo cho bạn:</span>
          </div>
          <button
            type="button"
            onClick={onBackToListing}
            className="text-xs font-semibold text-sub hover:text-main flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>Quay lại kho bài học</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 w-full">
          {lessonsList
            .filter((l) => l.id !== currentLesson?.id)
            .slice(0, 3)
            .map((recLesson) => (
              <motion.div
                key={recLesson.id}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectLesson(recLesson.id)}
                className="p-3.5 rounded-2xl bg-surface border border-theme hover:border-brand/70 transition-all cursor-pointer shadow-2xs hover:shadow-md group flex gap-3.5 items-center relative overflow-hidden"
              >
                <div className="w-[6rem] h-[4.375rem] shrink-0 rounded-xl overflow-hidden relative bg-surface-hover border border-theme shadow-2xs">
                  <LessonCoverImage
                    lesson={recLesson}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    showBadge={false}
                  />
                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded text-[0.59375rem] font-mono font-bold bg-slate-900/90 text-white backdrop-blur-xs z-10 shadow-2xs border border-white/15">
                    {formatLevelBadge(recLesson.level)}
                  </span>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 space-y-1">
                  <span className="text-[0.6875rem] font-extrabold uppercase tracking-wider text-brand-text truncate">
                    {recLesson.category || "Giao tiếp"}
                  </span>
                  <h4 className="text-xs sm:text-[0.8125rem] font-bold text-main group-hover:text-brand-text transition-colors line-clamp-1 leading-snug">
                    {recLesson.title}
                  </h4>
                  <div className="flex items-center justify-between pt-1 border-t border-theme text-[0.6875rem] font-mono text-sub">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-muted-theme" />
                      <span>{recLesson.duration || "3:00"}</span>
                    </span>
                    <div className="px-2.5 py-0.5 rounded-md bg-brand-tint text-brand-text font-bold text-[0.6875rem] flex items-center gap-1 group-hover:bg-brand group-hover:text-white transition-all shadow-2xs">
                      <span>Học</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
        </div>
      </div>
    </motion.div>
  );
};
