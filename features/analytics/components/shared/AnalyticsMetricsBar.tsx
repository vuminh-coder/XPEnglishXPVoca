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
  const cards = [
    {
      label: "Chuỗi dài nhất",
      value: longestStreak,
      suffix: "ngày",
      Icon: Flame,
      tile: "bg-amber-500/12 dark:bg-amber-500/18 text-amber-600 dark:text-amber-400",
      skeleton: "w-14",
    },
    {
      label: "Vốn từ đã tích lũy",
      value: savedWords,
      suffix: "từ",
      Icon: BookmarkCheck,
      tile: "bg-emerald-500/12 dark:bg-emerald-500/18 text-emerald-600 dark:text-emerald-400",
      skeleton: "w-16",
    },
    {
      label: "Thời gian học",
      value: minutesStudied,
      suffix: "",
      Icon: Clock,
      tile: "bg-[#0059bb]/12 dark:bg-sky-500/18 text-[#0059bb] dark:text-sky-400",
      skeleton: "w-12",
    },
    {
      label: "Tổng điểm tích lũy",
      value: totalXp,
      suffix: "",
      Icon: Target,
      tile: "bg-purple-500/12 dark:bg-purple-500/18 text-purple-600 dark:text-purple-400",
      skeleton: "w-20",
    },
    {
      label: "Hạng của bạn",
      value: weeklyRank,
      suffix: "Tuần",
      Icon: Trophy,
      tile: "bg-rose-500/12 dark:bg-rose-500/18 text-rose-600 dark:text-rose-400",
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
    <div className="py-1 grid grid-cols-2 sm:grid-cols-6 xl:grid-cols-5 gap-x-4 gap-y-3.5 sm:gap-x-5 xl:gap-0 xl:divide-x xl:divide-slate-200/80 dark:xl:divide-slate-800">
      {cards.map((card, idx) => (
        <div
          key={card.label}
          className={`py-0.5 flex items-center gap-3 ${spanFor(idx)}`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.tile}`}>
            <card.Icon className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="min-w-0 flex-1">
            {isLoading ? (
              <ShimmerBox className={`h-6 ${card.skeleton} rounded-lg my-0.5`} />
            ) : (
              <div className="text-xl font-black font-display text-slate-900 dark:text-white leading-tight tabular-nums">
                {card.value}
                {card.suffix && (
                  <span className="ml-1 text-xs font-bold text-slate-500 dark:text-slate-400 font-sans">
                    {card.suffix}
                  </span>
                )}
              </div>
            )}
            <div className="text-xs text-slate-500 dark:text-slate-400 font-bold leading-tight mt-0.5">
              {card.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
