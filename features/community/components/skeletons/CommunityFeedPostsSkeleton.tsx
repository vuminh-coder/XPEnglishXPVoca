"use client";

import React, { type CSSProperties } from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

const FEED_POST_ROWS = [0, 1, 2] as const;

/**
 * Framed post list skeleton matching `PostCard` vertical density for `/community`.
 * Staggers rows top-down via `.skeleton-row` + `--d`.
 */
export function CommunityFeedPostsSkeleton({ rows = FEED_POST_ROWS.length }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải bài viết cộng đồng"
      className="divide-y divide-[var(--xp-border)]"
    >
      <span className="sr-only">Đang tải danh sách bài viết...</span>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          data-testid="community-feed-skeleton-row"
          style={{ "--d": `${Math.min(i, 10) * 60}ms` } as CSSProperties}
          className="skeleton-row py-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <ShimmerCircle size="w-9 h-9" className="shrink-0" />
              <div className="space-y-1.5 min-w-0">
                <ShimmerBox className="h-3.5 w-32 rounded" />
                <ShimmerBox className="h-2.5 w-24 rounded opacity-80" />
              </div>
            </div>
            <ShimmerBox className="h-5 w-16 rounded-full shrink-0" />
          </div>
          <div className="space-y-2">
            <ShimmerBox className="h-3.5 w-full rounded" />
            <ShimmerBox className="h-3.5 w-4/5 rounded" />
          </div>
          <div className="flex items-center gap-5 pt-1">
            <ShimmerBox className="h-4 w-14 rounded" />
            <ShimmerBox className="h-4 w-20 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
