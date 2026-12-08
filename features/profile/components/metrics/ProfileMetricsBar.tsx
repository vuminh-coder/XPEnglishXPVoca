"use client";

import React from "react";
import { Award, BookOpen, Clock, Flame } from "lucide-react";
import type { ProfileStatsSnapshot } from "../../types";

interface ProfileMetricsBarProps {
  wordsLearned: number;
  currentStreak: number;
  longestStreak: number;
  totalMinutesStudied: number;
  coins?: number;
  streakFreezes?: number;
  unlockedCount: number;
  totalAchievements: number;
  stats?: ProfileStatsSnapshot;
}

/**
 * Dải chỉ số phẳng chuẩn AnalyticsMetricsBar — ngắn gọn, 1 giá trị + 1 nhãn rõ ràng mỗi ô.
 */
export function ProfileMetricsBar({
  wordsLearned,
  currentStreak,
  longestStreak,
  totalMinutesStudied,
  unlockedCount,
  totalAchievements,
}: ProfileMetricsBarProps) {
  const items = [
    {
      label: "Từ đã học",
      value: wordsLearned.toLocaleString(),
      suffix: "từ",
      Icon: BookOpen,
      tile: "bg-brand-tint text-brand-text",
    },
    {
      label: `Streak (kỷ lục ${longestStreak})`,
      value: `${currentStreak}`,
      suffix: "ngày",
      Icon: Flame,
      tile: "bg-amber-tint text-amber-text",
    },
    {
      label: "Thời gian học",
      value: totalMinutesStudied.toLocaleString(),
      suffix: "phút",
      Icon: Clock,
      tile: "bg-emerald-tint text-emerald-text",
    },
    {
      label: "Huy hiệu",
      value: `${unlockedCount}`,
      suffix: `/ ${totalAchievements}`,
      Icon: Award,
      tile: "bg-brand-tint text-brand-text",
    },
  ];

  return (
    <section
      aria-label="Chỉ số học tập cốt lõi"
      className="py-2 border-t border-theme grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3.5 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)]"
    >
      {items.map((item, idx) => (
        <div
          key={item.label}
          className={`py-1 flex items-center gap-3 min-w-0 ${
            idx === 0
              ? "lg:pr-5"
              : idx === items.length - 1
              ? "lg:pl-5"
              : "lg:px-5"
          }`}
        >
          <div
            className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${item.tile}`}
          >
            <item.Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="text-base sm:text-xl font-black font-display text-main leading-tight tabular-nums truncate">
              {item.value}
              <span className="ml-1.5 text-xs font-semibold text-sub font-sans">
                {item.suffix}
              </span>
            </div>
            <div className="text-xs text-sub font-semibold leading-tight mt-0.5 truncate">
              {item.label}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
