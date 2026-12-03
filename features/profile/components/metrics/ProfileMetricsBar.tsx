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
      className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-5 lg:gap-0 lg:divide-x divide-[var(--xp-border)] pb-6 border-b border-theme"
    >
      {/* 1. Vocabulary */}
      <div className="lg:pr-6 min-w-0">
        <div className="flex items-center gap-1.5 text-xs font-medium text-sub">
          <BookOpen className="w-3.5 h-3.5 text-brand-text shrink-0" />
          <span>Từ vựng đã học</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
          <span className="text-xl sm:text-2xl font-bold text-main">
            {wordsLearned.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-sub">
            / {TOTAL_VOCAB_TARGET.toLocaleString()} từ
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full rounded-full bg-canvas-subtle overflow-hidden">
          <div
            className="h-full rounded-full bg-brand"
            style={{ width: `${Math.max(vocabPercent, wordsLearned > 0 ? 2 : 0)}%` }}
          />
        </div>
      </div>

      {/* 2. Streak */}
      <div className="lg:px-6 min-w-0">
        <div className="flex items-center gap-1.5 text-xs font-medium text-sub">
          <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Chuỗi Streak</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
          <span className="text-xl sm:text-2xl font-bold text-main">
            {currentStreak}
          </span>
          <span className="text-xs font-medium text-sub">
            ngày liên tục
          </span>
        </div>
        <p className="mt-1.5 text-xs text-sub tabular-nums">
          Kỷ lục dài nhất: <strong className="text-main">{longestStreak} ngày</strong>
        </p>
      </div>

      {/* 3. Minutes & Practice */}
      <div className="lg:px-6 min-w-0">
        <div className="flex items-center gap-1.5 text-xs font-medium text-sub">
          <Clock className="w-3.5 h-3.5 text-[#10b981] dark:text-emerald-400 shrink-0" />
          <span>Tổng thời gian học</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
          <span className="text-xl sm:text-2xl font-bold text-main">
            {totalMinutesStudied.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-sub">
            phút tích lũy
          </span>
        </div>
        <p className="mt-1.5 text-xs text-sub tabular-nums">
          {stats?.examsCompleted ?? 0} bài thi · {stats?.pvpWins ?? 0} thắng PvP
        </p>
      </div>

      {/* 4. Coins & Achievements */}
      <div className="lg:pl-6 min-w-0">
        <div className="flex items-center gap-1.5 text-xs font-medium text-sub">
          <Coins className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Vàng & Huy hiệu</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums">
          <span className="text-xl sm:text-2xl font-bold text-main">
            {coins.toLocaleString()}
          </span>
          <span className="text-xs font-medium text-sub">
            Vàng
          </span>
        </div>
        <p className="mt-1.5 text-xs text-sub tabular-nums">
          {streakFreezes} Bùa Streak · {unlockedCount}/{totalAchievements} huy hiệu
        </p>
      </div>
    </section>
  );
}
