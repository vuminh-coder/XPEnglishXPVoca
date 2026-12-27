"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

const PODIUM_SLOTS = [
  {
    rankLabel: "#1 Vô địch",
    cardClass:
      "border-amber-200/90 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/15",
    labelClass: "text-amber-700 dark:text-amber-300",
  },
  {
    rankLabel: "#2 Á quân",
    cardClass: "border-theme bg-canvas-subtle",
    labelClass: "text-slate-600 dark:text-slate-300",
  },
  {
    rankLabel: "#3 Hạng 3",
    cardClass: "border-theme bg-canvas-subtle",
    labelClass: "text-orange-700 dark:text-orange-300",
  },
] as const;

/**
 * Framed Top-3 podium skeleton for `/community/leaderboard`.
 * Keeps section heading and bordered podium frames mounted while inner learner identities load.
 */
export function LeaderboardPodiumSkeleton() {
  return (
    <section aria-label="Đang tải Top 3 dẫn đầu" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Vinh danh dẫn đầu
        </h2>
        <span aria-busy="true" className="inline-flex">
          <ShimmerBox className="h-3.5 w-28 rounded" />
        </span>
      </div>

      <div aria-busy="true" className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {PODIUM_SLOTS.map(({ rankLabel, cardClass, labelClass }, idx) => (
          <div
            key={rankLabel}
            data-testid="leaderboard-podium-skeleton-card"
            style={{ "--d": `${idx * 60}ms` } as CSSProperties}
            className={`skeleton-row rounded-2xl border px-3.5 py-3 flex flex-col justify-between gap-2.5 ${cardClass}`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <ShimmerCircle size="w-10 h-10" className="shrink-0" />
              <div className="min-w-0 flex-1 space-y-1">
                <span
                  className={`inline-block text-[0.6875rem] font-extrabold whitespace-nowrap leading-tight ${labelClass}`}
                >
                  {rankLabel}
                </span>
                <ShimmerBox className="h-[1.0625rem] sm:h-[1.1875rem] w-24 rounded" />
              </div>
            </div>

            <div className="pt-2 border-t border-theme/60 flex items-center justify-between gap-2">
              <ShimmerBox className="h-4 w-16 rounded opacity-75" />
              <ShimmerBox className="h-[1.0625rem] sm:h-[1.125rem] w-14 rounded" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
