"use client";
import React from "react";
import { Crown, Medal, Award } from "lucide-react";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { LeaderboardUser } from "../../types";

interface PodiumTop3CardProps {
  top1?: LeaderboardUser;
  top2?: LeaderboardUser;
  top3?: LeaderboardUser;
}

const PILLAR = "flex-1 basis-0 min-w-0 max-w-[8.125rem] sm:max-w-[9.375rem] flex flex-col items-center text-center";

export const PodiumTop3Card: React.FC<PodiumTop3CardProps> = React.memo(({ top1, top2, top3 }) => {
  return (
    <div className="lg:col-span-5 flex flex-col justify-center gap-4 sm:gap-5 px-4 sm:px-6 py-5 sm:py-6 bg-gradient-to-br from-[var(--color-warning-tint)]/65 via-[var(--color-warning-tint)]/25 to-canvas-subtle">
      <div className="text-center text-xs sm:text-sm font-bold text-[var(--color-warning-text)] font-display flex items-center justify-center gap-1.5">
        <Crown className="w-4 h-4 text-[var(--color-warning-text)]" />
        Ba học viên dẫn đầu
      </div>

      {!top1 && !top2 && !top3 ? (
        <div className="py-8 text-center text-xs font-medium text-sub">
          Chưa có dữ liệu bảng xếp hạng tuần này.
        </div>
      ) : (
        <div className="flex items-end justify-center gap-1.5 sm:gap-3 pt-2 pb-1">
          {/* TOP 2 */}
          {top2 && (
            <div className={`${PILLAR} p-2 sm:p-3 rounded-xl bg-surface/95 gap-1.5 sm:gap-2 border border-theme`}>
              <span className="text-[0.6875rem] sm:text-xs font-bold text-sub px-2 py-0.5 rounded-full bg-surface-hover flex items-center gap-1 whitespace-nowrap">
                <Medal className="w-3 h-3 text-sub shrink-0" /> #2
              </span>
              <UserAvatar
                avatarUrl={top2.avatarUrl}
                emoji={top2.avatarEmoji}
                name={top2.fullName}
                size="w-9 h-9 sm:w-12 sm:h-12"
              />
              <div
                className="w-full text-xs font-bold text-main font-display line-clamp-2 leading-snug break-words min-h-[2rem] flex items-center justify-center px-0.5"
                title={top2.fullName}
              >
                {top2.fullName}
              </div>
              <div className="w-full py-1 rounded-lg bg-canvas-subtle text-main border border-theme font-bold text-[0.6875rem] sm:text-xs tabular-nums truncate px-1">
                {top2.xp?.toLocaleString()} XP
              </div>
            </div>
          )}

          {/* TOP 1 */}
          {top1 && (
            <div className={`${PILLAR} p-2.5 sm:p-3.5 rounded-xl bg-surface gap-1.5 sm:gap-2 border-2 border-[var(--color-warning)]/65 relative -top-2`}>
              <span className="text-[0.6875rem] sm:text-xs font-bold text-[var(--color-warning-text)] px-2.5 py-0.5 rounded-full bg-[var(--color-warning-tint)] flex items-center gap-1 whitespace-nowrap">
                <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[var(--color-warning-text)] shrink-0" />
                <span>#1</span>
              </span>
              <UserAvatar
                avatarUrl={top1.avatarUrl}
                emoji={top1.avatarEmoji}
                name={top1.fullName}
                size="w-11 h-11 sm:w-14 sm:h-14"
              />
              <div
                className="w-full text-xs font-extrabold text-main font-display line-clamp-2 leading-snug break-words min-h-[2rem] flex items-center justify-center px-0.5"
                title={top1.fullName}
              >
                {top1.fullName}
              </div>
              <div className="w-full py-1 sm:py-1.5 rounded-lg bg-[var(--color-warning)] text-white dark:text-[#0d121c] font-bold text-[0.6875rem] sm:text-xs tabular-nums truncate px-1">
                {top1.xp?.toLocaleString()} XP
              </div>
            </div>
          )}

          {/* TOP 3 */}
          {top3 && (
            <div className={`${PILLAR} p-2 sm:p-3 rounded-xl bg-surface/95 gap-1.5 sm:gap-2 border border-[var(--color-warning)]/35`}>
              <span className="text-[0.6875rem] sm:text-xs font-bold text-[var(--color-warning-text)] px-2 py-0.5 rounded-full bg-[var(--color-warning-tint)]/70 flex items-center gap-1 whitespace-nowrap">
                <Award className="w-3 h-3 text-[var(--color-warning-text)] shrink-0" /> #3
              </span>
              <UserAvatar
                avatarUrl={top3.avatarUrl}
                emoji={top3.avatarEmoji}
                name={top3.fullName}
                size="w-9 h-9 sm:w-12 sm:h-12"
              />
              <div
                className="w-full text-xs font-bold text-main font-display line-clamp-2 leading-snug break-words min-h-[2rem] flex items-center justify-center px-0.5"
                title={top3.fullName}
              >
                {top3.fullName}
              </div>
              <div className="w-full py-1 rounded-lg bg-[var(--color-warning-tint)] text-[var(--color-warning-text)] font-bold text-[0.6875rem] sm:text-xs tabular-nums truncate px-1">
                {top3.xp?.toLocaleString()} XP
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

PodiumTop3Card.displayName = "PodiumTop3Card";
