"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

const RANK_ROWS = [4, 5, 6, 7, 8] as const;

/**
 * Framed ranked ledger skeleton for `/community/leaderboard`.
 * Keeps section header, unit header, and hairline row dividers visible while rank entries stream.
 */
export function LeaderboardRanksSkeleton() {
  return (
    <section aria-label="Đang tải danh sách xếp hạng" className="space-y-1">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 dark:border-slate-800/80">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Danh sách xếp hạng
        </h2>
        <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Điểm XP
        </span>
      </div>

      <div aria-busy="true" className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
        {RANK_ROWS.map((rankNum, idx) => (
          <div
            key={rankNum}
            data-testid="leaderboard-rank-skeleton-row"
            style={{ "--d": `${Math.min(3 + idx, 10) * 60}ms` } as CSSProperties}
            className="skeleton-row py-3 px-2.5 sm:px-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <span className="min-w-8 text-center font-mono font-extrabold text-sm tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
                #{rankNum}
              </span>
              <ShimmerCircle size="w-9 h-9" className="shrink-0" />
              <div className="space-y-0.5 min-w-0">
                <ShimmerBox className="h-[1.125rem] w-32 rounded" />
                <ShimmerBox className="h-3.5 w-20 rounded opacity-75" />
              </div>
            </div>
            <div className="space-y-0.5 text-right shrink-0 flex flex-col items-end">
              <ShimmerBox className="h-[1.125rem] w-16 rounded" />
              <ShimmerBox className="h-3.5 w-12 rounded opacity-75" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
