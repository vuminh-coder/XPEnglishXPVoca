"use client";

import React from "react";
import { Flame, SearchX } from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/SkeletonLoaders";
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
        <ShimmerBox className="h-3.5 w-40 rounded" />
        <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
          {ROW_SKELETONS.map((i) => (
            <div key={i} className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <ShimmerBox className="w-7 h-4 rounded" />
                <ShimmerCircle size="w-9 h-9" />
                <div className="space-y-1.5">
                  <ShimmerBox className="h-3.5 w-32 rounded" />
                  <ShimmerBox className="h-2.5 w-20 rounded" />
                </div>
              </div>
              <ShimmerBox className="h-4 w-16 rounded" />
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
              className="mt-1 h-10 px-5 rounded-full bg-surface-input hover:bg-surface border border-theme text-main hover:border-brand/40 text-xs font-semibold cursor-pointer transition-colors"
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
        <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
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
                  ? "bg-brand-tint border-l-2 border-l-brand"
                  : "hover:bg-surface-hover"
              }`}
            >
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <span className="min-w-8 text-center font-mono font-extrabold text-sm tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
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
                      <span className="px-2 py-0.5 rounded-full bg-brand-tint text-brand-text text-[0.625rem] font-extrabold shrink-0">
                        Bạn
                      </span>
                    )}
                  </div>
                  <div className="text-[0.6875rem] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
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
                      ? "text-brand-text"
                      : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {primaryVal.toLocaleString("vi-VN")}{" "}
                  <span className="text-xs font-bold">{criterion === "xp" ? "XP" : "phút"}</span>
                </div>
                <div className="text-[0.6875rem] font-medium text-muted-theme tabular-nums">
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
