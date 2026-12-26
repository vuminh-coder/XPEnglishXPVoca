"use client";

import React from "react";
import { ArrowLeft, Send } from "lucide-react";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import {
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed detail studio skeleton for `/study/grammar/[id]`.
 * Keeps breadcrumb, underline tabs (`Lý thuyết trọng tâm` | `Luyện tập trắc nghiệm`),
 * right AI dock border, and rounded-full input border mounted immediately.
 */
export function GrammarDetailSkeleton() {
  return (
    <div className="min-h-full bg-canvas flex flex-col select-none">
      {/* Mobile Header (< 1024px) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showBack={true}
        showGamificationStats={false}
        rightMobilePillWidth="w-16"
      />

      {/* Main Centered Editorial Studio */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-4 sm:pt-5 lg:pt-7 pb-16 space-y-6">
        {/* Editorial Hero Header */}
        <div className="border-b border-theme space-y-4">
          <div className="hidden lg:flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-sub">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kho ngữ pháp</span>
            </span>
            <span aria-busy="true" className="inline-flex">
              <ShimmerText className="h-4 w-40 rounded" />
            </span>
          </div>

          <div aria-busy="true" className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <ShimmerCircle className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 mt-1" />
              <div className="space-y-2 min-w-0">
                <ShimmerText className="h-3.5 w-44 rounded" />
                <ShimmerText className="h-7 sm:h-8 w-72 max-w-full rounded-md" />
                <ShimmerText className="h-4 w-96 max-w-full rounded" />
              </div>
            </div>
          </div>

          {/* 2 Always-Visible Underline Tabs */}
          <nav
            role="tablist"
            aria-label="Chế độ học chuyên đề"
            className="flex items-center gap-6 overflow-x-auto no-scrollbar pt-1"
          >
            <span
              role="tab"
              aria-selected="true"
              className="pb-2.5 text-xs sm:text-sm whitespace-nowrap inline-flex items-center border-b-2 -mb-px border-brand text-main font-bold"
            >
              Lý thuyết trọng tâm
            </span>
            <span
              role="tab"
              aria-selected="false"
              className="pb-2.5 text-xs sm:text-sm whitespace-nowrap inline-flex items-center gap-1.5 border-b-2 -mb-px border-transparent text-sub font-semibold"
            >
              <span>Luyện tập trắc nghiệm</span>
              <span className="text-[0.6875rem] tabular-nums text-muted-theme">5</span>
            </span>
          </nav>
        </div>

        {/* 8/12 Theory Content + 4/12 AI Tutor Dock */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div aria-busy="true" className="lg:col-span-8 space-y-7">
            <div className="border-l-2 border-theme-strong pl-4 py-1 space-y-2">
              <ShimmerText className="h-3 w-28 rounded" />
              <ShimmerText className="h-4 w-11/12 rounded" />
            </div>

            <div className="space-y-3">
              <ShimmerText className="h-5 w-36 rounded" />
              <div className="border-y border-theme divide-y divide-[var(--xp-border)]">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="py-3 flex gap-4">
                    <ShimmerText className="h-4 w-24 rounded shrink-0" />
                    <ShimmerText className="h-4 w-64 rounded" />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <ShimmerText className="h-5 w-44 rounded" />
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <ShimmerBox key={i} className="h-7 w-20 rounded-full" />
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 lg:border-l border-theme lg:pl-7 space-y-6 pt-5 lg:pt-0 border-t lg:border-t-0">
            <div aria-busy="true" className="space-y-4">
              <div className="flex items-center gap-2.5 pb-3 border-b border-theme">
                <ShimmerCircle className="w-8 h-8 shrink-0" />
                <div className="space-y-1.5 flex-1">
                  <ShimmerText className="h-4 w-32 rounded" />
                  <ShimmerText className="h-3 w-44 rounded opacity-75" />
                </div>
              </div>

              <div className="space-y-1.5">
                <ShimmerText className="h-3 w-28 rounded" />
                <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="py-2.5 flex items-center justify-between gap-2">
                      <ShimmerText className="h-3.5 w-4/5 rounded" />
                      <ShimmerBox className="w-3.5 h-3.5 rounded shrink-0" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-theme flex items-center gap-2">
                <div className="h-10 sm:h-9.5 flex-1 rounded-full bg-surface-input border border-theme px-4 flex items-center">
                  <ShimmerBox className="h-3.5 w-36 rounded" />
                </div>
                <span className="w-10 h-10 sm:w-9.5 sm:h-9.5 rounded-full bg-surface-input border border-theme text-muted-theme flex items-center justify-center shrink-0">
                  <Send className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
