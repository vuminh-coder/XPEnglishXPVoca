"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Trophy,
  ArrowLeft,
  ArrowRight,
  Clock,
  Sparkles,
  Target,
  Mic,
  RotateCcw,
  Headphones,
  ChevronRight,
} from "lucide-react";
import { formatLevelBadge } from "@/features/listening/components/InteractiveTranscriptSidebar";
import { LessonCoverImage } from "@/shared/components/feedback/LessonCoverImage";

// Format elapsed seconds helper
export const formatElapsedTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

interface ShadowingCompletionScreenProps {
  currentLesson: any;
  elapsedTime: number;
  totalSentencesCount: number;
  lessonsList: any[];
  onBackToListing: () => void;
  onRepeatLesson: () => void;
  onSelectLesson: (id: string | number) => void;
  roadmapReturnUrl?: string;
  roadmapUnitNumber?: number;
}

export function ShadowingCompletionScreen({
  currentLesson,
  elapsedTime,
  totalSentencesCount,
  lessonsList,
  onBackToListing,
  onRepeatLesson,
  onSelectLesson,
  roadmapReturnUrl,
  roadmapUnitNumber,
}: ShadowingCompletionScreenProps) {
  const currentIdx = lessonsList.findIndex((l) => l.id === currentLesson?.id);
  const hasNextLesson = currentIdx !== -1 && currentIdx + 1 < lessonsList.length;
  const nextLesson = hasNextLesson ? lessonsList[currentIdx + 1] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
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

      {/* 2. Center-Stage Hero Celebration Section (Unboxed matching Dashboard) */}
      <div className="py-6 sm:py-8 px-4 sm:px-8 border-b border-theme flex flex-col items-center text-center relative overflow-hidden">
        <div className="relative mb-3.5 flex items-center justify-center">
          <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-amber-500 text-white flex items-center justify-center">
            <Trophy className="w-9 h-9 sm:w-10 sm:h-10 stroke-[2.2]" />
          </div>
          <Sparkles className="w-5 h-5 text-amber-400 absolute -top-1 -right-1 animate-pulse" />
        </div>

        {/* Celebration Title & Description */}
        <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-main font-display tracking-tight">
          Chúc Mừng! Bạn Đã Hoàn Thành Bài Luyện Nói Shadowing!
        </h3>
        <p className="text-xs sm:text-sm font-medium text-sub mt-1 max-w-md">
          Bạn đã luyện phát âm và theo kịp ngữ điệu tự nhiên toàn bộ các câu trong bài học.
        </p>

        {/* 4 Unboxed Editorial Metrics Divided Cleanly */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] w-full max-w-3xl mt-7 py-2 border-y border-theme">
          <div className="py-2 px-3 flex flex-col items-center justify-center">
            <span className="text-2xl sm:text-3xl font-black font-mono text-amber-500 dark:text-amber-400 tabular-nums">
              +50 XP
            </span>
            <span className="text-[0.71875rem] font-bold text-sub flex items-center gap-1 mt-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Thưởng kinh nghiệm</span>
            </span>
          </div>

          <div className="py-2 px-3 flex flex-col items-center justify-center">
            <span className="text-2xl sm:text-3xl font-black font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
              100%
            </span>
            <span className="text-[0.71875rem] font-bold text-sub flex items-center gap-1 mt-1">
              <Target className="w-3.5 h-3.5 text-emerald-500" />
              <span>Trôi chảy & Ngữ điệu</span>
            </span>
          </div>

          <div className="py-2 px-3 flex flex-col items-center justify-center">
            <span className="text-2xl sm:text-3xl font-black font-mono text-brand-text tabular-nums">
              {totalSentencesCount}/{totalSentencesCount}
            </span>
            <span className="text-[0.71875rem] font-bold text-sub flex items-center gap-1 mt-1">
              <Mic className="w-3.5 h-3.5 text-brand-text" />
              <span>Câu đã luyện nói</span>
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

        {/* Action Buttons (Dashboard Flat Button Grammar) */}
        <div className="flex items-center justify-center gap-2.5 pt-6 flex-wrap w-full">
          <button
            type="button"
            onClick={onRepeatLesson}
            className="px-4 py-2.5 rounded-xl bg-surface-hover/85 border border-theme hover:bg-surface-hover text-main font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Luyện lại bài này</span>
          </button>

          <Link
            href={`/study/dictation?id=${currentLesson?.id}`}
            className="px-4 py-2.5 rounded-xl bg-surface-hover/85 border border-theme hover:bg-surface-hover text-main font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer transition-colors active:scale-95"
          >
            <Headphones className="w-4 h-4 text-brand-text" />
            <span>Chuyển sang Luyện Nghe</span>
          </Link>

          {nextLesson && (
            <button
              type="button"
              onClick={() => onSelectLesson(nextLesson.id)}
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
              className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-colors active:scale-95"
            >
              <span>{roadmapUnitNumber ? `Tiếp tục Lộ trình (Unit ${roadmapUnitNumber})` : "Tiếp tục Lộ trình"}</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </Link>
          )}
        </div>
      </div>

      {/* 3. Bottom Section: Next Recommended Lessons Grid */}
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
            <span>Xem tất cả danh mục</span>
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
}
