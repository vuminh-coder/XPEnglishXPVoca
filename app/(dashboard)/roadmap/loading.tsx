"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";

/**
 * RoadmapLoading
 * 1:1 Ziczac S-Curve Skeleton matching `app/(dashboard)/roadmap/page.tsx`, `ZiczacUnitHeader`, `ZiczacStepNode`, and `ZiczacMilestoneCheckpoint`.
 */
export default function RoadmapLoading() {
  const sCurvePositions = [60, 67, 58, 42, 33, 50];

  const renderUnitSkeleton = (unitIdx: number) => (
    <div key={unitIdx} className="w-full relative pt-0 pb-2 sm:py-2">
      {/* Unit Header Banner Skeleton (Matches ZiczacUnitHeader border-b-4 border-brand-lip & right Guidebook dock) */}
      <div className="-mx-4 px-4 sm:-mx-6 sm:px-6 pt-1 sm:pt-2.5 lg:pt-4 pb-1.5 sm:pb-2">
        <div className="w-full min-h-[4.75rem] sm:min-h-[6rem] rounded-2xl sm:rounded-3xl bg-brand/25 border-b-4 border-brand-lip/40 overflow-hidden flex items-stretch justify-between">
          <div className="flex-1 px-4 sm:px-6 lg:px-7 py-3.5 sm:py-5 space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 sm:gap-3">
              <ShimmerBox className="h-5 sm:h-7 w-16 sm:w-20 rounded-lg sm:rounded-xl bg-amber-tint" />
              <ShimmerBox className="h-5 sm:h-6 w-40 sm:w-56 rounded bg-surface/40" />
            </div>
            <ShimmerBox className="hidden sm:block h-3.5 w-60 sm:w-80 rounded bg-surface/30" />
          </div>
          <div className="w-14 sm:w-[15%] sm:min-w-[7.25rem] bg-surface/15 border-l border-theme flex items-center justify-center shrink-0">
            <ShimmerBox className="w-6 h-6 sm:w-16 sm:h-5 rounded bg-surface/30" />
          </div>
        </div>
      </div>

      {/* 6-Step Duolingo S-Curve Nodes Skeleton matching ZiczacStepNode exact sizes (w-16 h-16 min-[360px]:w-18 sm:w-20) */}
      <div className="relative w-full max-w-sm sm:max-w-md mx-auto min-h-[27.5rem] sm:min-h-[28.75rem] pt-11 sm:pt-12 pb-6 sm:pb-10">
        <div className="space-y-9 sm:space-y-12">
          {sCurvePositions.map((xPercent, idx) => {
            const isCheckpoint = idx === 5;
            const labelOnRight = xPercent <= 50;
            return (
              <div key={idx} className="relative w-full flex items-center min-h-[6rem]">
                <div
                  className="absolute transform -translate-x-1/2 flex items-center"
                  style={{ left: `${xPercent}%` }}
                >
                  {/* Step 1 Active Floating Pill Bubble */}
                  {unitIdx === 0 && idx === 0 && (
                    <ShimmerBox className="absolute -top-9 left-1/2 -translate-x-1/2 h-6 w-20 rounded-xl bg-brand/30" />
                  )}

                  {/* Circular 3D Node Skeleton matching ZiczacStepNode & ZiczacMilestoneCheckpoint */}
                  <ShimmerBox
                    className={`${
                      isCheckpoint
                        ? "w-18 h-18 sm:w-20 sm:h-20 bg-amber-tint"
                        : "w-16 h-16 min-[360px]:w-18 min-[360px]:h-18 sm:w-20 sm:h-20"
                    } rounded-full border-b-[6px] border-theme-strong/30`}
                  />

                  {/* Alternating Concise Side Label (`w-[4.125rem] min-[360px]:w-[4.625rem] sm:w-[11rem]`) */}
                  <div
                    className={`absolute top-1/2 -translate-y-1/2 w-[4.125rem] min-[360px]:w-[4.625rem] sm:w-[11rem] space-y-1 ${
                      labelOnRight ? "left-full ml-2.5 sm:ml-4" : "right-full mr-2.5 sm:mr-4 flex flex-col items-end"
                    }`}
                  >
                    <ShimmerBox className="h-3.5 w-16 sm:w-28 rounded" />
                    <ShimmerBox className="h-2.5 w-12 sm:w-20 rounded opacity-70" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative space-y-4 pb-16 md:pb-8 px-0 select-none font-sans">
      {/* 1. APP TOP HEADER SKELETON */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        tabWidths={["w-24", "w-20", "w-28"]}
        hideOnSmallIndices={[1]}
        hideOnMediumIndices={[2]}
        showMobileSearch={true}
        rightDesktopCtaWidth="w-40"
        showGamificationStats={false}
      />

      {/* 2. UNIFIED MAIN CONTAINER */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 space-y-3 sm:space-y-4 pt-2 sm:pt-3 lg:pt-6">
        {/* Heading + Goal + Quick Jumps Skeleton (1:1 parity with page.tsx) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 pb-3 border-b border-theme">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <ShimmerBox className="h-7 w-56 rounded-lg" />
              <ShimmerBox className="h-4 w-28 rounded" />
            </div>
            <ShimmerBox className="h-4 w-72 max-w-full rounded" />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[1, 2, 3, 4].map((idx) => (
              <ShimmerBox key={idx} className="h-11 sm:h-8 w-16 rounded-lg" />
            ))}
          </div>
        </div>

        {/* Desktop-only Inline Search & Primary Continue CTA Skeleton */}
        <div className="hidden lg:flex items-center justify-between gap-3">
          <ShimmerBox className="h-10 flex-1 max-w-md rounded-xl" />
          <ShimmerBox className="h-10 w-44 rounded-xl bg-brand/25 shrink-0" />
        </div>

        {/* 3. FULL WIDTH DUOLINGO PATHWAY SKELETON */}
        <div className="w-full min-w-0">
          <div className="w-full py-1 sm:py-4">
            {renderUnitSkeleton(0)}
            {renderUnitSkeleton(1)}
          </div>
        </div>
      </div>
    </div>
  );
}
