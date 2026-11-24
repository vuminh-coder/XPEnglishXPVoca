"use client";

import React from "react";
import { BookOpen, Clock, Coins, Flame } from "lucide-react";
import { TOTAL_VOCAB_TARGET } from "../../services/achievementCatalog";
import type { ProfileStatsSnapshot } from "../../types";

interface ProfileMetricsBarProps {
  wordsLearned: number;
  currentStreak: number;
  longestStreak: number;
  totalMinutesStudied: number;
  coins: number;
  streakFreezes: number;
  unlockedCount: number;
  totalAchievements: number;
  stats?: ProfileStatsSnapshot;
}

export function ProfileMetricsBar({
  wordsLearned,
  currentStreak,
  longestStreak,
  totalMinutesStudied,
  coins,
  streakFreezes,
  unlockedCount,
  totalAchievements,
  stats,
}: ProfileMetricsBarProps) {
  const vocabPercent = Math.min(
    100,
    Math.round(((wordsLearned || 0) / TOTAL_VOCAB_TARGET) * 100)
  );

  return (
    <section
      aria-label="Chỉ số học tập cốt lõi"
      className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 lg:gap-0 lg:divide-x divide-slate-200/80 dark:divide-slate-800 pb-6 border-b border-slate-200/80 dark:border-slate-800"
    >
      {/* 1. Vocabulary */}
      <div className="lg:pr-6">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <BookOpen className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
          <span>Từ vựng đã học</span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {wordsLearned.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            / {TOTAL_VOCAB_TARGET.toLocaleString()} từ
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0059bb] dark:bg-sky-500"
            style={{ width: `${Math.max(vocabPercent, wordsLearned > 0 ? 2 : 0)}%` }}
          />
        </div>
      </div>

      {/* 2. Streak */}
      <div className="lg:px-6">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Chuỗi Streak</span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {currentStreak}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            ngày liên tục
          </span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Kỷ lục dài nhất: <strong className="text-slate-700 dark:text-slate-200">{longestStreak} ngày</strong>
        </p>
      </div>

      {/* 3. Minutes & Practice */}
      <div className="lg:px-6">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Clock className="w-3.5 h-3.5 text-[#10b981] dark:text-emerald-400 shrink-0" />
          <span>Tổng thời gian học</span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {totalMinutesStudied.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            phút tích lũy
          </span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {stats?.examsCompleted ?? 0} bài thi · {stats?.pvpWins ?? 0} thắng PvP
        </p>
      </div>

      {/* 4. Coins & Achievements */}
      <div className="lg:pl-6">
        <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Coins className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Vàng & Huy hiệu</span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
          <span className="text-2xl font-bold text-slate-900 dark:text-white">
            {coins.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Vàng
          </span>
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {streakFreezes} Bùa Streak · {unlockedCount}/{totalAchievements} huy hiệu
        </p>
      </div>
    </section>
  );
}
