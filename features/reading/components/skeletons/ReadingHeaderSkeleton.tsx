"use client";

import React from "react";
import { Search } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

const CATEGORY_TABS = [
  "Tất cả bài đọc",
  "Cơ bản (A1-A2)",
  "Trung cấp (B1-B2)",
  "Nâng cao (C1-C2)",
  "Đã hoàn thành",
] as const;

/**
 * Framed header skeleton for `/study/reading`: keeps `<h1>Đọc hiểu</h1>`,
 * real bordered category pills, and desktop search box outline mounted immediately.
 */
export function ReadingHeaderSkeleton() {
  return (
    <>
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
            Đọc hiểu
          </h1>
          <span aria-busy="true" className="inline-flex items-center">
            <ShimmerBox className="h-4 w-24 rounded-full opacity-75" />
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="relative max-w-full min-w-0 flex-1 lg:flex-initial">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pr-6 sm:pr-0 hide-scrollbar">
            {CATEGORY_TABS.map((label, idx) => (
              <span
                key={label}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap select-none ${
                  idx === 0
                    ? "bg-brand text-white shadow-xs"
                    : "bg-surface border border-theme text-sub"
                }`}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div
            aria-busy="true"
            className="relative w-64 xl:w-72 h-9 pl-9 pr-4 rounded-full bg-surface border border-theme flex items-center shadow-2xs"
          >
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-theme pointer-events-none"
              aria-hidden="true"
            />
            <ShimmerBox className="h-3.5 w-32 rounded" />
          </div>
        </div>
      </div>
    </>
  );
}
