"use client";

import React, { type CSSProperties } from "react";
import { BookOpen, Brain, Sparkles } from "lucide-react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed 2-column player + study dock skeleton (`1.42fr : 1fr`) for `/myvideo`.
 * Keeps dock borders and underline tab labels (`Phụ Đề`, `Chép Chính Tả`, `Bộ Thẻ AI`) mounted immediately.
 */
export function MyVideoWorkspaceSkeleton() {
  return (
    <div
      role="status"
      data-testid="myvideo-workspace-skeleton"
      className="grid grid-cols-1 lg:grid-cols-[1.42fr_1fr] gap-5 xl:gap-6 items-stretch"
    >
      <span className="sr-only">Đang tải phòng học video</span>

      {/* LEFT COLUMN: VIDEO PLAYER STAGE */}
      <div aria-busy="true" className="flex flex-col">
        <div className="aspect-video w-full max-h-[21.25rem] sm:max-h-[25rem] lg:max-h-[26.875rem] rounded-2xl bg-canvas-subtle border border-theme flex items-center justify-center">
          <ShimmerCircle className="w-14 h-14 sm:w-16 sm:h-16 bg-brand/25" />
        </div>

        <div className="py-2.5 border-b border-theme flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5 sm:gap-1">
            <ShimmerCircle className="w-9 h-9" />
            <ShimmerCircle className="w-9 h-9" />
            <ShimmerCircle className="w-9 h-9 bg-brand/30 mx-0.5" />
            <ShimmerCircle className="w-9 h-9" />
            <ShimmerCircle className="w-9 h-9" />
          </div>
          <div className="flex items-center gap-2 sm:gap-2.5">
            <ShimmerText className="h-4 w-8 rounded" />
            <ShimmerText className="h-4 w-8 rounded" />
            <ShimmerText className="h-4 w-8 rounded" />
            <ShimmerText className="h-4 w-8 rounded" />
          </div>
        </div>

        <div className="pt-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <ShimmerText className="h-3.5 w-48 rounded-md" />
            <div className="flex items-center gap-1.5 shrink-0">
              <ShimmerBox className="h-9 sm:h-7 w-18 rounded-full" />
              <ShimmerBox className="h-9 sm:h-7 w-20 rounded-full" />
              <ShimmerCircle className="w-9 h-9 sm:w-8 sm:h-8" />
            </div>
          </div>
          <ShimmerText className="h-5 w-3/4 rounded-md" />
        </div>
      </div>

      {/* RIGHT COLUMN: HAIRLINE 3-TAB STUDY DOCK */}
      <aside className="lg:border-l border-theme lg:pl-6 pt-4 lg:pt-0 border-t lg:border-t-0 flex flex-col min-h-[26.25rem]">
        <div className="h-[2.625rem] border-b border-theme flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 sm:gap-3.5 h-full">
            <span className="h-full flex items-center gap-1.5 text-xs sm:text-sm font-bold border-b-2 -mb-px border-brand text-brand-text whitespace-nowrap">
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Phụ Đề</span>
            </span>
            <span className="h-full flex items-center gap-1.5 text-xs sm:text-sm font-medium border-b-2 -mb-px border-transparent text-sub whitespace-nowrap">
              <Brain className="w-4 h-4 text-purple-500 shrink-0" aria-hidden="true" />
              <span>Chép Chính Tả</span>
            </span>
            <span className="h-full flex items-center gap-1.5 text-xs sm:text-sm font-medium border-b-2 -mb-px border-transparent text-sub whitespace-nowrap">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
              <span>Bộ Thẻ AI</span>
            </span>
          </div>
          <div aria-busy="true" className="flex items-center gap-1.5 shrink-0">
            <ShimmerCircle className="w-8 h-8" />
            <ShimmerCircle className="w-8 h-8" />
          </div>
        </div>

        <div aria-busy="true" className="flex-1 flex flex-col">
          <div className="pt-3 pb-2 flex items-center justify-between gap-2">
            <ShimmerText className="h-3.5 w-32 rounded" />
            <ShimmerBox className="h-7 w-28 rounded-full" />
          </div>

          <div className="py-1 divide-y divide-[var(--xp-border)] flex-1 overflow-hidden">
            {[0, 1, 2, 3].map((n) => (
              <div
                key={n}
                className="skeleton-row py-3 space-y-2"
                style={{ "--d": `${n * 60}ms` } as CSSProperties}
              >
                <ShimmerBox className="h-3.5 w-14 rounded bg-brand/20" />
                <ShimmerText className="h-4 w-full rounded" />
                <ShimmerText className="h-3.5 w-4/5 rounded" />
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
