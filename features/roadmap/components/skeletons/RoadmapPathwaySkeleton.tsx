"use client";

import React, { type CSSProperties, useMemo } from "react";
import { BookOpen } from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { getCuratedUnitGroups } from "../../data/curatedRoadmapPathway";

const S_CURVE_POSITIONS = [60, 67, 58, 42, 33, 50] as const;

interface FramedBannerTheme {
  bannerClass: string;
  badgeClass: string;
  subtitleClass: string;
}

function getFramedUnitBannerTheme(colorTheme?: string, unitNumber: number = 1): FramedBannerTheme {
  const cycleColors = ["blue", "emerald", "purple", "amber", "teal"] as const;
  const resolved = colorTheme || cycleColors[(unitNumber - 1) % cycleColors.length];

  switch (resolved) {
    case "blue":
      return {
        bannerClass: "bg-brand border-b-[3px] border-brand-lip",
        badgeClass: "bg-amber-300 text-amber-950",
        subtitleClass: "text-white/90",
      };
    case "emerald":
      return {
        bannerClass: "bg-emerald-600 dark:bg-emerald-700/80 border-b-[3px] border-emerald-800 dark:border-emerald-950",
        badgeClass: "bg-amber-300 text-amber-950",
        subtitleClass: "text-emerald-100 dark:text-emerald-200/90",
      };
    case "purple":
      return {
        bannerClass: "bg-purple-600 dark:bg-purple-700/80 border-b-[3px] border-purple-800 dark:border-purple-950",
        badgeClass: "bg-amber-300 text-amber-950",
        subtitleClass: "text-purple-100 dark:text-purple-200/90",
      };
    case "amber":
      return {
        bannerClass: "bg-amber-600 dark:bg-amber-700/85 border-b-[3px] border-amber-800 dark:border-amber-950",
        badgeClass: "bg-white/95 dark:bg-amber-100 text-amber-950",
        subtitleClass: "text-amber-100 dark:text-amber-200/90",
      };
    case "teal":
    default:
      return {
        bannerClass: "bg-teal-600 dark:bg-teal-700/85 border-b-[3px] border-teal-800 dark:border-teal-950",
        badgeClass: "bg-amber-300 text-amber-950",
        subtitleClass: "text-teal-100 dark:text-teal-200/90",
      };
  }
}

export interface RoadmapPathwaySkeletonProps {
  /** Initial unit number from `?unit=` query / `#unit-N` hash so deep links frame the right Units immediately. */
  startUnitNumber?: number;
}

/**
 * Framed 2-unit S-curve pathway skeleton for `/roadmap`:
 * Matches 1:1 geometry of `ZiczacUnitHeader`, `ZiczacStepNode`, and `ZiczacMilestoneCheckpoint` (`0px CLS`),
 * preserves target `?unit=N` framing, and staggers all banners/rows top-down.
 */
