"use client";

import React from "react";
import { Search, Star } from "lucide-react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

const STATUS_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "learning", label: "Đang học" },
  { id: "done", label: "Đã xong" },
  { id: "favorite", label: "Yêu thích", isFav: true },
] as const;

const CATEGORY_LABELS = [
  "Tất cả",
  "Giao tiếp",
  "TED Talks",
  "Kinh doanh",
  "Phim ảnh",
  "Tin tức",
  "IELTS / TOEIC",
  "Tổng hợp",
] as const;

/**
 * Framed bottom 5-column video library grid skeleton for `/myvideo`.
 * Keeps section title `"Thư viện bài học"`, status underline tabs, search box outline,
 * and category filter pills visible immediately while shimmering ONLY the video tiles.
 */
export function MyVideoLibrarySkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="hidden lg:block space-y-4 pt-2 border-t border-theme">
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-1 border-b border-theme">
          <div className="flex flex-wrap items-center gap-4 min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-main font-display shrink-0">
              Thư viện bài học
            </h2>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
              {STATUS_TABS.map((tab, idx) => (
                <span
                  key={tab.id}
                  className={`px-2.5 py-2 text-xs sm:text-[0.8125rem] whitespace-nowrap flex items-center gap-1 border-b-2 -mb-px ${
                    idx === 0
                      ? "border-brand text-brand-text font-bold"
                      : "border-transparent text-sub font-medium"
                  }`}
                >
                  <span>{tab.label}</span>
                  {"isFav" in tab && tab.isFav && (
                    <Star className="w-3 h-3 text-muted-theme" aria-hidden="true" />
                  )}
                </span>
              ))}
            </div>
          </div>

          <div
            aria-busy="true"
            className="w-full lg:w-72 shrink-0 h-10 pl-9.5 pr-4 rounded-full bg-surface-input border border-theme relative flex items-center"
          >
            <Search
              className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-theme pointer-events-none"
              aria-hidden="true"
            />
            <ShimmerBox className="h-3.5 w-36 rounded" />
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORY_LABELS.map((label, idx) => (
            <span
              key={label}
              className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap inline-flex items-center ${
                idx === 0 ? "font-bold text-brand-text bg-brand-tint" : "font-medium text-sub"
              }`}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      <div
        aria-busy="true"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6"
      >
        {Array.from({ length: count }, (_, idx) => (
          <div key={idx} className="space-y-2">
            <ShimmerBox className="aspect-[16/10] w-full rounded-xl" />
            <div className="pt-0.5 space-y-1">
              <ShimmerBox className="h-3 w-28 rounded-full" />
              <ShimmerText className="h-4 w-full rounded-md" />
            </div>
            <div className="pt-1 flex items-center justify-between gap-2">
              <ShimmerText className="h-3 w-24 rounded" />
              <div className="flex items-center gap-1">
                <ShimmerCircle className="w-7 h-7" />
                <ShimmerCircle className="w-7 h-7" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
