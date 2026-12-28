"use client";

import React from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  Compass,
  MapPin,
  Target,
  Trophy,
} from "lucide-react";

export interface RoadmapHeroStripProps {
  completedStepsCount: number;
  totalStepsCount: number;
  overallProgress: number;
  activeUnitNumber: number;
  activeUnitTitle?: string;
  nextStepNumber: number;
  nextCheckpointUnitNumber?: number;
  stepsUntilNextCheckpoint: number;
}

function resolvePedagogicalPhase(unitNumber: number): string {
  if (unitNumber <= 6) return "A1 Khởi đầu";
  if (unitNumber <= 12) return "A1+ Mở rộng";
  if (unitNumber <= 18) return "A2 Kết nối";
  return "A2+ Tăng tốc";
}

/**
 * Quiet Folio header & 4-metric hairline strip matching `DashboardHeroGreeting`.
 * Uses `<h2>` instead of `<h1>` so route heading hierarchy rules stay intact.
 */
export const RoadmapHeroStrip = React.memo(function RoadmapHeroStrip({
  completedStepsCount,
  totalStepsCount,
  overallProgress,
  activeUnitNumber,
  nextStepNumber,
  nextCheckpointUnitNumber,
  stepsUntilNextCheckpoint,
}: RoadmapHeroStripProps) {
  const phaseLabel = resolvePedagogicalPhase(activeUnitNumber);
  const clampedPercent = Math.max(0, Math.min(100, Math.round(overallProgress)));

  return (
    <div id="roadmap-hero-strip" className="space-y-4">
      {/* Top Headline & Direct Progress Suite Utilities */}
      <div className="animate-section-reveal flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-brand-tint border border-brand-subtle text-brand-text flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1 space-y-0.5">
            <h2 className="text-[1.125rem] sm:text-2xl font-bold tracking-tight text-main font-display leading-[1.28]">
              Lộ trình chinh phục 24 chuyên đề
            </h2>
            <p className="text-xs font-medium text-sub tabular-nums">
              {totalStepsCount} chặng chuẩn hóa · Đang ở {phaseLabel}
            </p>
          </div>
        </div>

        {/* Quiet Direct Utilities on Tablet/Desktop (mirrors Dashboard Hero links) */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <Link
            href="/analytics"
            className="px-3.5 py-2 rounded-full bg-surface-input border border-theme hover:bg-surface hover:border-theme-strong text-main text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-sub" aria-hidden="true" />
            <span>Thống kê</span>
          </Link>
          <Link
            href="/community/leaderboard"
            className="px-3.5 py-2 rounded-full bg-surface-input border border-theme hover:bg-surface hover:border-theme-strong text-main text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-sub" aria-hidden="true" />
            <span>Xếp hạng</span>
          </Link>
        </div>
      </div>

      {/* 4-Column Quiet Hairline Metrics Strip */}
      <div className="animate-section-reveal grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-0 pt-2 border-t border-theme lg:divide-x lg:divide-[var(--xp-border)]">
        {/* Metric 1: Completed Stages */}
        <div className="py-1.5 px-2.5 lg:px-0 lg:pr-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="text-sm sm:text-base font-bold text-main tabular-nums truncate leading-tight">
              {completedStepsCount}/{totalStepsCount}{" "}
              <span className="text-xs font-medium text-sub">chặng xong</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Active Unit & Step */}
        <div className="py-1.5 px-2.5 lg:px-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <MapPin className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="text-sm sm:text-base font-bold text-main tabular-nums truncate leading-tight">
              Unit {activeUnitNumber}/24{" "}
              <span className="text-xs font-medium text-sub">· Chặng {nextStepNumber}</span>
            </div>
          </div>
        </div>

        {/* Metric 3: Next Checkpoint Countdown */}
        <div className="py-1.5 px-2.5 lg:px-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Trophy className="w-4 h-4 text-amber-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="text-sm sm:text-base font-bold text-main tabular-nums truncate leading-tight">
              {stepsUntilNextCheckpoint > 0 ? (
                <>
                  Còn {stepsUntilNextCheckpoint}{" "}
                  <span className="text-xs font-medium text-sub">
                    chặng tới mốc U{nextCheckpointUnitNumber ?? activeUnitNumber}
                  </span>
                </>
              ) : (
                <span className="text-emerald-text text-xs sm:text-sm font-bold">
                  Đã mở hết các mốc
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Metric 4: Overall Roadmap Progress */}
        <div className="py-1.5 px-2.5 lg:px-0 lg:pl-5 rounded-lg bg-canvas-subtle/60 lg:bg-transparent flex items-center gap-2.5">
          <Target className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2 text-sm sm:text-base font-bold text-main tabular-nums leading-tight">
              <span className="text-xs font-medium text-sub">Tiến độ lộ trình</span>
              <span className="text-xs font-semibold text-brand-text">{clampedPercent}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={clampedPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Tiến độ toàn lộ trình"
              className="h-1.5 w-full rounded-full bg-canvas-subtle lg:bg-theme mt-1 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-brand transition-all duration-300"
                style={{ width: `${clampedPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});
