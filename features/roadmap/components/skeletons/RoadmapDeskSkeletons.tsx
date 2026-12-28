"use client";

import React from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Compass,
  Lightbulb,
  MapPin,
  Play,
  Target,
  Trophy,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed hero strip skeleton mirroring `RoadmapHeroStrip` 1:1 to prevent CLS.
 */
export function RoadmapHeroStripSkeleton() {
  return (
    <div id="roadmap-hero-strip" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-brand-tint border border-brand-subtle text-brand-text flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-[1.125rem] sm:text-2xl font-bold tracking-tight text-main font-display leading-[1.28]">
              Lộ trình chinh phục 24 chuyên đề
            </p>
            <div className="h-4 flex items-center">
              <ShimmerBox className="h-3 w-48 rounded" />
            </div>
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <Link
            href="/analytics"
            className="px-3.5 py-2 rounded-full bg-surface-input border border-theme text-main text-xs font-semibold flex items-center gap-1.5"
          >
            <BarChart3 className="w-4 h-4 text-sub" aria-hidden="true" />
            <span>Thống kê</span>
          </Link>
          <Link
            href="/community/leaderboard"
            className="px-3.5 py-2 rounded-full bg-surface-input border border-theme text-main text-xs font-semibold flex items-center gap-1.5"
          >
            <Trophy className="w-4 h-4 text-sub" aria-hidden="true" />
            <span>Xếp hạng</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-0 pt-2 border-t border-theme lg:divide-x lg:divide-[var(--xp-border)]">
        <div className="py-1.5 px-2.5 lg:px-0 lg:pr-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-text shrink-0" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <ShimmerBox className="h-4 w-12 rounded" />
            <span className="text-xs font-medium text-sub">chặng xong</span>
          </div>
        </div>
        <div className="py-1.5 px-2.5 lg:px-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <MapPin className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <ShimmerBox className="h-4 w-28 rounded" />
        </div>
        <div className="py-1.5 px-2.5 lg:px-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Trophy className="w-4 h-4 text-amber-text shrink-0" aria-hidden="true" />
          <ShimmerBox className="h-4 w-32 rounded" />
        </div>
        <div className="py-1.5 px-2.5 lg:px-0 lg:pl-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Target className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-sub">Tiến độ lộ trình</span>
              <ShimmerBox className="h-3.5 w-8 rounded" />
            </div>
            <div className="h-1.5 w-full rounded-full bg-canvas-subtle lg:bg-theme overflow-hidden">
              <div className="h-full w-6 rounded-full bg-brand/30" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Framed focal deck skeleton mirroring `RoadmapFocusDeck` 1:1 inside `RoadmapLoading`.
 */
export function RoadmapFocusDeckSkeleton() {
  return (
    <div id="roadmap-focus-deck" className="space-y-3.5 text-left">
      <div className="flex items-center justify-between gap-2">
        <ShimmerBox className="h-3.5 w-36 rounded" />
        <ShimmerBox className="h-3.5 w-28 rounded" />
      </div>

      <div className="space-y-1.5">
        <ShimmerBox className="h-5 w-4/5 rounded-md" />
        <ShimmerBox className="h-3.5 w-full rounded" />
        <ShimmerBox className="h-3.5 w-2/3 rounded" />
      </div>

      <div className="space-y-3 pt-0.5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <ShimmerBox className="h-3.5 w-28 rounded" />
            <ShimmerBox className="h-3.5 w-8 rounded" />
          </div>
          <div className="h-2 rounded-full bg-canvas-subtle overflow-hidden" />
        </div>

        <span className="w-full h-11 px-5 rounded-full bg-brand/85 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 whitespace-nowrap font-display opacity-90">
          <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
          <span>Học tiếp: Chặng 1</span>
        </span>
      </div>
    </div>
  );
}

export function RoadmapMilestoneSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-text shrink-0" aria-hidden="true" />
          <span className="text-sm font-semibold text-main">Cột mốc đánh giá kế tiếp</span>
        </div>
        <ShimmerBox className="h-3.5 w-12 rounded" />
      </div>
      <ShimmerBox className="h-4 w-3/4 rounded" />
      <ShimmerBox className="h-3 w-full rounded" />
      <div className="h-1.5 rounded-full bg-canvas-subtle overflow-hidden" />
    </div>
  );
}

export function RoadmapDetailSkeleton() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <span className="text-sm font-semibold text-main">Chi tiết chặng đang chọn</span>
        </div>
        <ShimmerBox className="h-3.5 w-14 rounded" />
      </div>
      <ShimmerBox className="h-4 w-2/3 rounded" />
      <ShimmerBox className="h-3 w-full rounded" />
      <ShimmerBox className="h-3 w-5/6 rounded" />
    </div>
  );
}
