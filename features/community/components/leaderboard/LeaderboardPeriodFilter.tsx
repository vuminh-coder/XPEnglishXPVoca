"use client";

import React from "react";
import { Search, X, Sparkles, Clock, Calendar } from "lucide-react";
import type { LeaderboardPeriod, LeaderboardCriterion } from "../../hooks/useLeaderboardData";

interface LeaderboardPeriodFilterProps {
  period: LeaderboardPeriod;
  setPeriod: (p: LeaderboardPeriod) => void;
  criterion: LeaderboardCriterion;
  setCriterion: (c: LeaderboardCriterion) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const PERIOD_TABS: { id: LeaderboardPeriod; label: string }[] = [
  { id: "week", label: "Tuần này" },
  { id: "month", label: "Tháng này" },
  { id: "all", label: "Mọi thời đại" },
];

const CRITERION_TABS: { id: LeaderboardCriterion; label: string; Icon: typeof Sparkles }[] = [
  { id: "xp", label: "Điểm XP", Icon: Sparkles },
  { id: "time", label: "Thời gian học", Icon: Clock },
];

export const LeaderboardPeriodFilter: React.FC<LeaderboardPeriodFilterProps> = ({
  period,
  setPeriod,
  criterion,
  setCriterion,
  searchQuery,
  setSearchQuery,
}) => {
  return (
    <div className="space-y-3">
      {/* Row 1: Editorial Hairline Underline Filters (Period + Criterion) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 border-b border-slate-200/80 dark:border-slate-800/80">
        <div
          role="tablist"
          aria-label="Chu kỳ xếp hạng"
          className="flex items-center gap-5 -mb-px overflow-x-auto no-scrollbar"
        >
          {PERIOD_TABS.map((tab) => {
            const active = period === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPeriod(tab.id)}
                className={`pb-2.5 pt-1 text-xs sm:text-[13px] whitespace-nowrap cursor-pointer border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                  active
                    ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
                    : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          role="tablist"
          aria-label="Tiêu chí xếp hạng"
          className="flex items-center gap-4 -mb-px shrink-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800/60 pt-1.5 sm:pt-0"
        >
          {CRITERION_TABS.map(({ id, label, Icon }) => {
            const active = criterion === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCriterion(id)}
                className={`pb-2 sm:pb-2.5 pt-1 text-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer border-b-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] ${
                  active
                    ? "border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400 font-extrabold"
                    : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Bordered Search Input with External Label (Rule 6, 12, 15) + Period Reset Note */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
          <label
            htmlFor="leaderboard-search-input"
            className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0"
          >
            Tìm học viên
          </label>
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="leaderboard-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nhập tên, hạng #1 hoặc username..."
              className="w-full h-9 pl-9 pr-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] dark:focus:border-sky-400 transition-colors"
            />
            {searchQuery.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa tìm kiếm"
                className="w-6 h-6 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500 shrink-0">
          <Calendar className="w-3.5 h-3.5" />
          <span>Cập nhật trực tiếp · Múi giờ VN</span>
        </div>
      </div>
    </div>
  );
};
