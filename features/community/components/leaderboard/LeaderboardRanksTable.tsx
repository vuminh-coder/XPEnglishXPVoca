"use client";

import React from "react";
import { Flame, SearchX } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { LeaderboardUser } from "../../types";
import type { LeaderboardCriterion } from "../../hooks/useLeaderboardData";

interface LeaderboardRanksTableProps {
  ranks: LeaderboardUser[];
  totalCount: number;
  criterion: LeaderboardCriterion;
  searchQuery: string;
  onClearSearch?: () => void;
  loading: boolean;
}

const ROW_SKELETONS = [0, 1, 2, 3, 4];

export const LeaderboardRanksTable: React.FC<LeaderboardRanksTableProps> = ({
  ranks,
  totalCount,
  criterion,
  searchQuery,
  onClearSearch,
  loading,
}) => {
  if (loading) {
    return (
      <section aria-label="Đang tải danh sách xếp hạng" className="space-y-2">
        <div className="h-3.5 w-40 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70 border-t border-slate-200/80 dark:border-slate-800/80">
          {ROW_SKELETONS.map((i) => (
            <div key={i} className="py-3 flex items-center justify-between gap-3 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="w-7 h-4 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-1.5">
                  <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-2.5 w-20 rounded bg-slate-100 dark:bg-slate-800/70" />
                </div>
              </div>
              <div className="h-4 w-16 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  const trimmedQuery = searchQuery.trim();

  if (ranks.length === 0) {
    if (trimmedQuery.length > 0) {
      return (
        <div className="border-t border-slate-200/80 dark:border-slate-800/80 py-10 text-center space-y-2.5">
          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800/80 text-slate-400 flex items-center justify-center mx-auto">
            <SearchX className="w-5 h-5" />
          </div>
          <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Không tìm thấy học viên &ldquo;{trimmedQuery}&rdquo;
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Thử tìm theo tên hiển thị khác hoặc xóa bộ lọc tìm kiếm.
          </p>
          {onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="mt-1 h-8 px-3 rounded-lg bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      );
    }

    if (totalCount > 0 && totalCount <= 3) {
      return (
        <div className="border-t border-slate-200/80 dark:border-slate-800/80 py-5 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          Hiện có {totalCount} học viên đang dẫn đầu trên bục vinh danh — hoàn thành bài học để góp mặt từ hạng #4 trở đi.
        </div>
      );
    }

    return (
      <div className="border-t border-slate-200/80 dark:border-slate-800/80 py-10 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        Chưa có dữ liệu xếp hạng trong chu kỳ này.
      </div>
    );
  }

  return (
    <section aria-label="Danh sách xếp hạng chi tiết" className="space-y-1">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800/80">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {trimmedQuery ? `Kết quả tìm kiếm (${ranks.length})` : `Danh sách xếp hạng (${ranks.length})`}
        </h2>
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          {criterion === "xp" ? "Điểm XP" : "Thời gian"}
        </span>
      </div>

      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
        {ranks.map((item, idx) => {
          const cleanName = formatCleanName(item.fullName || item.username || "Học viên XP");
          const streak = Number(item.streak || 0);
          const primaryVal = criterion === "xp" ? Number(item.xp || 0) : Number(item.minutesStudied || 0);
          const secondaryVal = criterion === "xp" ? Number(item.minutesStudied || 0) : Number(item.xp || 0);

          return (
            <div
              key={item.id || idx}
              className={`flex items-center justify-between gap-3 py-3 px-2.5 sm:px-3 transition-colors ${
                item.isCurrentUser
                  ? "bg-sky-50/75 dark:bg-sky-950/30 border-l-2 border-l-[#0059bb] dark:border-l-sky-400"
                  : "hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 text-center font-mono font-extrabold text-sm tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                  #{item.rank}
                </span>

                <UserAvatar
                  avatar={item.avatar}
                  avatarUrl={item.avatarUrl}
                  emoji={item.avatarEmoji}
                  name={cleanName}
                  size="w-9 h-9"
                  className="shrink-0 ring-1 ring-slate-200/80 dark:ring-slate-700"
                />

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {cleanName}
                    </span>
                    {item.isCurrentUser && (
                      <span className="px-1.5 py-0.5 rounded bg-[#0059bb]/10 text-[#0059bb] dark:bg-sky-400/15 dark:text-sky-300 text-[10px] font-extrabold shrink-0">
                        Bạn
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <span>Cấp {item.level || 1}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold">
                      <Flame className="w-3 h-3 fill-current" />
                      {streak} ngày
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div
                  className={`text-sm font-black tabular-nums ${
                    criterion === "xp"
                      ? "text-[#0059bb] dark:text-sky-400"
                      : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {primaryVal.toLocaleString("vi-VN")}{" "}
                  <span className="text-xs font-bold">{criterion === "xp" ? "XP" : "phút"}</span>
                </div>
                <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
                  {secondaryVal.toLocaleString("vi-VN")}{" "}
                  {criterion === "xp" ? "phút" : "XP"}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
