"use client";

import React from "react";
import { BookmarkCheck, Clock, Flame, Target, Trophy } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

const METRIC_SKELETON_ITEMS = [
  { label: "Chuỗi dài nhất", Icon: Flame, tile: "bg-[var(--color-warning-tint)] text-[var(--color-warning-text)]", w: "w-14" },
  { label: "Vốn từ đã lưu", Icon: BookmarkCheck, tile: "bg-[var(--color-success-tint)] text-[var(--color-success-text)]", w: "w-16" },
  { label: "Thời gian học", Icon: Clock, tile: "bg-brand-tint text-brand-text", w: "w-12" },
  { label: "Tổng điểm XP", Icon: Target, tile: "bg-[var(--color-secondary-tint)] text-[var(--color-secondary)]", w: "w-20" },
  { label: "Hạng của bạn", Icon: Trophy, tile: "bg-[var(--color-warning-tint)] text-[var(--color-warning-text)]", w: "w-16" },
] as const;

/**
 * Framed skeleton for AnalyticsMetricsBar.
 * Keeps vertical hairline dividers, colored icon tiles, and static Vietnamese labels mounted.
 */
export function AnalyticsMetricsSkeleton() {
  const spanFor = (idx: number) =>
    idx === 4
      ? "col-span-2 sm:col-span-3 xl:col-span-1 xl:pl-5"
      : idx === 3
      ? "sm:col-span-3 xl:col-span-1 xl:px-5"
      : idx === 0
      ? "sm:col-span-2 xl:col-span-1 xl:pr-5"
      : "sm:col-span-2 xl:col-span-1 xl:px-5";

  return (
    <div
      aria-busy="true"
      className="py-1 grid grid-cols-2 sm:grid-cols-6 xl:grid-cols-5 gap-x-4 gap-y-3.5 sm:gap-x-5 xl:gap-0 xl:divide-x xl:divide-[var(--xp-border)]"
    >
      {METRIC_SKELETON_ITEMS.map((card, idx) => (
        <div
          key={card.label}
          className={`py-0.5 flex items-center gap-2 sm:gap-3 ${spanFor(idx)}`}
        >
          <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${card.tile}`}>
            <card.Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <ShimmerBox className={`h-6 ${card.w} rounded-lg my-0.5`} />
            <div className="text-xs text-sub font-semibold leading-tight mt-0.5 truncate">
              {card.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
