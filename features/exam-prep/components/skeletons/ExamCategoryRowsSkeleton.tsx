"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

const EXAM_ROW_SPECS = [
  {
    badge: "TOEIC L&R",
    badgeClass: "bg-brand-tint text-brand-text border-brand-subtle",
    title: "ETS TOEIC Nghe & Đọc",
  },
  {
    badge: "IELTS",
    badgeClass:
      "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/40",
    title: "IELTS Academic & General Full Test",
  },
  {
    badge: "SPEAKING & WRITING",
    badgeClass:
      "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/70 dark:border-purple-800/40",
    title: "Luyện Nói & Viết AI Chuẩn Quốc Tế",
  },
] as const;

/**
 * Framed 3-row 5-column carousel shelf skeleton (`3 × 5 = 15` `aspect-[16/10]` cover tiles).
 * Keeps section badges, row titles, and circular carousel controls visible immediately.
 */
export function ExamCategoryRowsSkeleton() {
  return (
    <div className="space-y-6 sm:space-y-7 pt-1">
      {EXAM_ROW_SPECS.map((section) => (
        <div key={section.badge} className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-bold font-sans uppercase tracking-wide border shrink-0 ${section.badgeClass}`}
              >
                {section.badge}
              </span>
              <h2 className="text-[0.9375rem] sm:text-lg font-extrabold text-main font-display truncate">
                {section.title}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span aria-busy="true" className="inline-flex mr-0.5">
                <ShimmerText className="h-3.5 w-8" />
              </span>
              <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub opacity-40 flex items-center justify-center">
                <ChevronLeft className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              </span>
              <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub opacity-40 flex items-center justify-center">
                <ChevronRight className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              </span>
            </div>
          </div>

          <div
            aria-busy="true"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5"
          >
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className={`flex flex-col gap-2.5 select-none ${
                  idx > 0 ? "hidden sm:flex" : ""
                }`}
              >
                <ShimmerBox className="aspect-[16/10] w-full rounded-[18px] border border-theme" />
                <div className="space-y-1.5 px-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <ShimmerText className="h-3 w-20" />
                    <ShimmerCircle className="w-3.5 h-3.5" />
                  </div>
                  <ShimmerText className="h-4 w-11/12" />
                  <div className="flex items-center justify-between pt-0.5">
                    <ShimmerText className="h-3 w-24" />
                    <ShimmerText className="h-3 w-12" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
