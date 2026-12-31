"use client";

import React from "react";
import { Check, Flame } from "lucide-react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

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
      <ul
        aria-label="Lịch điểm danh 7 ngày trong tuần"
        className="flex items-start justify-between gap-1 sm:gap-2 text-center"
      >
        {WEEK_DAY_LABELS.map((label) => (
          <li key={label} className="flex flex-col items-center gap-1.5 shrink-0">
            <span className="text-xs font-medium text-muted-theme tabular-nums">
              {label}
            </span>
            <ShimmerCircle
              size="w-7 h-7 sm:w-8 sm:h-8"
              className="border border-theme"
            />
          </li>
        ))}
      </ul>

      <div className="space-y-1 text-center">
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
        <p className="text-xs text-sub">
          Mốc tuần Chủ nhật: học đủ 7 ngày nhận thêm{" "}
          <strong className="font-semibold text-amber-text">100 Vàng</strong>
        </p>
      </div>
    </div>
  );

  const checkInActionRow = (
    <div className="pt-0.5">
      <div role="status" aria-label="Đang tải trạng thái điểm danh" className="flex items-center gap-2">
        <div className="h-10 flex-1 rounded-full bg-emerald-tint border border-theme px-4 flex items-center justify-center gap-2">
          <ShimmerBox className="w-4 h-4 rounded-full bg-[var(--color-success)]/25" />
          <ShimmerText className="h-3.5 w-28 bg-[var(--color-success)]/25" />
        </div>
        <div className="w-10 h-10 rounded-full bg-surface-input border border-theme shrink-0 flex items-center justify-center">
          <ShimmerBox className="w-4 h-4 rounded-md" />
        </div>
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
          <ShimmerText className="h-6 w-7" />
          <span className="text-xs font-medium text-sub">ngày liên tiếp</span>
        </div>
      </div>

      {stepperAndLegend}
      {checkInActionRow}
    </div>
  );
}
