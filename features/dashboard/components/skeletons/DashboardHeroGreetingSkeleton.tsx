"use client";

import React from "react";
import Link from "next/link";
import { BookmarkCheck, Clock, Flame, MessageSquare, Target, Video } from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

export interface DashboardHeroGreetingSkeletonProps {
  /** Optional preset level progress width while hydrating dynamic profile stats. */
  showStaticActionLinks?: boolean;
}

export function DashboardHeroGreetingSkeleton({
  showStaticActionLinks = true,
}: DashboardHeroGreetingSkeletonProps) {
  return (
    <div id="dashboard-hero-greeting" aria-busy="true" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="shrink-0">
            <ShimmerCircle size="w-11 h-11 sm:w-12 sm:h-12" />
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <h1 className="text-[1.125rem] sm:text-2xl font-bold tracking-tight text-main font-display leading-[1.28]">
              <span>
                Chào{" "}
                <ShimmerBox className="inline-block h-5 sm:h-6 w-28 sm:w-36 rounded-md align-middle" />
                , tiếp tục buổi học hôm nay
              </span>
            </h1>
            <div className="h-4 flex items-center">
              <ShimmerBox className="h-3 w-32 rounded" />
            </div>
          </div>
        </div>

        {showStaticActionLinks ? (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <Link
              href="/myvideo"
              className="px-3.5 py-2 rounded-full bg-surface-input border border-theme hover:bg-surface hover:border-theme-strong text-main text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Video className="w-4 h-4 text-sub" aria-hidden="true" />
              <span>Video của tôi</span>
            </Link>
            <Link
              href="/community"
              className="px-3.5 py-2 rounded-full bg-surface-input border border-theme hover:bg-surface hover:border-theme-strong text-main text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-sub" aria-hidden="true" />
              <span>Cộng đồng</span>
            </Link>
          </div>
        ) : (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <div className="px-3.5 py-2 rounded-full bg-surface-input border border-theme flex items-center gap-1.5">
              <Video className="w-4 h-4 text-sub" aria-hidden="true" />
              <ShimmerBox className="h-3.5 w-16 rounded" />
            </div>
            <div className="px-3.5 py-2 rounded-full bg-surface-input border border-theme flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-sub" aria-hidden="true" />
              <ShimmerBox className="h-3.5 w-14 rounded" />
            </div>
          </div>
        )}
      </div>

      {/* Preserves hairline outer divider + cell grid while shimmering dynamic metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-0 pt-2 border-t border-theme lg:divide-x lg:divide-[var(--xp-border)]">
        <div className="py-1.5 px-2.5 lg:px-0 lg:pr-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Flame className="w-4 h-4 text-amber-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1 flex items-center gap-1.5">
            <ShimmerBox className="h-4 w-8 rounded" />
            <span className="text-xs font-medium text-sub truncate">ngày liên tiếp</span>
          </div>
        </div>

        <div className="py-1.5 px-2.5 lg:px-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1 flex items-center gap-1.5">
            <ShimmerBox className="h-4 w-12 rounded" />
            <span className="text-xs font-medium text-sub truncate">đã học</span>
          </div>
        </div>

        <div className="py-1.5 px-2.5 lg:px-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <BookmarkCheck className="w-4 h-4 text-emerald-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1 flex items-center gap-1.5">
            <ShimmerBox className="h-4 w-8 rounded" />
            <span className="text-xs font-medium text-sub truncate">từ đã lưu</span>
          </div>
        </div>

        <div className="py-1.5 px-2.5 lg:px-0 lg:pl-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Target className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 text-sm sm:text-base leading-tight">
              <ShimmerBox className="h-4 w-14 rounded" />
              <ShimmerBox className="h-3.5 w-8 rounded" />
            </div>
            <div
              role="progressbar"
              aria-valuenow={0}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Tiến độ cấp độ XP"
              className="h-1.5 w-full rounded-full bg-canvas-subtle lg:bg-theme mt-1 overflow-hidden"
            >
              <ShimmerBox className="h-full w-1/3 rounded-full bg-brand/30" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
