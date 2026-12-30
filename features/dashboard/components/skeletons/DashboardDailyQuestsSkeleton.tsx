"use client";

import React from "react";
import { Target } from "lucide-react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

const QUEST_TITLE_WIDTHS = [
  "w-36 sm:w-44",
  "w-32 sm:w-40",
  "w-40 sm:w-48",
  "w-28 sm:w-36",
  "w-36 sm:w-44",
] as const;

export interface DashboardDailyQuestsSkeletonProps {
  /** Pass false when parent DashboardDailyQuestsCard already wraps with static header & 5-segment footer. */
  withFrameChrome?: boolean;
}

/**
 * Framed inner skeleton for DashboardDailyQuestsCard.
 * Preserves static header ("Nhiệm vụ hôm nay"), hairline row dividers, and bottom 5-segment
 * progress bar track while shimmering only dynamic quest progress bars and counts.
 */
export function DashboardDailyQuestsSkeleton({
  withFrameChrome = true,
}: DashboardDailyQuestsSkeletonProps) {
  const rowsBody = (
    <div
      aria-busy="true"
      className="divide-y divide-[var(--xp-border)] flex-1 flex flex-col justify-between"
    >
      {QUEST_TITLE_WIDTHS.map((titleWidth, idx) => (
        <div
          key={idx}
          className="py-2 first:pt-0.5 last:pb-0.5"
        >
          <div className="flex items-center justify-between gap-2.5 py-1.5 px-2 -mx-2 rounded-lg">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <ShimmerCircle size="w-9 h-9" className="shrink-0" />
              <div className="min-w-0 flex-1">
                <ShimmerText className={`h-4 ${titleWidth}`} />
                <div className="flex items-center gap-2 mt-1.5">
                  <ShimmerBox className="h-1.5 w-20 sm:w-24 rounded-full" />
                  <ShimmerText className="h-3 w-7" />
                </div>
              </div>
            </div>
            <ShimmerBox className="h-4 w-4 rounded shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );

  if (!withFrameChrome) {
    return rowsBody;
  }

  return (
    <div
      id="dashboard-daily-quests-card"
      aria-busy="true"
      className="flex flex-col justify-between gap-3.5"
    >
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Target className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-main truncate">Nhiệm vụ hôm nay</h3>
        </div>
        <ShimmerText className="h-4 w-9 shrink-0" />
      </div>

      <div className="flex-1 flex flex-col justify-center">{rowsBody}</div>

      <div className="pt-2.5 border-t border-theme shrink-0">
        <div className="grid grid-cols-5 gap-1.5">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="h-2 rounded-full bg-canvas-subtle" />
          ))}
        </div>
      </div>
    </div>
  );
}
