"use client";

import React from "react";
import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerCircle,
} from "@/shared/components/feedback/SkeletonLoaders";
import {
  ConversationTopBarSkeleton,
  ConversationStreamSkeleton,
  ConversationInputSkeleton,
  ConversationInspectorSkeleton,
} from "@/features/ai/conversation/components/skeletons";

/**
 * Skeleton 1:1 cho /ai (AI Hub).
 */
export function AiHubSkeleton() {
  return (
    <div className="min-h-screen bg-canvas pb-24 sm:pb-12 select-none">
      <AppTopHeaderSkeleton
        tabWidths={["w-28", "w-28", "w-28"]}
        hideOnSmallIndices={[2]}
      />

      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-6 pt-2">
        {/* Hero AI Stage */}
        <div
          style={{ background: "var(--gradient-hero)" }}
          className="p-5 sm:p-7 rounded-2xl border border-brand-lip shadow-md relative overflow-hidden"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
            <div className="space-y-2.5 max-w-2xl flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <ShimmerBox className="h-5 w-36 rounded-full bg-white/25" />
                <ShimmerBox className="h-3.5 w-44 rounded bg-white/20" />
              </div>
              <ShimmerBox className="h-8 w-80 max-w-full rounded-xl bg-white/30" />
              <ShimmerBox className="h-4 w-full rounded bg-white/20" />
              <ShimmerBox className="h-4 w-3/4 rounded bg-white/20" />
            </div>

            <div className="hidden lg:flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3.5 shrink-0">
              <ShimmerBox className="w-10 h-10 rounded-xl bg-white/25 shrink-0" />
              <div className="space-y-1.5">
                <ShimmerBox className="h-3.5 w-32 rounded bg-white/25" />
                <ShimmerBox className="h-3 w-28 rounded bg-white/20" />
              </div>
            </div>
          </div>
        </div>

        {/* 2 AI Modules DoubleBezel Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {[1, 2].map((card) => (
            <div
              key={card}
              className="rounded-2xl bg-surface-subtle/80 dark:bg-surface/60 border border-theme p-1.5 shadow-xs"
            >
              <div className="rounded-[13px] bg-surface border border-theme/80 p-5 sm:p-6 flex flex-col justify-between h-full space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <ShimmerBox className="w-12 h-12 rounded-xl" />
                    <ShimmerBox className="h-6 w-20 rounded-full" />
                  </div>
                  <ShimmerBox className="h-6 w-56 rounded-lg mb-2" />
                  <ShimmerBox className="h-3.5 w-44 rounded mb-3" />
                  <div className="space-y-1.5 mb-4">
                    <ShimmerBox className="h-3.5 w-full rounded" />
                    <ShimmerBox className="h-3.5 w-5/6 rounded" />
                  </div>
                  <div className="space-y-2 pt-3 border-t border-theme">
                    {[1, 2, 3].map((row) => (
                      <div key={row} className="flex items-center gap-2">
                        <ShimmerCircle className="w-4 h-4 shrink-0" />
                        <ShimmerBox className="h-3.5 w-52 max-w-full rounded" />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-3.5 border-t border-theme flex items-center justify-between">
                  <ShimmerBox className="h-4 w-32 rounded" />
                  <ShimmerBox className="w-4 h-4 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton 1:1 cho /ai/conversation (và /ai/tutor redirect).
 */
export function AiConversationSkeleton() {
  return (
    <div className="w-full h-[100dvh] max-h-[100dvh] overflow-hidden bg-canvas flex flex-col font-sans select-none">
      {/* 1. MOBILE APP TOP HEADER (< 1024px) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        mobileCustomSearchIcon={true}
      />

      {/* 2. BORDERLESS CHAT CANVAS + SLIM RIGHT UTILITY RAIL */}
      <div className="flex-1 w-full flex flex-col min-h-0 overflow-hidden pb-[3.125rem] md:pb-0">
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
          <section className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-canvas overflow-hidden">
            <ConversationTopBarSkeleton />
            <ConversationStreamSkeleton />
            <ConversationInputSkeleton />
          </section>

          <ConversationInspectorSkeleton />
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton 1:1 cho /ai/conversation/result (và /ai/tutor/result redirect).
 */
export function AiConversationResultSkeleton() {
  return (
    <div className="min-h-screen w-full bg-canvas flex flex-col pb-20 lg:pb-8 select-none">
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        mobileCustomSearchIcon={true}
      />

      <div className="flex-1 w-full max-w-[960px] mx-auto px-3 sm:px-6 py-4 sm:py-7 flex flex-col gap-3.5 sm:gap-4">
        <div className="flex items-center justify-between gap-2">
          <ShimmerBox className="h-5 w-48 rounded-md" />
          <div className="flex items-center gap-1.5 shrink-0">
            <ShimmerBox className="h-8.5 w-20 rounded-lg" />
            <ShimmerBox className="hidden lg:block h-8.5 w-24 rounded-lg" />
          </div>
        </div>

        {/* Hero Scorecard */}
        <div className="rounded-2xl bg-surface border border-theme shadow-xs overflow-hidden">
          <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2.5">
              <ShimmerBox className="h-4 w-64 rounded" />
              <div className="flex items-baseline gap-3">
                <ShimmerBox className="h-11 w-24 rounded-lg" />
                <ShimmerBox className="h-5 w-20 rounded" />
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <ShimmerCircle className="w-9 h-9 shrink-0" />
              <div className="space-y-1.5">
                <ShimmerBox className="h-4 w-28 rounded" />
                <ShimmerBox className="h-3.5 w-36 rounded" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-theme bg-canvas-subtle divide-y sm:divide-y-0 sm:divide-x divide-[var(--xp-border)]">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="px-4 py-3 space-y-1.5">
                <ShimmerBox className="h-3.5 w-20 rounded" />
                <ShimmerBox className="h-5 w-16 rounded" />
              </div>
            ))}
          </div>
        </div>

        {/* Editorial Coach Tip */}
        <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme shadow-xs space-y-2.5">
          <ShimmerBox className="h-3.5 w-44 rounded" />
          <div className="space-y-2">
            <ShimmerBox className="h-3.5 w-full rounded" />
            <ShimmerBox className="h-3.5 w-5/6 rounded" />
          </div>
        </div>

        {/* Grammar Corrections & Collapsible Transcript Bar */}
        <div className="rounded-2xl bg-surface border border-theme shadow-xs overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-theme flex items-center justify-between">
            <ShimmerBox className="h-4 w-52 rounded" />
            <ShimmerBox className="h-3.5 w-14 rounded" />
          </div>
          <div className="px-4 sm:px-5 py-4 space-y-2">
            <ShimmerBox className="h-4 w-full rounded" />
            <ShimmerBox className="h-4 w-3/4 rounded" />
          </div>
          <div className="px-4 sm:px-5 py-3 border-t border-theme bg-canvas-subtle">
            <ShimmerBox className="h-4 w-52 rounded" />
          </div>
        </div>

        {/* Bottom 3 Actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          <ShimmerBox className="h-9 sm:w-36 w-full rounded-lg" />
          <ShimmerBox className="h-9 sm:w-32 w-full rounded-lg" />
          <ShimmerBox className="h-9 sm:w-40 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
