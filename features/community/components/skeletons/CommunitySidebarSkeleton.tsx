"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

const SIDEBAR_ROWS = [0, 1, 2] as const;

/**
 * Framed row skeleton for Weekly Top 3 learners inside `CommunitySidebar`.
 * Preserves section header and borders while rows stream top-down.
 */
export function SidebarLeadersSkeletonRows() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải bảng dẫn đầu tuần này"
      className="divide-y divide-[var(--xp-border)]"
    >
      <span className="sr-only">Đang tải top 3 tuần này...</span>
      {SIDEBAR_ROWS.map((idx) => (
        <div
          key={idx}
          data-testid="sidebar-leader-skeleton-row"
          style={{ "--d": `${idx * 60}ms` } as CSSProperties}
          className="skeleton-row py-2.5 flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-5 text-center font-mono text-xs font-black text-muted-theme shrink-0">
              #{idx + 1}
            </span>
            <ShimmerCircle size="w-7 h-7" className="shrink-0" />
            <ShimmerBox className="h-3.5 w-24 rounded" />
          </div>
          <ShimmerBox className="h-3.5 w-14 rounded shrink-0" />
        </div>
      ))}
    </div>
  );
}

/**
 * Framed row skeleton for Featured Study Groups inside `CommunitySidebar`.
 * Delayed slightly after Weekly Top 3 rows to preserve strict top-down flow.
 */
export function SidebarGroupsSkeletonRows() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải nhóm học nổi bật"
      className="divide-y divide-[var(--xp-border)]"
    >
      <span className="sr-only">Đang tải nhóm học nổi bật...</span>
      {SIDEBAR_ROWS.map((idx) => (
        <div
          key={idx}
          data-testid="sidebar-group-skeleton-row"
          style={{ "--d": `${Math.min(3 + idx, 10) * 60}ms` } as CSSProperties}
          className="skeleton-row py-2.5 flex items-center justify-between gap-2.5"
        >
          <div className="space-y-1.5 min-w-0 flex-1">
            <ShimmerBox className="h-3.5 w-36 max-w-full rounded" />
            <ShimmerBox className="h-3 w-24 rounded opacity-80" />
          </div>
          <ShimmerBox className="h-7 w-[4.5rem] rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  );
}
