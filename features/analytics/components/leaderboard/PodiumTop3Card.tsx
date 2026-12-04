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

export const PodiumTop3Card: React.FC<PodiumTop3CardProps> = ({ top1, top2, top3 }) => {
  return (
    <div className="lg:col-span-5 flex flex-col justify-center gap-4 sm:gap-5 px-4 sm:px-6 py-5 sm:py-6 bg-gradient-to-br from-amber-50/85 via-amber-50/45 to-canvas-subtle dark:from-amber-950/25 dark:via-orange-950/15 dark:to-canvas-subtle">
      <div className="text-center text-xs font-black text-amber-700 dark:text-amber-400 uppercase tracking-wider font-display flex items-center justify-center gap-1.5">
        <Crown className="w-4 h-4 fill-amber-400 text-amber-500" />
        Top 3 Học Viên Dẫn Đầu
      </div>

      {!top1 && !top2 && !top3 ? (
        <div className="py-8 text-center text-xs font-medium text-sub">
          Chưa có dữ liệu bảng xếp hạng tuần này.
        </div>
      ) : (
        <div className="flex items-end justify-center gap-1.5 sm:gap-3 pt-2 pb-1">
          {/* TOP 2: BẠC */}
          {top2 && (
            <div className={`${PILLAR} p-1.5 sm:p-3 rounded-xl bg-surface/95 gap-1.5 sm:gap-2 border border-theme`}>
              <span className="text-[0.6875rem] sm:text-xs font-bold text-sub px-1.5 sm:px-2.5 py-0.5 rounded-full bg-surface-hover flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
                <Medal className="w-3 h-3 text-slate-400 fill-slate-300 shrink-0" /> #2
              </span>
              <UserAvatar
                avatarUrl={top2.avatarUrl}
                emoji={top2.avatarEmoji}
                name={top2.fullName}
                size="w-9 h-9 sm:w-12 sm:h-12"
              />
              <div className="w-full text-xs font-bold text-main font-display truncate px-0.5" title={top2.fullName}>
                {top2.fullName}
              </div>
              <div className="w-full py-1 rounded-lg bg-slate-700 dark:bg-slate-600 text-white font-bold text-[0.6875rem] sm:text-xs tabular-nums truncate px-1">
                {top2.xp?.toLocaleString()} XP
              </div>
            </div>
          )}

          {/* TOP 1: VÀNG */}
          {top1 && (
            <div className={`${PILLAR} p-2 sm:p-3.5 rounded-xl bg-gradient-to-b from-amber-50 to-[var(--color-surface)] dark:from-amber-950/75 dark:to-[var(--color-surface)] gap-1.5 sm:gap-2 border-2 border-amber-400/80 relative -top-2`}>
              <span className="text-[0.6875rem] sm:text-xs font-black text-amber-800 dark:text-amber-300 px-1.5 sm:px-3 py-0.5 rounded-full bg-amber-200/90 dark:bg-amber-900/90 flex items-center gap-1 whitespace-nowrap">
                <Crown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-600 fill-amber-400 shrink-0" />
                <span className="sm:hidden">#1</span>
                <span className="hidden sm:inline">TOP 1</span>
              </span>
              <UserAvatar
                avatarUrl={top1.avatarUrl}
                emoji={top1.avatarEmoji}
                name={top1.fullName}
                size="w-11 h-11 sm:w-14 sm:h-14"
              />
              <div className="w-full text-xs font-black text-amber-950 dark:text-amber-100 font-display truncate px-0.5" title={top1.fullName}>
                {top1.fullName}
              </div>
              <div className="w-full py-1 sm:py-1.5 rounded-lg bg-amber-500 text-slate-950 font-black text-[0.6875rem] sm:text-xs tabular-nums truncate px-1">
                {top1.xp?.toLocaleString()} XP
              </div>
            </div>
          )}

          {/* TOP 3: ĐỒNG */}
          {top3 && (
            <div className={`${PILLAR} p-1.5 sm:p-3 rounded-xl bg-surface/95 gap-1.5 sm:gap-2 border border-amber-200/80 dark:border-amber-900/50`}>
              <span className="text-[0.6875rem] sm:text-xs font-bold text-amber-800 dark:text-amber-400 px-1.5 sm:px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 flex items-center gap-0.5 sm:gap-1 whitespace-nowrap">
                <Award className="w-3 h-3 text-amber-700 fill-amber-600 shrink-0" /> #3
              </span>
              <UserAvatar
                avatarUrl={top3.avatarUrl}
                emoji={top3.avatarEmoji}
                name={top3.fullName}
                size="w-9 h-9 sm:w-12 sm:h-12"
              />
              <div className="w-full text-xs font-bold text-main font-display truncate px-0.5" title={top3.fullName}>
                {top3.fullName}
              </div>
              <div className="w-full py-1 rounded-lg bg-amber-800 text-amber-100 font-bold text-[0.6875rem] sm:text-xs tabular-nums truncate px-1">
                {top3.xp?.toLocaleString()} XP
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