export function RoadmapPathwaySkeleton({ startUnitNumber = 1 }: RoadmapPathwaySkeletonProps) {
  const framedUnits = useMemo(() => {
    const allUnits = getCuratedUnitGroups();
    const safeUnit =
      typeof startUnitNumber === "number" && Number.isFinite(startUnitNumber) && startUnitNumber >= 1
        ? Math.min(allUnits.length, Math.floor(startUnitNumber))
        : 1;
    const startIdx = Math.max(0, safeUnit - 1);
    const slice = allUnits.slice(startIdx, startIdx + 2);

    return slice.map((u) => {
      const match = u.unitTitle.match(/^(Unit\s+\d+)(?::\s*(.*))?$/i);
      const unitTag = match ? match[1] : `Unit ${u.unitNumber}`;
      const cleanTitle = match && match[2] ? match[2] : u.unitTitle;
      return {
        unitNumber: u.unitNumber,
        unitTag,
        title: cleanTitle,
        subtitle: u.unitSubtitle,
        ...getFramedUnitBannerTheme(u.colorTheme, u.unitNumber),
      };
    });
  }, [startUnitNumber]);

  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Đang tải lộ trình học tập"
      className="w-full relative pt-0 pb-2 sm:py-1 select-none"
    >
      <span className="sr-only">Đang đồng bộ tiến độ lộ trình học tập...</span>
      <div className="space-y-5 sm:space-y-7">
        {framedUnits.map((unit, unitIdx) => (
          <section
            key={unit.unitTag}
            data-testid="roadmap-unit-skeleton-section"
            className="relative"
          >
            <div
              style={{ "--d": `${Math.min(unitIdx * 6, 12) * 50}ms` } as CSSProperties}
              className="skeleton-row -mx-4 px-4 sm:-mx-6 sm:px-6 pt-1 sm:pt-2 lg:pt-2.5 pb-1.5 sm:pb-2"
            >
              <div
                className={`w-full rounded-2xl text-white ${unit.bannerClass} shadow-sm px-4 sm:px-5 py-2.5 sm:py-3.5 min-h-[3.875rem] sm:min-h-[4.5rem] overflow-hidden flex items-center justify-between gap-3`}
              >
                <div className="flex-1 flex flex-col justify-center space-y-0.5 sm:space-y-1 min-w-0">
                  <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 sm:px-3 sm:py-0.5 rounded-full text-xs font-black tracking-wide uppercase shadow-2xs shrink-0 ${unit.badgeClass}`}
                    >
                      {unit.unitTag}
                    </span>
                    <h2 className="text-[0.9375rem] sm:text-lg font-bold font-display text-white leading-snug">
                      {unit.title}
                    </h2>
                  </div>
                  <p className={`hidden sm:block text-xs sm:text-[0.8125rem] ${unit.subtitleClass} font-medium leading-snug line-clamp-1`}>
                    {unit.subtitle}
                  </p>
                </div>

                <div className="shrink-0 h-9 w-9 sm:h-10 sm:w-auto sm:px-3.5 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center gap-2 text-white">
                  <BookOpen className="w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-white stroke-[2.2] shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline text-xs font-bold font-display uppercase tracking-wider whitespace-nowrap leading-none">
                    HƯỚNG DẪN
                  </span>
                </div>
              </div>
            </div>

            <div className="relative w-full max-w-sm sm:max-w-lg mx-auto min-h-[22rem] sm:min-h-[24rem] pt-10 sm:pt-11 pb-4 sm:pb-6">
              <div className="space-y-5 sm:space-y-6">
                {S_CURVE_POSITIONS.map((xPercent, idx) => {
                  const isCheckpoint = idx === 5;
                  const labelOnRight = isCheckpoint || xPercent <= 50;
                  const isFirstActive = unitIdx === 0 && idx === 0;
                  const staggerStyle = {
                    "--d": `${Math.min(unitIdx * 6 + idx + 1, 12) * 50}ms`,
                  } as CSSProperties;

                  return (
                    <div
                      key={idx}
                      data-testid="roadmap-node-skeleton-row"
                      style={staggerStyle}
                      className="skeleton-row relative w-full flex items-center min-h-[4.75rem] sm:min-h-[5.25rem]"
                    >
                      <div
                        className={
                          isCheckpoint
                            ? "mx-auto relative flex items-center justify-center"
                            : "absolute transform -translate-x-1/2 flex items-center"
                        }
                        style={isCheckpoint ? undefined : { left: `${xPercent}%` }}
                      >
                        {isFirstActive && (
                          <div className="absolute -top-[2.75rem] left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
                            <ShimmerBox className="h-6 w-20 rounded-full bg-brand/30" />
                            <div className="w-0 h-0 border-x-4 border-x-transparent border-t-[6px] border-t-brand/30" />
                          </div>
                        )}

                        <div className="relative">
                          {isFirstActive && (
                            <div className="absolute -inset-2 rounded-full border-[5px] border-[var(--xp-border)]/70 pointer-events-none" />
                          )}

                          <ShimmerCircle
                            className={`border-b-[5px] border-black/10 dark:border-white/10 ${
                              isCheckpoint
                                ? "w-[3.875rem] h-[3.875rem] min-[360px]:w-[4.125rem] min-[360px]:h-[4.125rem] sm:w-[4.625rem] sm:h-[4.625rem] bg-amber-500/30"
                                : "w-14 h-14 min-[360px]:w-[3.75rem] min-[360px]:h-[3.75rem] sm:w-[4.25rem] sm:h-[4.25rem]"
                            }`}
                          />

                          <div
                            className={`absolute top-1/2 -translate-y-1/2 space-y-1.5 ${
                              isCheckpoint
                                ? "w-[6.5rem] min-[390px]:w-[7.25rem] sm:w-[12.5rem] left-[calc(100%+10px)] sm:left-[calc(100%+14px)]"
                                : `w-[4.375rem] min-[390px]:w-[4.875rem] sm:w-[12rem] ${
                                    labelOnRight
                                      ? "left-[calc(100%+8px)] min-[390px]:left-[calc(100%+10px)] sm:left-[calc(100%+14px)]"
                                      : "right-[calc(100%+8px)] min-[390px]:right-[calc(100%+10px)] sm:right-[calc(100%+14px)] flex flex-col items-end"
                                  }`
                            }`}
                          >
                            <ShimmerBox
                              className={`h-4 rounded ${
                                isCheckpoint ? "w-24 sm:w-32 bg-amber-500/20" : "w-16 sm:w-28"
                              }`}
                            />
                            <ShimmerBox
                              className={`hidden sm:block h-3 rounded opacity-70 ${
                                isCheckpoint ? "w-24" : "w-20"
                              }`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
