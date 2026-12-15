"use client";
import React from "react";
import {
  AppTopHeaderSkeleton,
  ShimmerCircle,
} from "@/shared/components/feedback/SkeletonLoaders";
import { JAGGED_ACOUSTIC_SPEECH_SPIKES_95 } from "@/features/listening/components/StudioWaveformCard";
import { EditorialTileSkeleton } from "@/features/listening/components/EditorialMediaCatalog";

/**
 * High-End Shimmer Skeleton Box helper
 */
export function ShimmerBox({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  const hasCustomRounding = className.includes("rounded");
  return (
    <div
      style={style}
      className={`relative overflow-hidden bg-slate-200/80 dark:bg-slate-800/80 ${
        hasCustomRounding ? "" : "rounded-lg"
      } before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent ${className}`}
    />
  );
}

/**
 * Skeleton cho cụm 4 thẻ Bento thống kê nhanh của Shadowing
 */
export function ShadowingListingHeroStatsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 w-full">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="p-3.5 rounded-2xl bg-surface border border-theme shadow-2xs flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-surface-hover flex items-center justify-center shrink-0">
            <ShimmerBox className="w-5 h-5 rounded-md" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <ShimmerBox className="h-5 w-16 rounded-md" />
            <ShimmerBox className="h-3.5 w-24 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ShadowingHubListingHeaderSkeleton({
  activeMediaTab,
}: {
  activeMediaTab: "audio" | "video";
}) {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2.5">
        <div className="flex items-baseline gap-2.5">
          <ShimmerBox className="h-7 w-44 sm:w-52 rounded-lg" />
          <ShimmerBox className="hidden md:inline-block h-4 w-64 rounded opacity-70" />
        </div>
        <div className="inline-flex items-center gap-5 sm:gap-6 whitespace-nowrap">
          <div className="pb-2 pt-0.5 flex items-center gap-1.5 opacity-60">
            <ShimmerBox className="h-4 w-20 rounded" />
          </div>
          <div className="relative pb-2 pt-0.5 flex items-center gap-1.5">
            <ShimmerBox className="h-4 w-24 rounded bg-brand/25" />
            <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-brand" />
          </div>
        </div>
      </div>

      {/* StudyMediaHubTabs (Bài Audio Tiêu Chuẩn | Kho Video Tuyển Chọn) */}
      <div className="flex items-center justify-between gap-4 border-b border-theme">
        <div className="flex items-center gap-5 sm:gap-7">
          <div className="relative pb-3 pt-1 flex items-center gap-2">
            <ShimmerBox className="w-4 h-4 rounded" />
            <ShimmerBox
              className={`h-4 w-32 rounded ${
                activeMediaTab === "audio" ? "bg-brand/25" : "opacity-65"
              }`}
            />
            {activeMediaTab === "audio" && (
              <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand" />
            )}
          </div>
          <div className="relative pb-3 pt-1 flex items-center gap-2">
            <ShimmerBox className="w-4 h-4 rounded" />
            <ShimmerBox
              className={`h-4 w-36 rounded ${
                activeMediaTab === "video" ? "bg-brand/25" : "opacity-65"
              }`}
            />
            {activeMediaTab === "video" && (
              <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand" />
            )}
          </div>
        </div>
        <ShimmerBox className="hidden lg:block h-4 w-64 rounded mb-2" />
      </div>
    </>
  );
}

/**
 * Skeleton cho trang Shadowing Audio dạng LISTING (/study/shadowing/audio hoặc ?mode=shadowing)
 */
