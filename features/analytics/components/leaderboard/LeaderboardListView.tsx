"use client";
import React from "react";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { LeaderboardUser } from "../../types";

interface LeaderboardListViewProps {
  processedLeaderboard: LeaderboardUser[];
  visibleLeaderboardCount: number;
  totalCount: number;
  onLoadMore: () => void;
}

export const LeaderboardListView: React.FC<LeaderboardListViewProps> = ({
  processedLeaderboard,
  visibleLeaderboardCount,
  totalCount,
  onLoadMore,
}) => {
  const others = processedLeaderboard.slice(3, 3 + visibleLeaderboardCount);

  return (
    <div className="lg:col-span-7 lg:border-l border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800/80 flex flex-col min-w-0 px-4 sm:px-6 py-5 sm:py-6 bg-[#fffefb] dark:bg-slate-950/75">
      <div className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5 font-display">
        Danh Sách Học Viên Khác
      </div>

      {others.length === 0 ? (
        <div className="flex-1 min-h-[120px] rounded-xl border border-dashed border-slate-300/80 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/30 flex items-center justify-center p-4 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
          Chưa có thêm học viên nào trên bảng xếp hạng tuần này.
        </div>
      ) : (
        <div
          onScroll={(e) => {
            const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
            if (scrollTop + clientHeight >= scrollHeight - 20) {
              if (visibleLeaderboardCount < processedLeaderboard.length) {
                onLoadMore();
              }
            }
          }}
          className="max-h-[320px] sm:max-h-[350px] overflow-y-auto pr-1 divide-y divide-slate-200/70 dark:divide-slate-800/80 no-scrollbar"
        >
          {others.map((item) => (
            <div
              key={item.id}
              className={`flex items-center justify-between gap-3 py-2.5 px-2.5 transition-colors text-xs ${
                item.isSelf
                  ? "bg-blue-50/90 dark:bg-blue-950/45 rounded-xl"
                  : "hover:bg-slate-50/80 dark:hover:bg-slate-900/50"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 text-center font-black font-mono text-slate-500 dark:text-slate-400 shrink-0 text-xs tabular-nums">
                  #{item.rank}
                </span>
                <UserAvatar
                  avatarUrl={item.avatarUrl}
                  emoji={item.avatarEmoji}
                  name={item.fullName}
                  size="w-8 h-8"
                />
                <div className="min-w-0">
                  <div className="font-extrabold text-slate-900 dark:text-white font-display flex flex-wrap items-center gap-1.5 text-sm leading-tight break-words">
                    {item.fullName}
                    {item.isSelf && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-[#0059bb] text-white font-bold leading-none">
                        Bạn
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span className="text-[#0059bb] dark:text-sky-400 font-bold tabular-nums">
                      Cấp {item.level || 1}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span>{item.title || "Học viên"}</span>
                  </div>
                </div>
              </div>

              <div className="font-black font-mono text-[#0059bb] dark:text-sky-400 text-sm shrink-0 tabular-nums whitespace-nowrap">
                {item.xp?.toLocaleString()} XP
              </div>
            </div>
          ))}

          {visibleLeaderboardCount < totalCount - 3 && (
            <div className="pt-2.5">
              <button
                type="button"
                onClick={onLoadMore}
                className="w-full py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-900/60 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 text-center text-xs font-bold text-[#0059bb] dark:text-sky-400 cursor-pointer font-display transition-colors"
              >
                Xem thêm học viên
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
