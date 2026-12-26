"use client";

import React from "react";
import { Calendar, Clock, Search, Sparkles } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

const PERIOD_TABS = [
  { id: "week", label: "Tuần này", active: true },
  { id: "month", label: "Tháng này", active: false },
  { id: "all", label: "Mọi thời đại", active: false },
] as const;

const CRITERION_TABS = [
  { id: "xp", label: "Điểm XP", Icon: Sparkles, active: true },
  { id: "time", label: "Thời gian học", Icon: Clock, active: false },
] as const;

/**
 * Framed filter bar skeleton for `/community/leaderboard`.
 * Keeps period/criterion underline tabs and rounded-full search border mounted immediately.
 */
export function LeaderboardFilterSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 border-b border-slate-200/80 dark:border-slate-800/80">
        <div
          role="tablist"
          aria-label="Chu kỳ xếp hạng"
          className="flex items-center gap-5 pb-px -mb-px overflow-x-auto no-scrollbar"
        >
          {PERIOD_TABS.map((tab) => (
            <span
              key={tab.id}
              role="tab"
              aria-selected={tab.active}
              className={`min-h-[2.75rem] sm:min-h-0 pb-2.5 pt-1 text-xs sm:text-[0.8125rem] whitespace-nowrap border-b-2 ${
                tab.active
                  ? "border-brand text-brand-text font-extrabold"
                  : "border-transparent text-sub font-semibold"
              }`}
            >
              {tab.label}
            </span>
          ))}
        </div>

        <div
          role="tablist"
          aria-label="Tiêu chí xếp hạng"
          className="flex items-center gap-4 -mb-px shrink-0 border-t sm:border-t-0 border-theme pt-1 sm:pt-0"
        >
          {CRITERION_TABS.map(({ id, label, Icon, active }) => (
            <span
              key={id}
              role="tab"
              aria-selected={active}
              className={`min-h-[2.75rem] sm:min-h-0 pb-2 sm:pb-2.5 pt-1 text-xs inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 ${
                active
                  ? "border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400 font-extrabold"
                  : "border-transparent text-sub font-semibold"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
          <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-sub shrink-0">
            Tìm học viên
          </span>
          <div className="relative flex-1 max-w-md min-w-0 h-10 pl-10 pr-4 rounded-full border border-theme bg-surface-input flex items-center">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-muted-theme absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <ShimmerBox className="h-3.5 w-44 max-w-full rounded" />
          </div>
        </div>

        <div className="hidden xl:inline-flex items-center gap-1.5 text-[0.6875rem] font-medium text-slate-400 dark:text-slate-500 shrink-0">
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Cập nhật trực tiếp · Múi giờ VN</span>
        </div>
      </div>
    </div>
  );
}
