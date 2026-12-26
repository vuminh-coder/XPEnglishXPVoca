"use client";
import React from "react";
import { Flame, BookmarkCheck, Clock, Target, Trophy } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

interface AnalyticsMetricsBarProps {
  isLoading: boolean;
  longestStreak: number;
  savedWords: number;
  minutesStudied: string;
  totalXp: string;
  weeklyRank: string;
}

export const AnalyticsMetricsBar: React.FC<AnalyticsMetricsBarProps> = ({
  isLoading,
  longestStreak,
  savedWords,
  minutesStudied,
  totalXp,
  weeklyRank,
}) => {
  const isUnranked = !weeklyRank || weeklyRank === "--";

  const cards = [
    {
      label: "Chuỗi dài nhất",
      value: longestStreak,
      suffix: "ngày",
      Icon: Flame,
      tile: "bg-[var(--color-warning-tint)] text-[var(--color-warning-text)]",
      skeleton: "w-14",
    },
    {
      label: "Vốn từ đã lưu",
      value: savedWords,
      suffix: "từ",
      Icon: BookmarkCheck,
      tile: "bg-[var(--color-success-tint)] text-[var(--color-success-text)]",
      skeleton: "w-16",
    },
    {
      label: "Thời gian học",
      value: minutesStudied,
      suffix: "",
      Icon: Clock,
      tile: "bg-brand-tint text-brand-text",
      skeleton: "w-12",
    },
    {
      label: "Tổng điểm XP",
      value: totalXp,
      suffix: "",
      Icon: Target,
      tile: "bg-[var(--color-secondary-tint)] text-[var(--color-secondary)]",
      skeleton: "w-20",
    },
    {
      label: "Hạng của bạn",
      value: isUnranked ? "--" : weeklyRank,
      suffix: isUnranked ? "Chưa xếp hạng" : "Tuần",
      Icon: Trophy,
      tile: "bg-[var(--color-warning-tint)] text-[var(--color-warning-text)]",
      skeleton: "w-16",
    },
  ];

  // Mobile: 2 cột (thẻ cuối trải 2 cột) · Tablet: 3 + 2 cân đối · Desktop rộng: 5 cột ngăn dọc
  const spanFor = (idx: number) =>
    idx === 4
      ? "col-span-2 sm:col-span-3 xl:col-span-1 xl:pl-5"
      : idx === 3
      ? "sm:col-span-3 xl:col-span-1 xl:px-5"
      : idx === 0
      ? "sm:col-span-2 xl:col-span-1 xl:pr-5"
      : "sm:col-span-2 xl:col-span-1 xl:px-5";

  return (
    <div
      aria-busy={isLoading ? "true" : undefined}
      className="py-1 grid grid-cols-2 sm:grid-cols-6 xl:grid-cols-5 gap-x-4 gap-y-3.5 sm:gap-x-5 xl:gap-0 xl:divide-x xl:divide-[var(--xp-border)]"
    >
      {cards.map((card, idx) => (
        <div
          key={card.label}
          className={`py-0.5 flex items-center gap-2 sm:gap-3 ${spanFor(idx)}`}
        >
          <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${card.tile}`}>
            <card.Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            {isLoading ? (
              <ShimmerBox className={`h-6 ${card.skeleton} rounded-lg my-0.5`} />
            ) : (
              <div className="animate-section-reveal text-base sm:text-xl font-black font-display text-main leading-tight tabular-nums">
                {card.value}
                {card.suffix && (
                  <span className="ml-1.5 text-xs font-semibold text-sub font-sans">
                    {card.suffix}
                  </span>
                )}
              </div>
            )}
            <div className="text-xs text-sub font-semibold leading-tight mt-0.5 truncate">
              {card.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
