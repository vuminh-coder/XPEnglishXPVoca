"use client";
import React from "react";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { LeaderboardUser } from "../../types";

interface LeaderboardListViewProps {
  processedLeaderboard: LeaderboardUser[];
  visibleLeaderboardCount: number;
  totalCount: number;
  onLoadMore: () => void;
  pinnedCurrentUser?: LeaderboardUser | null;
}

export const LeaderboardListView: React.FC<LeaderboardListViewProps> = ({
  processedLeaderboard,
  visibleLeaderboardCount,
  totalCount,
  onLoadMore,
  pinnedCurrentUser = null,
}) => {
  const others = processedLeaderboard.slice(3, 3 + visibleLeaderboardCount);
  const remainingTargetCount = Math.max(0, processedLeaderboard.length - 3);

  return (
    <div className="lg:col-span-7 lg:border-l border-t lg:border-t-0 border-theme flex flex-col min-w-0 px-4 sm:px-6 py-5 sm:py-6 bg-canvas">
      <div className="text-xs sm:text-sm font-bold text-sub mb-2.5 font-display">
        Học viên khác
      </div>

      {others.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-8 px-4 text-center space-y-1">
          <p className="text-xs sm:text-sm font-semibold text-main">
            Chưa có thêm học viên trong tuần này
          </p>
          <p className="text-xs text-sub">
            Hãy luyện thêm để ghi tên vào danh sách tuần này
          </p>
        </div>
      ) : (
        <div
          onScroll={(e) => {
            const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
            if (scrollTop + clientHeight >= scrollHeight - 20) {
              if (visibleLeaderboardCount < remainingTargetCount) {
                onLoadMore();
              }
            }
          }}
          className="max-h-[20rem] sm:max-h-[21.875rem] overflow-y-auto pr-1 divide-y divide-[var(--xp-border)] no-scrollbar"
        >
          {others.map((item, idx) => (
            <div
              key={item.id ?? `rank-${item.rank ?? idx}`}
              className={`flex items-center justify-between gap-3 py-2.5 px-2.5 transition-colors text-xs ${
                item.isSelf
                  ? "bg-brand-tint rounded-xl"
                  : "hover:bg-surface-hover/60"
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-7 text-center font-bold font-sans text-sub shrink-0 text-xs tabular-nums">
                  #{item.rank}
                </span>
                <UserAvatar
                  avatarUrl={item.avatarUrl}
                  emoji={item.avatarEmoji}
                  name={item.fullName}
                  size="w-8 h-8"
                />
                <div className="min-w-0">
                  <div className="font-bold text-main font-display flex flex-wrap items-center gap-1.5 text-sm leading-tight break-words">
                    {item.fullName}
                    {item.isSelf && (
                      <span className="text-[0.6875rem] px-1.5 py-0.5 rounded-md bg-brand text-[var(--color-primary-contrast)] font-bold leading-none">
                        Bạn
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 mt-0.5 text-xs font-medium text-sub">
                    <span className="text-brand-text font-semibold tabular-nums">
                      Cấp {item.level || 1}
                    </span>
                    <span>{item.title || "Học viên"}</span>
                  </div>
                </div>
              </div>

              <div className="font-bold font-sans text-brand-text text-sm shrink-0 tabular-nums whitespace-nowrap">
                {item.xp?.toLocaleString()} XP
              </div>
            </div>
          ))}

          {visibleLeaderboardCount < Math.max(remainingTargetCount, totalCount - 3) && (
            <div className="pt-2.5">
              <button
                type="button"
                onClick={onLoadMore}
                className="w-full py-2.5 rounded-xl bg-canvas-subtle hover:bg-brand-tint border border-theme text-center text-xs font-bold text-brand-text cursor-pointer font-display transition-colors"
              >
                Xem thêm học viên
              </button>
            </div>
          )}
        </div>
      )}

      {pinnedCurrentUser && (
        <div
          data-testid="leaderboard-pinned-current-user"
          className="mt-2.5 pt-2.5 border-t border-theme"
        >
          <div className="py-2.5 px-3 rounded-xl bg-brand-tint border border-brand/25 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-7 text-center font-bold font-sans text-brand-text shrink-0 text-xs tabular-nums">
                #{pinnedCurrentUser.rank ?? "--"}
              </span>
              <UserAvatar
                avatarUrl={pinnedCurrentUser.avatarUrl}
                emoji={pinnedCurrentUser.avatarEmoji}
                name={pinnedCurrentUser.fullName}
                size="w-8 h-8"
              />
              <div className="min-w-0">
                <div className="font-bold text-main font-display flex flex-wrap items-center gap-1.5 text-sm leading-tight break-words">
                  {pinnedCurrentUser.fullName}
                  <span className="text-[0.6875rem] px-1.5 py-0.5 rounded-md bg-brand text-[var(--color-primary-contrast)] font-bold leading-none">
                    Bạn
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 mt-0.5 text-xs font-medium text-sub">
                  <span className="text-brand-text font-semibold tabular-nums">
                    Cấp {pinnedCurrentUser.level || 1}
                  </span>
                  <span>{pinnedCurrentUser.title || "Học viên"}</span>
                </div>
              </div>
            </div>

            <div className="font-bold font-sans text-brand-text text-sm shrink-0 tabular-nums whitespace-nowrap">
              {pinnedCurrentUser.xp?.toLocaleString() ?? 0} XP
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