export function ShadowingListingSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none">
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
      />

      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 pb-24">
        <ShadowingHubListingHeaderSkeleton activeMediaTab="audio" />

        {/* Filter Row + Topic Chips (Matched with Video Catalog Style) */}
        <div className="space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <ShimmerBox className="h-9 flex-1 md:max-w-md rounded-xl" />
            <div className="flex items-center gap-2.5 flex-wrap shrink-0">
              <div className="flex h-9 items-center gap-1 bg-canvas-subtle p-1 rounded-xl border border-theme">
                {[1, 2, 3, 4].map((lvl) => (
                  <ShimmerBox key={lvl} className="h-7 w-12 rounded-lg" />
                ))}
              </div>
              <ShimmerBox className="h-9 w-36 rounded-xl" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap pb-0.5">
            <ShimmerBox className="h-8 w-24 rounded-xl bg-brand/25 shrink-0" />
            <ShimmerBox className="h-8 w-36 rounded-xl shrink-0" />
            <ShimmerBox className="h-8 w-32 rounded-xl shrink-0" />
            <ShimmerBox className="h-8 w-36 rounded-xl shrink-0" />
            <ShimmerBox className="h-8 w-32 rounded-xl shrink-0" />
            <ShimmerBox className="h-8 w-28 rounded-xl shrink-0" />
          </div>
        </div>

        {/* Curated Topic Rows */}
        {[1, 2, 3].map((sectionIdx) => (
          <div key={sectionIdx} className="space-y-3.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShimmerBox className="w-4.5 h-4.5 rounded shrink-0 bg-brand/20" />
                <ShimmerBox className="h-5 w-44 sm:w-56 rounded-md" />
                <ShimmerBox className="h-3.5 w-8 rounded" />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ShimmerCircle className="w-8 h-8" />
                <ShimmerCircle className="w-8 h-8" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
              {[1, 2, 3, 4, 5].map((i) => (
                <EditorialTileSkeleton
                  key={i}
                  className={i > 1 ? "hidden sm:flex" : ""}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Shared Shadowing Interaction Deck Skeleton (Word Track + Rounded-full Action Pills + Helper)
 */
function ShadowingDeckSkeleton() {
  return (
    <>
      {/* Words Track */}
      <div className="space-y-2 pt-0">
        <div className="flex items-center gap-1.5 px-0.5">
          <ShimmerBox className="w-3.5 h-3.5 rounded" />
          <ShimmerBox className="h-3.5 w-48 rounded" />
        </div>

        <div className="px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-canvas-subtle border border-theme overflow-hidden">
          <div className="flex flex-nowrap items-center overflow-hidden gap-1.5 sm:gap-2 py-1.5 px-1.5">
            {[52, 76, 88, 48, 36, 62, 68, 56, 72, 46].map((w, idx) => (
              <ShimmerBox
                key={idx}
                style={{ width: `${w}px` }}
                className="h-8.5 sm:h-9 rounded-lg border border-theme bg-surface shrink-0"
              />
            ))}
          </div>
        </div>
      </div>

      {/* ShadowingActionDeck: Pill Buttons (rounded-full) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2 flex-1 sm:flex-initial flex-wrap">
          <ShimmerBox className="h-9 w-28 sm:w-32 rounded-full bg-brand/30" />
          <ShimmerBox className="h-9 w-28 sm:w-32 rounded-full" />
        </div>
        <div className="flex items-center gap-1.5">
          <ShimmerBox className="h-9 w-24 rounded-full" />
          <ShimmerCircle className="w-9 h-9" />
        </div>
      </div>

      {/* Unboxed Helper Accordion */}
      <div className="pt-2.5 mt-1 border-t border-theme space-y-2.5">
        <div className="flex items-center justify-between gap-2 border-b border-theme pb-2">
          <div className="flex items-center gap-4">
            <ShimmerBox className="h-4 w-16 rounded" />
            <ShimmerBox className="h-4 w-20 rounded opacity-60" />
          </div>
          <ShimmerBox className="h-4 w-14 rounded opacity-60" />
        </div>
        <div className="pl-3.5 pr-3 py-2 border-l-2 border-brand/60 bg-brand-tint rounded-r-xl">
          <ShimmerBox className="h-4 w-4/5 rounded" />
        </div>
      </div>
    </>
  );
}

/**
 * Skeleton cho trang Shadowing Audio dạng STUDIO (?id=...&mode=shadowing)
 */
export function ShadowingStudioSkeleton() {
  return (
    <div className="w-full h-full max-h-full flex flex-col overflow-hidden select-none font-sans min-h-0 bg-canvas">
      {/* 1. StudioTopHeader */}
      <div className="w-full px-3.5 sm:px-5 lg:px-6 h-14 bg-navbar/95 border-b border-theme flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 h-full overflow-hidden">
          <ShimmerBox className="w-8 sm:w-[4.75rem] h-7 rounded-xl shrink-0" />
          <div className="pl-2 sm:pl-2.5 border-l border-theme shrink-0">
            <ShimmerBox className="h-4 w-7 rounded bg-brand/25" />
          </div>
          <ShimmerBox className="h-5 w-32 sm:w-56 rounded-md" />
          <ShimmerBox className="w-7 h-7 rounded-xl hidden sm:inline-flex shrink-0" />

          {/* Dictation | Shadowing Mode Switcher (Shadowing active) */}
          <div className="inline-flex items-center gap-2.5 sm:gap-4 border-l border-theme pl-2.5 sm:pl-3 ml-0.5 self-stretch shrink-0">
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-4 w-16 rounded opacity-60" />
            </div>
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-brand">
              <ShimmerBox className="h-4 w-18 rounded bg-brand/25" />
            </div>
          </div>

          <div className="hidden md:inline-flex items-center gap-1.5 lg:gap-2 border-l border-theme pl-3.5 self-stretch shrink-0">
            <div className="h-full inline-flex items-center px-2 border-b-2 -mb-px border-brand">
              <ShimmerBox className="h-4 w-5 rounded bg-brand/25" />
            </div>
            <div className="h-full inline-flex items-center px-2 border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-4 w-5 rounded opacity-60" />
            </div>
            <div className="h-full inline-flex items-center px-2 border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-4 w-5 rounded opacity-60" />
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-1 border-l border-theme pl-2 shrink-0">
          <ShimmerBox className="w-8 h-8 rounded-xl" />
          <ShimmerBox className="w-8 h-8 rounded-xl" />
        </div>
      </div>

      {/* 2. Mobile Tab Switcher (< lg) */}
      <div className="flex lg:hidden items-center border-b border-theme bg-navbar/95 px-4 gap-6 shrink-0 sticky top-0 z-20 backdrop-blur-md">
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-brand flex justify-center">
          <ShimmerBox className="h-4 w-24 rounded-md bg-brand/25" />
        </div>
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-transparent flex justify-center">
          <ShimmerBox className="h-4 w-28 rounded-md opacity-60" />
        </div>
      </div>

      {/* 3. 2-Column Studio Workspace */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-hidden">
        <div className="lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto hide-scrollbar pb-28 lg:pb-5 bg-canvas">
          {/* Audio Waveform Stage (h-16 sm:h-18 lg:h-20) */}
          <div className="pt-1.5 pb-3 border-b border-theme space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 py-0.5">
                <ShimmerCircle className="w-2 h-2 bg-emerald-500/40" />
                <ShimmerBox className="w-4 h-4 rounded" />
                <div className="hidden sm:flex items-center gap-1.5 pl-1.5 border-l border-theme">
                  <ShimmerBox className="w-14 sm:w-16 h-1.5 rounded-lg" />
                  <ShimmerBox className="w-7 h-3 rounded" />
                </div>
              </div>
              <div className="flex items-center gap-1">
                <ShimmerBox className="h-4 w-10 rounded" />
                <span className="text-muted-theme text-xs font-bold">/</span>
                <ShimmerBox className="h-4 w-10 rounded opacity-60" />
              </div>
            </div>

            <div className="w-full flex justify-center items-center py-0.5">
              <div className="relative w-full max-w-lg sm:max-w-xl lg:max-w-2xl h-16 sm:h-18 lg:h-20 flex items-center justify-center px-1 bg-transparent overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 dark:via-white/10 to-transparent -translate-x-full animate-shimmer pointer-events-none z-20" />
                <div className="relative z-10 w-full flex items-center justify-center gap-[1.2px] sm:gap-[1.6px] lg:gap-[1.8px] h-full">
                  {JAGGED_ACOUSTIC_SPEECH_SPIKES_95.map((amp, i) => (
                    <div
                      key={i}
                      style={{ height: `${Math.max(8, amp)}%`, transformOrigin: "center center" }}
                      className="w-[2px] sm:w-[2.4px] lg:w-[2.8px] rounded-full shrink-0 bg-[var(--color-border-strong)]"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="w-full flex flex-col items-center gap-1.5 sm:gap-2 pt-0.5">
              <div className="flex items-center justify-center gap-2 sm:gap-3 lg:gap-3.5">
                <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl" />
                <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl" />
                <ShimmerCircle className="w-11 h-11 sm:w-12 sm:h-12 bg-brand/30" />
                <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl" />
                <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl" />
              </div>
              <div className="flex justify-center pt-0.5">
                <div className="inline-flex items-center justify-center border-b border-theme gap-3.5 sm:gap-5 pb-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <ShimmerBox key={s} className="h-3.5 w-7 rounded" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Meta Row */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-4 w-14 rounded bg-brand/20" />
              <span className="text-muted-theme">·</span>
              <ShimmerBox className="h-4 w-18 rounded" />
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <ShimmerBox className="h-3.5 w-28 rounded" />
              <span className="text-muted-theme">·</span>
              <ShimmerBox className="h-3.5 w-24 rounded" />
            </div>
          </div>

          {/* Sentence Utility Toolbar (1 Switch Only) */}
          <div className="w-full py-2 border-y border-theme flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <ShimmerBox className="h-7 w-20 rounded-xl" />
              <ShimmerBox className="h-7 w-20 rounded-xl" />
              <ShimmerBox className="h-7 w-28 rounded-xl" />
            </div>
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <ShimmerBox className="h-7 w-14 rounded-lg" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 rounded-full bg-brand-tint border border-brand-subtle relative">
                  <div className="w-3 h-3 rounded-full bg-surface absolute top-0.5 right-0.5" />
                </div>
                <ShimmerBox className="h-3.5 w-18 rounded hidden sm:inline-block" />
              </div>
            </div>
          </div>

          <ShadowingDeckSkeleton />
        </div>

        {/* Right Transcript Sidebar */}
        <ShadowingTranscriptSidebarSkeleton />
      </div>
    </div>
  );
}

function ShadowingTranscriptSidebarSkeleton() {
  return (
    <div className="hidden lg:flex lg:col-span-4 shrink-0 border-l border-theme bg-canvas-subtle h-full flex-col overflow-hidden">
      <div className="flex items-center border-b border-theme px-5 pt-2.5 gap-6 sm:gap-7 shrink-0">
        <div className="pb-2.5 border-b-2 border-brand -mb-px flex items-center gap-2">
          <ShimmerBox className="w-4 h-4 rounded" />
          <ShimmerBox className="h-4 w-16 rounded" />
        </div>
        <div className="pb-2.5 border-b-2 border-transparent -mb-px flex items-center gap-2 opacity-60">
          <ShimmerBox className="w-4 h-4 rounded" />
          <ShimmerBox className="h-4 w-24 rounded" />
        </div>
      </div>

      <div className="px-5 pt-3.5 pb-3 border-b border-theme space-y-2 shrink-0">
        <div className="flex items-start justify-between">
          <div>
            <ShimmerBox className="h-6 w-12 rounded-md mb-1" />
            <ShimmerBox className="h-3 w-10 rounded opacity-60" />
          </div>
          <div className="flex items-center gap-3.5 pt-0.5">
            <ShimmerBox className="h-3.5 w-24 rounded" />
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-3.5 w-10 rounded" />
              <div className="w-8.5 h-4.5 rounded-full p-0.5 bg-surface-hover flex items-center">
                <div className="w-3.5 h-3.5 rounded-full bg-surface" />
              </div>
            </div>
          </div>
        </div>
        <div className="h-1.5 w-full bg-surface-hover rounded-full overflow-hidden">
          <ShimmerBox className="h-full w-1/4 rounded-full bg-brand/35" />
        </div>
      </div>

      <div className="flex-1 divide-y divide-[var(--xp-border)] overflow-y-auto hide-scrollbar">
        {[1, 2, 3, 4].map((idx) => (
          <div
            key={idx}
            className={`px-5 py-3.5 border-l-[3px] space-y-2 select-none ${
              idx === 1 ? "bg-brand-tint border-l-[var(--xp-brand)]" : "border-l-transparent"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShimmerCircle className="w-5.5 h-5.5" />
                <ShimmerBox className="h-4 w-8 rounded" />
              </div>
              <ShimmerBox className="w-7 h-7 rounded-xl" />
            </div>
            <div className="space-y-1.5 pt-0.5">
              <ShimmerBox className="h-3.5 w-full rounded" />
              <ShimmerBox className="h-3 w-4/5 rounded opacity-60" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton cho Tab 2 (Gợi ý bài học) trên Sidebar
 */
export function RecommendationCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="divide-y divide-[var(--xp-border)]">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="px-4 py-3.5 flex gap-3.5 items-center select-none min-h-[5.75rem]"
        >
          <div className="w-[6rem] sm:w-[6.5rem] h-[4.375rem] sm:h-[4.625rem] shrink-0 rounded-xl overflow-hidden bg-canvas-subtle border border-theme">
            <ShimmerBox className="w-full h-full rounded-xl" />
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <ShimmerBox className="h-3.5 w-20 rounded" />
              <ShimmerBox className="h-3.5 w-10 rounded" />
            </div>
            <div className="space-y-1">
              <ShimmerBox className="h-3.5 w-full rounded" />
              <ShimmerBox className="h-3.5 w-4/5 rounded" />
            </div>
            <div className="flex items-center justify-between pt-0.5">
              <ShimmerBox className="h-3.5 w-24 rounded" />
              <ShimmerBox className="h-6 w-14 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton cho danh sách câu phụ đề
 */
export function TranscriptSentencesSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="divide-y divide-[var(--xp-border)]">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={`px-5 py-3.5 border-l-[3px] space-y-2 select-none ${
            i === 0 ? "bg-brand-tint border-l-[var(--xp-brand)]" : "border-l-transparent"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShimmerCircle className="w-5.5 h-5.5" />
              <ShimmerBox className="h-4 w-8 rounded" />
              {i === 0 && <ShimmerBox className="h-4 w-16 rounded opacity-70" />}
            </div>
            <ShimmerBox className="w-6 h-6 rounded-xl" />
          </div>
          <div className="space-y-1.5 pt-0.5">
            <ShimmerBox className="h-3.5 w-full rounded" />
            <ShimmerBox className="h-3.5 w-3/4 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton cho trang Shadowing Video dạng LISTING (/study/shadowing/video hoặc ?mode=shadowing)
 */
export function ShadowingVideoListingSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none">
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
      />

      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 pb-24">
        <ShadowingHubListingHeaderSkeleton activeMediaTab="video" />

        <div className="space-y-3">
          <div className="flex flex-col md:flex-row md:items-center gap-2.5">
            <ShimmerBox className="h-9 flex-1 md:max-w-md rounded-xl" />
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex h-9 items-center gap-1 bg-canvas-subtle p-1 rounded-xl border border-theme">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <ShimmerBox key={lvl} className="h-7 w-9 rounded-lg" />
                ))}
              </div>
              <ShimmerBox className="h-9 w-36 rounded-xl" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap pb-0.5">
            <ShimmerBox className="h-8 w-24 rounded-xl bg-brand/25 shrink-0" />
            <ShimmerBox className="h-8 w-36 rounded-xl shrink-0" />
            <ShimmerBox className="h-8 w-36 rounded-xl shrink-0" />
            <ShimmerBox className="h-8 w-32 rounded-xl shrink-0" />
            <ShimmerBox className="h-8 w-32 rounded-xl shrink-0" />
          </div>
        </div>

        {/* 2 Category Sections with Headers */}
        {[1, 2].map((sectionIdx) => (
          <div key={sectionIdx} className="space-y-3.5 pt-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShimmerBox className="w-4.5 h-4.5 rounded shrink-0 bg-brand/20" />
                <ShimmerBox className="h-5 w-44 sm:w-56 rounded-md" />
                <ShimmerBox className="h-3.5 w-8 rounded" />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <ShimmerCircle className="w-8 h-8" />
                <ShimmerCircle className="w-8 h-8" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
              {[1, 2, 3, 4, 5].map((i) => (
                <EditorialTileSkeleton
                  key={i}
                  includeActionsRow={true}
                  className={i > 1 ? "hidden sm:flex" : ""}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton cho phòng luyện Shadowing Video dạng STUDIO
 */
export function ShadowingVideoStudioSkeleton() {
  return (
    <div className="w-full h-full max-h-full flex flex-col overflow-hidden select-none font-sans min-h-0 bg-canvas">
      {/* 1. StudioTopHeader */}
      <div className="w-full px-3.5 sm:px-5 lg:px-6 h-14 bg-navbar border-b border-theme flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 h-full overflow-hidden">
          <ShimmerBox className="w-8 sm:w-[4.75rem] h-7 rounded-xl shrink-0" />
          <div className="pl-2 sm:pl-2.5 border-l border-theme shrink-0">
            <ShimmerBox className="h-4 w-7 rounded bg-brand/25" />
          </div>
          <ShimmerBox className="h-5 w-32 sm:w-56 rounded-md" />
          <ShimmerBox className="w-7 h-7 rounded-xl hidden sm:inline-flex shrink-0" />

          {/* Dictation | Shadowing Mode Switcher (Shadowing active) */}
          <div className="inline-flex items-center gap-2.5 sm:gap-4 border-l border-theme pl-2.5 sm:pl-3 ml-0.5 self-stretch shrink-0">
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-4 w-16 rounded opacity-60" />
            </div>
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-brand">
              <ShimmerBox className="h-4 w-18 rounded bg-brand/25" />
            </div>
          </div>
        </div>

        {/* Right Zone: Đọc hiểu AI + Audio | Video Underline Tabs */}
        <div className="flex items-center gap-2 shrink-0 h-full">
          <div className="hidden sm:flex items-center gap-1.5 px-2">
            <ShimmerBox className="w-3.5 h-3.5 rounded-full bg-purple-500/25" />
            <ShimmerBox className="h-4 w-20 rounded" />
          </div>
          <div className="inline-flex items-center gap-3.5 border-l border-theme pl-3 self-stretch">
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-3.5 w-11 rounded opacity-60" />
            </div>
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-brand">
              <ShimmerBox className="h-3.5 w-11 rounded bg-brand/25" />
            </div>
          </div>
          <div className="hidden md:flex items-center gap-1 border-l border-theme pl-2">
            <ShimmerBox className="w-8 h-8 rounded-xl" />
            <ShimmerBox className="w-8 h-8 rounded-xl" />
          </div>
        </div>
      </div>

      {/* 2. Mobile Tab Switcher (< lg) */}
      <div className="flex lg:hidden items-center border-b border-theme bg-navbar/95 px-4 gap-6 shrink-0 sticky top-0 z-20 backdrop-blur-md">
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-brand flex justify-center">
          <ShimmerBox className="h-4 w-24 rounded-md bg-brand/25" />
        </div>
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-transparent flex justify-center">
          <ShimmerBox className="h-4 w-28 rounded-md opacity-60" />
        </div>
      </div>

      {/* 3. 2-Column Studio Workspace */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-hidden">
        <div className="lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto hide-scrollbar pb-28 lg:pb-5 bg-canvas">
          {/* Cinema Video Viewport */}
          <div className="relative w-full pb-3 border-b border-theme select-none flex flex-col justify-between gap-2.5">
            <div className="relative w-full rounded-2xl bg-slate-950 p-1.5 sm:p-2 border border-theme flex items-center justify-center overflow-hidden">
              <div
                style={{ width: "min(100%, calc(clamp(215px, 34vh, 340px) * 16 / 9))" }}
                className="relative aspect-video mx-auto rounded-xl overflow-hidden bg-black flex items-center justify-center shrink-0"
              >
                <ShimmerCircle className="w-14 h-14 sm:w-16 sm:h-16 bg-brand/60 ring-2 ring-white/20" />
              </div>
            </div>

            <div className="w-full shrink-0 pt-0.5 space-y-2 select-none">
              <div className="flex items-center gap-2.5">
                <ShimmerBox className="h-3 w-8 rounded" />
                <div className="relative flex-1 h-1.5 bg-canvas-subtle rounded-full overflow-hidden">
                  <ShimmerBox className="h-full w-1/3 rounded-full bg-brand/25" />
                </div>
                <ShimmerBox className="h-3 w-8 rounded" />
              </div>

              <div className="grid grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-2">
                <ShimmerBox className="h-4 w-10 rounded bg-brand/20" />
                <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl shrink-0" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl shrink-0" />
                  <ShimmerCircle className="w-10 h-10 sm:w-11 sm:h-11 bg-brand/30 shrink-0" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl shrink-0" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl shrink-0" />
                </div>
                <div className="flex items-center gap-1 sm:gap-1.5 justify-end">
                  <ShimmerBox className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl" />
                  <ShimmerBox className="h-8 sm:h-9 w-14 rounded-xl" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl hidden sm:block" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-4 w-14 rounded bg-brand/20" />
              <span className="text-muted-theme/40">·</span>
              <ShimmerBox className="h-4 w-18 rounded" />
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <ShimmerBox className="h-3.5 w-28 rounded" />
              <span className="text-muted-theme/40">·</span>
              <ShimmerBox className="h-3.5 w-24 rounded" />
            </div>
          </div>

          {/* 1 Switch Only */}
          <div className="w-full py-2 border-y border-theme flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <ShimmerBox className="h-7 w-20 rounded-xl" />
              <ShimmerBox className="h-7 w-20 rounded-xl" />
              <ShimmerBox className="h-7 w-28 rounded-xl" />
            </div>
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <ShimmerBox className="h-7 w-14 rounded-lg" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 rounded-full bg-brand/40 relative">
                  <div className="w-3 h-3 rounded-full bg-surface absolute top-0.5 right-0.5" />
                </div>
                <ShimmerBox className="h-3.5 w-18 rounded hidden sm:inline-block" />
              </div>
            </div>
          </div>

          <ShadowingDeckSkeleton />
        </div>

        <ShadowingTranscriptSidebarSkeleton />
      </div>
    </div>
  );
}

// Canonical Aliases
export const ShadowingAudioListingSkeleton = ShadowingListingSkeleton;
export const ShadowingAudioStudioSkeleton = ShadowingStudioSkeleton;

/**
 * Skeleton cho khối câu luyện nói Shadowing (Words track + Helper) khi chuyển bài bên trong Studio
 */
export function ShadowingSentenceLoadingSkeleton() {
  return (
    <div className="space-y-2 pt-0 select-none">
      <div className="flex items-center gap-1.5 px-0.5">
        <ShimmerBox className="w-3.5 h-3.5 rounded" />
        <ShimmerBox className="h-3.5 w-48 rounded" />
      </div>

      <div className="px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-canvas-subtle border border-theme overflow-hidden">
        <div className="flex flex-nowrap items-center overflow-hidden gap-1.5 sm:gap-2 py-1.5 px-1.5">
          {[52, 76, 88, 48, 36, 62, 68, 56, 72, 46].map((w, idx) => (
            <ShimmerBox
              key={idx}
              style={{ width: `${w}px` }}
              className="h-8.5 sm:h-9 rounded-lg border border-theme shrink-0"
            />
          ))}
        </div>
      </div>

      <div className="pt-2.5 mt-1 border-t border-theme space-y-2.5">
        <div className="flex items-center justify-between gap-2 border-b border-theme pb-2">
          <div className="flex items-center gap-4">
            <ShimmerBox className="h-4 w-16 rounded" />
            <ShimmerBox className="h-4 w-20 rounded opacity-60" />
          </div>
          <ShimmerBox className="h-4 w-14 rounded opacity-60" />
        </div>
        <div className="pl-3.5 pr-3 py-2 border-l-2 border-brand/60 bg-brand-tint rounded-r-xl">
          <ShimmerBox className="h-4 w-4/5 rounded" />
        </div>
      </div>
    </div>
  );
}
