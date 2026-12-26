"use client";

import React from "react";
import Link from "next/link";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export interface DashboardMissionDeckSkeletonProps {
  /** Wrap inside focal card border when rendered standalone in unit tests. */
  withCardBorder?: boolean;
  /** Target URL for the immediate CTA button ("Học bài hôm nay"). */
  targetHref?: string;
}

/**
 * Inner skeleton for DashboardMissionDeck.
 * Keeps the outer focal card border, "Tiến độ hôm nay:" progress bar frame,
 * and the primary "Học bài hôm nay" CTA visible immediately while shimmering only dynamic data slots.
 */
export function DashboardMissionDeckSkeleton({
  withCardBorder = false,
  targetHref = "/study/listening-speaking",
}: DashboardMissionDeckSkeletonProps) {
  const inner = (
    <div id="dashboard-mission-deck" aria-busy="true" className="space-y-4 relative text-left">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ShimmerBox className="h-4 w-28 rounded bg-brand/20" />
        <ShimmerBox className="h-4 w-36 rounded" />
      </div>

      <div className="space-y-1.5 min-h-[4.75rem] sm:min-h-[4.5rem]">
        <ShimmerBox className="h-6 sm:h-7 w-11/12 rounded-md" />
        <ShimmerBox className="h-4 w-4/5 rounded-md opacity-75" />
        <ShimmerBox className="h-3.5 w-16 rounded-md opacity-60" />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-6 pt-1">
        <div className="flex-1 min-w-0 sm:max-w-xs space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-sub">
            <span className="inline-flex items-center gap-1.5">
              <span>Tiến độ hôm nay:</span>
              <ShimmerBox className="h-3.5 w-10 rounded" />
            </span>
            <ShimmerBox className="h-3.5 w-8 rounded bg-brand/20" />
          </div>
          <div
            role="progressbar"
            aria-valuenow={0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Tiến độ mục tiêu ngày"
            className="h-2 rounded-full bg-canvas-subtle overflow-hidden"
          >
            <ShimmerBox className="h-full w-2/5 rounded-full bg-brand/30" />
          </div>
        </div>

        <Link
          href={targetHref}
          className="w-full sm:w-auto shrink-0 h-11 px-6 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold text-sm flex items-center justify-center cursor-pointer transition-colors whitespace-nowrap"
        >
          Học bài hôm nay
        </Link>
      </div>
    </div>
  );

  if (!withCardBorder) {
    return inner;
  }

  return (
    <div className="rounded-2xl bg-surface border border-theme-strong p-4 sm:p-6 min-h-[10.25rem]">
      {inner}
    </div>
  );
}
