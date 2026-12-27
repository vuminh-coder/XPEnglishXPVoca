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
    bannerClass: "bg-brand border-b-4 border-brand-lip",
    badgeClass: "bg-amber-300 text-amber-950",
    subtitleClass: "text-white/90",
  },
  {
    unitTag: "Unit 2",
    title: "Giới Thiệu Bản Thân & Đại Từ",
    subtitle: "Làm chủ đại từ sở hữu, mẫu câu giới thiệu tên tuổi, quê quán và quốc tịch",
    bannerClass: "bg-emerald-600 dark:bg-emerald-700/80 border-b-4 border-emerald-800 dark:border-emerald-950",
    badgeClass: "bg-amber-300 text-amber-950",
    subtitleClass: "text-emerald-100 dark:text-emerald-200/90",
  },
] as const;

/**
 * Framed 2-unit S-curve pathway skeleton for `/roadmap`:
 * Keeps unit headers, badges, and `"HƯỚNG DẪN"` dock outlines mounted while nodes below load top-down.
 */
export function RoadmapPathwaySkeleton() {
  return (
    <div aria-busy="true" className="w-full py-1 sm:py-4 select-none">
      <div className="w-full relative pt-0 pb-2 sm:py-2">
        <div className="space-y-6 sm:space-y-10">
          {FRAMED_UNIT_BANNERS.map((unit, unitIdx) => (
            <section
              key={unit.unitTag}
              data-testid="roadmap-unit-skeleton-section"
              className="relative"
            >
              <div className="-mx-4 px-4 sm:-mx-6 sm:px-6 pt-1 sm:pt-2.5 lg:pt-4 pb-1.5 sm:pb-2">
                <div
                  className={`w-full min-h-[4.75rem] sm:min-h-[6rem] rounded-2xl sm:rounded-3xl text-white ${unit.bannerClass} shadow-lg overflow-hidden flex items-stretch justify-between`}
                >
                  <div className="flex-1 px-4 sm:px-6 lg:px-7 py-3.5 sm:py-5 flex flex-col justify-center space-y-0.5 sm:space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 sm:px-4 sm:py-1 rounded-full text-xs sm:text-sm font-black tracking-wider uppercase shadow-xs ${unit.badgeClass}`}
                      >
                        {unit.unitTag}
                      </span>
                      <h2 className="text-base sm:text-xl lg:text-2xl font-black font-display text-white leading-tight">
                        {unit.title}
                      </h2>
                    </div>
                    <p className={`hidden sm:block text-sm ${unit.subtitleClass} font-medium leading-snug line-clamp-1`}>
                      {unit.subtitle}
                    </p>
                  </div>

                  <div className="w-14 sm:w-[15%] sm:min-w-[7.25rem] shrink-0 bg-white/10 border-l border-white/15 flex flex-col items-center justify-center px-2 py-2.5 sm:p-3.5 text-white">
                    <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-white stroke-[2.2] sm:mb-1" aria-hidden="true" />
                    <span className="hidden sm:inline text-xs font-bold font-display uppercase tracking-wider whitespace-nowrap leading-none">
                      HƯỚNG DẪN
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative w-full max-w-sm sm:max-w-md mx-auto min-h-[27.5rem] sm:min-h-[28.75rem] pt-11 sm:pt-12 pb-6 sm:pb-10">
                <div className="space-y-9 sm:space-y-12">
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
                            <ShimmerBox className="absolute -top-9 left-1/2 -translate-x-1/2 h-6 w-20 rounded-full bg-brand/30" />
                          )}

                          <ShimmerBox
                            className={`w-16 h-16 min-[360px]:w-18 min-[360px]:h-18 sm:w-20 sm:h-20 rounded-full border-b-[6px] border-black/10 ${
                              isCheckpoint ? "bg-amber-500/30" : ""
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
    </div>
  );
}
