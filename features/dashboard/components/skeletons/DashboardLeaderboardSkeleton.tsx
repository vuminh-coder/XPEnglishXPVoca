"use client";

import React from "react";
import Link from "next/link";
import { Award, Clock, Trophy } from "lucide-react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

export interface DashboardLeaderboardSkeletonProps {
  leaderboardTab?: "week" | "month";
  leaderboardCriterion?: "time" | "xp";
  /** Pass false when rendered inside DashboardLeaderboardCard's existing header + tabs frame. */
  withFrameChrome?: boolean;
}

/**
 * Framed inner skeleton for DashboardLeaderboardCard.
 * Preserves section header, underline tabs (`border-b border-theme`), and row hairline dividers
 * while shimmering only dynamic ranking identities and scores.
 */
export function DashboardLeaderboardSkeleton({
  leaderboardTab = "week",
  leaderboardCriterion = "time",
  withFrameChrome = true,
}: DashboardLeaderboardSkeletonProps) {
  const rowsBody = (
    <div aria-busy="true" className="min-h-[9.375rem] space-y-1.5">
      <div className="flex items-center justify-between p-2.5 rounded-lg bg-brand-tint">
        <div className="flex items-center gap-2.5 min-w-0">
          <ShimmerText className="w-5 h-4 shrink-0" />
          <ShimmerCircle size="w-6 h-6" />
          <ShimmerText className="h-3.5 w-20" />
        </div>
        <ShimmerBox className="h-5 w-12 rounded-full bg-brand/20" />
      </div>

      <div className="divide-y divide-[var(--xp-border)]">
        {["w-28", "w-24", "w-32"].map((nameW, idx) => (
          <div key={idx} className="flex items-center justify-between py-2.5 px-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="shrink-0 flex items-center justify-center w-5 h-5 rounded-md bg-canvas-subtle">
                <span className="text-xs font-semibold tabular-nums text-muted-theme">
                  {idx + 1}
                </span>
              </span>
              <ShimmerCircle size="w-6 h-6" />
              <ShimmerText className={`h-3.5 ${nameW}`} />
            </div>
            <ShimmerText className="h-4 w-11" />
          </div>
        ))}
      </div>
    </div>
  );

  if (!withFrameChrome) {
    return rowsBody;
  }

  return (
    <div aria-busy="true" className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-amber-text min-w-0">
          <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-main truncate">Bảng xếp hạng</h3>
        </div>

        <Link
          href="/community/leaderboard"
          className="inline-flex items-center min-h-[2.75rem] sm:min-h-0 px-2 -mx-2 text-xs font-semibold text-brand-text hover:underline shrink-0 whitespace-nowrap"
        >
          Xem toàn bảng
        </Link>
      </div>

      <div className="flex items-center justify-between gap-3 border-b border-theme">
        <div className="flex items-center gap-3.5 shrink-0">
          {(["week", "month"] as const).map((tab) => {
            const isActive = leaderboardTab === tab;
            return (
              <span
                key={tab}
                className={`inline-flex items-center min-h-[2.75rem] sm:min-h-0 pt-1.5 pb-2 px-1 text-xs border-b-2 -mb-px whitespace-nowrap ${
                  isActive
                    ? "border-brand text-brand-text font-semibold"
                    : "border-transparent text-sub font-medium"
                }`}
              >
                {tab === "week" ? "Tuần" : "Tháng"}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-3.5 sm:gap-5 shrink-0">
          <span
            className={`min-h-[2.75rem] sm:min-h-0 pt-1.5 pb-2 text-xs flex items-center gap-1.5 border-b-2 -mb-px whitespace-nowrap ${
              leaderboardCriterion === "time"
                ? "border-brand text-brand-text font-semibold"
                : "border-transparent text-sub font-medium"
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Thời gian</span>
          </span>
          <span
            className={`min-h-[2.75rem] sm:min-h-0 pt-1.5 pb-2 px-1 text-xs flex items-center gap-1.5 border-b-2 -mb-px whitespace-nowrap ${
              leaderboardCriterion === "xp"
                ? "border-brand text-brand-text font-semibold"
                : "border-transparent text-sub font-medium"
            }`}
          >
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <span>XP</span>
          </span>
        </div>
      </div>

      {rowsBody}
    </div>
  );
}
