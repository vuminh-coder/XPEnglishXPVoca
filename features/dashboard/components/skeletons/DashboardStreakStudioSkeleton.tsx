"use client";

import React from "react";
import { Check, Flame } from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

export interface DashboardStreakStudioSkeletonProps {
  /** Pass false when parent DashboardStreakStudio already renders the static header. */
  withFrameChrome?: boolean;
}

const WEEK_DAY_LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

/**
 * Framed inner skeleton for DashboardStreakStudio.
 * Preserves static header chrome, 7-day labels, legend, and check-in/bell button containers
 * while shimmering only dynamic streak count and check-in day states.
 */
export function DashboardStreakStudioSkeleton({
  withFrameChrome = true,
}: DashboardStreakStudioSkeletonProps) {
  const stepperAndLegend = (
    <div aria-busy="true" className="space-y-2.5 pt-0.5">
      <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center">
        {WEEK_DAY_LABELS.map((label) => (
          <div key={label} className="flex flex-col items-center gap-1.5">
            <span className="text-xs font-medium text-muted-theme tabular-nums">
              {label}
            </span>
            <ShimmerCircle
              size="w-7 h-7 sm:w-8 sm:h-8"
              className="border border-theme"
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-center gap-4 text-[0.75rem] text-sub">
        <span className="inline-flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-emerald-text stroke-[2.5]" aria-hidden="true" />
          <span>Đã điểm danh</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-accent inline-block" aria-hidden="true" />
          <span>Đã học</span>
        </span>
      </div>
    </div>
  );

  const checkInActionRow = (
    <div className="pt-0.5">
      <div role="status" aria-label="Đang tải trạng thái điểm danh" className="flex items-center gap-2">
        <ShimmerBox className="h-10 flex-1 rounded-full bg-emerald-tint border border-theme" />
        <ShimmerBox className="h-10 w-10 rounded-full bg-surface border border-theme shrink-0" />
      </div>
    </div>
  );

  if (!withFrameChrome) {
    return (
      <>
        {stepperAndLegend}
        {checkInActionRow}
      </>
    );
  }

  return (
    <div aria-busy="true" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-main">Điểm danh hằng ngày</h3>
          <p className="text-xs text-sub">Giữ nhịp học đều mỗi ngày trong tuần</p>
        </div>

        <div className="flex items-center gap-1.5 text-amber-text shrink-0 tabular-nums">
          <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
          <ShimmerBox className="h-6 w-7 rounded" />
          <span className="text-xs font-medium text-sub">ngày liên tiếp</span>
        </div>
      </div>

      {stepperAndLegend}
      {checkInActionRow}
    </div>
  );
}
