"use client";

import React from "react";
import { Award } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { LeaderboardWeeklyRewardsWidget } from "../leaderboard/LeaderboardWeeklyRewardsWidget";

/**
 * Framed User Status card skeleton matching `LeaderboardUserStatusWidget`.
 */
export function LeaderboardUserStatusSkeleton() {
  return (
    <section aria-label="Đang tải thứ hạng của bạn" className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sub">
          <Award className="w-4 h-4 text-brand-text" aria-hidden="true" />
          <span>Vị trí của bạn</span>
        </div>
      </div>

      <div aria-busy="true" className="grid grid-cols-2 gap-3 pt-1">
        <div className="space-y-1.5">
          <span className="block text-[0.6875rem] font-semibold text-slate-500 dark:text-slate-400">
            Hạng tuần này
          </span>
          <ShimmerBox className="h-7 w-14 rounded" />
        </div>
        <div className="space-y-1.5">
          <span className="block text-[0.6875rem] font-semibold text-slate-500 dark:text-slate-400">
            XP tuần này
          </span>
          <ShimmerBox className="h-7 w-20 rounded" />
        </div>
      </div>
    </section>
  );
}

/**
 * Framed Season Rank card skeleton matching `SeasonRankCard`.
 */
export function LeaderboardSeasonSkeleton() {
  return (
    <section aria-label="Đang tải mùa giải và hạng" aria-busy="true" className="space-y-4">
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-sub">
          Mùa giải hiện tại
        </h4>
        <ShimmerBox className="h-3.5 w-20 rounded shrink-0" />
      </div>

      <ShimmerBox className="h-10 w-full rounded" />

      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme">
          <span>Mốc thăng hạng</span>
          <span>Ngưỡng XP</span>
        </div>
        <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="py-2 flex items-center justify-between gap-2">
              <ShimmerBox className="h-4 w-24 rounded" />
              <ShimmerBox className="h-3.5 w-14 rounded" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Framed right sidebar skeleton for `/community/leaderboard`.
 */
export function LeaderboardAsideSkeleton() {
  return (
    <aside className="lg:col-span-4 lg:border-l border-slate-200/80 dark:border-slate-800/80 lg:pl-7 pb-16 lg:pb-20 space-y-5 divide-y divide-slate-200/70 dark:divide-slate-800/70 [&>*:not(:first-child)]:pt-5">
      <LeaderboardUserStatusSkeleton />
      <LeaderboardSeasonSkeleton />
      <LeaderboardWeeklyRewardsWidget />
    </aside>
  );
}
