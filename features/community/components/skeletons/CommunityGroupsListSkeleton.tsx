"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

const GROUP_ROWS = [0, 1, 2, 3] as const;

/**
 * Framed top-down list skeleton matching `GroupCardItem` 3-line editorial layout on Desktop & Mobile.
 */
export function CommunityGroupsListSkeleton({ rows = GROUP_ROWS.length }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải danh sách nhóm học"
      className="divide-y divide-[var(--xp-border)]"
    >
      <span className="sr-only">Đang tải danh sách câu lạc bộ và nhóm học...</span>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          data-testid="community-groups-skeleton-row"
          style={{ "--d": `${Math.min(i, 10) * 60}ms` } as CSSProperties}
          className="skeleton-row py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <ShimmerBox className="h-[1.125rem] w-44 rounded" />
              <ShimmerBox className="h-3.5 w-28 rounded-full opacity-80" />
            </div>
            <ShimmerBox className="h-3.5 w-72 max-w-full rounded opacity-85" />
            <ShimmerBox className="h-3.5 w-32 rounded opacity-70" />
          </div>
          <div className="shrink-0 flex items-center sm:pl-4">
            <ShimmerBox className="h-8 w-24 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
