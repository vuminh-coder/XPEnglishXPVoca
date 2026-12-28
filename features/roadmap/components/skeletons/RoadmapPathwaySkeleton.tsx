"use client";

import React, { type CSSProperties } from "react";
import { BookOpen } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

const S_CURVE_POSITIONS = [60, 67, 58, 42, 33, 40] as const;

const FRAMED_UNIT_BANNERS = [
  {
    unitTag: "Unit 1",
    title: "Chào Hỏi & Giao Tiếp Lịch Sự",
    subtitle: "Nạp 30 từ vựng chào hỏi, đại từ nhân xưng & cấu trúc mở đầu hội thoại lịch thiệp",
    cardBorder: "border-brand/45 shadow-2xs",
    railClass: "bg-brand",
    badgeClass: "bg-brand-tint text-brand-text border-brand-subtle",
    isActive: true,
  },
  {
    unitTag: "Unit 2",
    title: "Giới Thiệu Bản Thân & Đại Từ",
    subtitle: "Làm chủ đại từ sở hữu, mẫu câu giới thiệu tên tuổi, quê quán và quốc tịch",
    cardBorder: "border-theme-strong",
    railClass: "bg-emerald-accent",
    badgeClass: "bg-emerald-tint text-emerald-text border-[var(--color-success)]/25",
    isActive: false,
  },
] as const;

/**
 * Framed 2-unit Folio S-curve pathway skeleton matching `ZiczacRoadmapPathway` 1:1.
 * Keeps Folio unit cards, badges, and `"HƯỚNG DẪN"` pills mounted while nodes load top-down.
 */
export function RoadmapPathwaySkeleton() {
  return (
    <div aria-busy="true" className="w-full py-1 sm:py-2 select-none">
      <div className="space-y-6 sm:space-y-10">
        {FRAMED_UNIT_BANNERS.map((unit, unitIdx) => (
          <section
            key={unit.unitTag}
            data-testid="roadmap-unit-skeleton-section"
            className="relative"
          >
            <div className="pt-2 sm:pt-3 pb-2">
              <div
                className={`relative rounded-2xl bg-surface border ${unit.cardBorder} flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5 overflow-hidden`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full ${unit.railClass}`}
                />

                <div className="flex-1 min-w-0 pl-1.5 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums border ${unit.badgeClass}`}
                    >
                      {unit.unitTag}
                    </span>
                    <ShimmerBox className="h-3.5 w-14 rounded" />
                  </div>
                  <h2 className="text-sm sm:text-base lg:text-lg font-bold font-display text-main leading-snug truncate">
                    {unit.title}
                  </h2>
                  <p className="hidden sm:block text-xs text-sub font-normal leading-snug line-clamp-1">
                    {unit.subtitle}
                  </p>
                </div>

                <div className="h-9 px-2.5 sm:px-3.5 rounded-full bg-surface-input border border-theme text-main text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0">
                  <BookOpen className="w-4 h-4 text-brand-text stroke-[2] shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline whitespace-nowrap">HƯỚNG DẪN</span>
                </div>
              </div>
            </div>

            <div className="relative w-full max-w-sm sm:max-w-md mx-auto min-h-[26rem] sm:min-h-[27.5rem] pt-9 sm:pt-10 pb-5 sm:pb-8">
              <div className="space-y-8 sm:space-y-10">
                {S_CURVE_POSITIONS.map((xPercent, idx) => {
                  const isCheckpoint = idx === 5;
                  const labelOnRight = xPercent <= 50;
                  const staggerStyle = {
                    "--d": `${Math.min(unitIdx * 6 + idx, 12) * 50}ms`,
                  } as CSSProperties;
                  return (
                    <div
                      key={idx}
                      data-testid="roadmap-node-skeleton-row"
                      style={staggerStyle}
                      className="skeleton-row relative w-full flex items-center justify-center min-h-[6rem]"
                    >
                      <div
                        className={
                          isCheckpoint
                            ? "flex items-center justify-center"
                            : "absolute transform -translate-x-1/2 flex items-center"
                        }
                        style={isCheckpoint ? undefined : { left: `${xPercent}%` }}
                      >
                        {unitIdx === 0 && idx === 0 && (
                          <ShimmerBox className="absolute -top-9 left-1/2 -translate-x-1/2 h-5 w-20 rounded-full bg-brand/30" />
                        )}

                        <ShimmerBox
                          className={`w-16 h-16 min-[360px]:w-18 min-[360px]:h-18 sm:w-20 sm:h-20 rounded-full border-b-[3px] border-theme-strong ${
                            isCheckpoint ? "bg-amber-500/25" : ""
                          }`}
                        />

                        {!isCheckpoint && (
                          <div
                            className={`absolute top-1/2 -translate-y-1/2 w-[4rem] min-[360px]:w-[4.25rem] sm:w-[11rem] space-y-1 ${
                              labelOnRight
                                ? "left-[calc(100%+10px)] sm:left-[calc(100%+14px)]"
                                : "right-[calc(100%+10px)] sm:right-[calc(100%+14px)] flex flex-col items-end"
                            }`}
                          >
                            <ShimmerBox className="h-3.5 w-16 sm:w-28 rounded" />
                            <ShimmerBox className="h-2.5 w-12 sm:w-20 rounded opacity-70" />
                          </div>
                        )}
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
