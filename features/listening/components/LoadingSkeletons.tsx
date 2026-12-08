"use client";
import React from "react";
import {
  AppTopHeaderSkeleton,
  ShimmerCircle,
} from "@/shared/components/feedback/SkeletonLoaders";
import { JAGGED_ACOUSTIC_SPEECH_SPIKES_95 } from "./StudioWaveformCard";
import { EditorialTileSkeleton } from "./EditorialMediaCatalog";

/**
 * High-End Shimmer Skeleton Box helper (re-used across Listening components).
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
      className={`relative overflow-hidden bg-surface-hover ${
        hasCustomRounding ? "" : "rounded-lg"
      } before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-surface/40 before:to-transparent ${className}`}
    />
  );
}

/**
 * Shared Listing Editorial Header + Mode Tabs (`Dictation | Shadowing`) + Audio/Video `StudyMediaHubTabs`
 */
function MediaHubListingHeaderSkeleton({
  activeMediaTab,
  practiceMode = "dictation",
}: {
  activeMediaTab: "audio" | "video";
  practiceMode?: "dictation" | "shadowing";
}) {
  return (
    <>
      {/* Unified Unboxed Editorial Header + Dictation / Shadowing Mode Tabs */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2.5">
        <div className="flex items-baseline gap-2.5">
          <ShimmerBox className="h-7 w-44 sm:w-52 rounded-lg" />
          <ShimmerBox className="hidden md:inline-block h-4 w-64 rounded opacity-70" />
        </div>
        <div className="inline-flex items-center gap-5 sm:gap-6 whitespace-nowrap">
          <div className="relative pb-2 pt-0.5 flex items-center gap-1.5">
            <ShimmerBox
              className={`h-4 w-20 rounded ${
                practiceMode === "dictation" ? "bg-brand/25" : "opacity-60"
              }`}
            />
            {practiceMode === "dictation" && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-brand" />
            )}
          </div>
          <div className="relative pb-2 pt-0.5 flex items-center gap-1.5">
            <ShimmerBox
              className={`h-4 w-24 rounded ${
                practiceMode === "shadowing" ? "bg-brand/25" : "opacity-60"
              }`}
            />
            {practiceMode === "shadowing" && (
              <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-brand" />
            )}
          </div>
        </div>
      </div>

      {/* StudyMediaHubTabs (Audio Tiêu Chuẩn | Kho Video Tuyển Chọn) */}
      <div className="flex items-center justify-between gap-4 border-b border-theme">
        <div className="flex items-center gap-3.5 sm:gap-7 overflow-x-auto no-scrollbar min-w-0">
          <div className="relative pb-3 pt-1 flex items-center gap-2 shrink-0">
            <ShimmerBox className="w-4 h-4 rounded" />
            <ShimmerBox
              className={`h-4 w-24 sm:w-32 rounded ${
                activeMediaTab === "audio" ? "bg-brand/25" : "opacity-65"
              }`}
            />
            {activeMediaTab === "audio" && (
              <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand" />
            )}
          </div>
          <div className="relative pb-3 pt-1 flex items-center gap-2 shrink-0">
            <ShimmerBox className="w-4 h-4 rounded" />
            <ShimmerBox
              className={`h-4 w-28 sm:w-36 rounded ${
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
 * Skeleton cho trang Listening Audio dạng LISTING (/study/listening-speaking/audio, /study/dictation/audio)
 */
export function ListeningListingSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none">
      {/* 1. MOBILE APP TOP HEADER (lg:hidden) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
      />

      {/* 2. MAIN CONTENT CANVAS */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 pb-24">
        <MediaHubListingHeaderSkeleton activeMediaTab="audio" practiceMode="dictation" />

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
 * Skeleton cho trang Listening Video dạng LISTING (/study/listening-speaking/video, /study/dictation/video)
 */
export function VideoListingSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none">
      {/* 1. MOBILE APP TOP HEADER (lg:hidden) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
      />

      {/* 2. MAIN CONTENT CANVAS */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 pb-24">
        <MediaHubListingHeaderSkeleton activeMediaTab="video" practiceMode="dictation" />

        {/* Filter Row + Category Chips */}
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

        {/* 2 Category Sections with Section Header + Carousel Arrows + 5-Col Tiles */}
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
 * Shared Studio Top Header Skeleton (56px)
 */
function StudioTopBarSkeleton({
  activeMode = "dictation",
  isVideo = false,
}: {
  activeMode?: "dictation" | "shadowing";
  isVideo?: boolean;
}) {
  return (
    <div className="w-full px-3.5 sm:px-5 lg:px-6 h-14 bg-navbar border-b border-theme flex items-center justify-between gap-2 sm:gap-4 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 h-full overflow-hidden">
        <ShimmerBox className="w-8 sm:w-[4.75rem] h-7 rounded-xl shrink-0" />
        <div className="pl-2 sm:pl-2.5 border-l border-theme shrink-0">
          <ShimmerBox className="h-4 w-7 rounded bg-brand/25" />
        </div>
        <ShimmerBox className="h-5 w-32 sm:w-56 rounded-md" />
        <ShimmerBox className="w-7 h-7 rounded-xl hidden sm:inline-flex shrink-0" />

        {/* Dictation | Shadowing Mode Switcher (Accessible on Mobile & Desktop matching StudioTopHeader) */}
        <div className="inline-flex items-center gap-2.5 sm:gap-4 border-l border-theme pl-2.5 sm:pl-3 ml-0.5 self-stretch shrink-0">
          <div
            className={`h-full inline-flex items-center border-b-2 -mb-px ${
              activeMode === "dictation" ? "border-brand" : "border-transparent"
            }`}
          >
            <ShimmerBox
              className={`h-4 w-16 rounded ${
                activeMode === "dictation" ? "bg-brand/25" : "opacity-60"
              }`}
            />
          </div>
          <div
            className={`h-full inline-flex items-center border-b-2 -mb-px ${
              activeMode === "shadowing" ? "border-brand" : "border-transparent"
            }`}
          >
            <ShimmerBox
              className={`h-4 w-18 rounded ${
                activeMode === "shadowing" ? "bg-brand/25" : "opacity-60"
              }`}
            />
          </div>
        </div>

        {/* Accent Switcher Tabs (Audio mode or audio toggle) */}
        {!isVideo && (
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
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0 h-full">
        {isVideo && (
          <>
            <div className="hidden sm:flex items-center gap-1.5 px-2">
              <ShimmerBox className="w-3.5 h-3.5 rounded-full bg-brand-tint" />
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
          </>
        )}
        <div className="hidden md:flex items-center gap-1.5 border-l border-theme pl-2.5">
          <ShimmerBox className="w-8 h-8 rounded-xl" />
          <ShimmerBox className="w-8 h-8 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Shared Sentence Utility Toolbar Skeleton (1 Switch Only: Tự động tiếp + 3rd left chip + -A/+A)
 */
function StudioUtilityToolbarSkeleton() {
  return (
    <div className="w-full py-2 border-y border-theme flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
      <div className="flex items-center gap-1.5">
        <ShimmerBox className="h-7 w-20 rounded-xl" />
        <ShimmerBox className="h-7 w-20 rounded-xl" />
        <ShimmerBox className="h-7 w-28 rounded-xl" />
      </div>
      <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
        <ShimmerBox className="h-7 w-14 rounded-lg" />
        <div className="flex items-center gap-2">
          <div className="w-8 h-4 rounded-full bg-surface-hover relative p-0.5">
            <div className="w-3 h-3 rounded-full bg-surface" />
          </div>
          <ShimmerBox className="h-3.5 w-18 rounded hidden sm:inline-block" />
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton cho trang Listening Audio dạng STUDIO (?id=...)
 */
export function ListeningStudioSkeleton() {
  return (
    <div className="w-full h-screen max-h-screen flex flex-col overflow-hidden select-none font-sans bg-canvas">
      <StudioTopBarSkeleton activeMode="dictation" isVideo={false} />

      {/* Mobile Tab Switcher (< lg) */}
      <div className="flex lg:hidden items-center border-b border-theme bg-navbar/95 px-4 gap-6 shrink-0 sticky top-0 z-20 backdrop-blur-md">
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-brand flex justify-center">
          <ShimmerBox className="h-4 w-24 rounded-md bg-brand/25" />
        </div>
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-transparent flex justify-center">
          <ShimmerBox className="h-4 w-28 rounded-md opacity-60" />
        </div>
      </div>

      {/* 2-Column Studio Split */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-y-auto lg:overflow-hidden">
        <div className="lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto hide-scrollbar bg-canvas">
          {/* Audio Waveform Stage (h-16 sm:h-18 lg:h-20) */}
          <div className="pt-1.5 pb-3 border-b border-theme space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 py-0.5">
                <ShimmerCircle className="w-2 h-2" />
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
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-surface/30 to-transparent -translate-x-full animate-shimmer pointer-events-none z-20" />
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
              <span className="text-muted-theme/40">·</span>
              <ShimmerBox className="h-4 w-16 rounded" />
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <ShimmerBox className="h-3.5 w-28 rounded" />
              <span className="text-muted-theme/40">·</span>
              <ShimmerBox className="h-3.5 w-20 rounded" />
            </div>
          </div>

          <StudioUtilityToolbarSkeleton />

          {/* Dictation Workspace */}
          <DictationWorkspaceLoadingSkeleton />
        </div>

        {/* Right Transcript Sidebar (4/12) */}
        <TranscriptSidebarSkeleton />
      </div>
    </div>
  );
}

/**
 * Shared Right Transcript Sidebar Skeleton (used by ListeningStudioSkeleton & VideoStudioSkeleton)
 */
function TranscriptSidebarSkeleton() {
  return (
    <div className="hidden lg:flex flex-col lg:col-span-4 shrink-0 border-l border-theme bg-canvas-subtle min-h-0">
      <div className="flex items-center border-b border-theme px-5 pt-2.5 gap-6 sm:gap-7 shrink-0">
        <div className="pb-2.5 relative border-b-2 border-brand -mb-px">
          <ShimmerBox className="h-4 w-20 rounded-md opacity-75" />
        </div>
        <div className="pb-2.5">
          <ShimmerBox className="h-4 w-24 rounded-md opacity-60" />
        </div>
      </div>

      <div className="space-y-2 px-5 pt-3.5 pb-3 border-b border-theme shrink-0">
        <div className="flex items-start justify-between">
          <div>
            <ShimmerBox className="h-6 w-14 rounded-md mb-1" />
            <ShimmerBox className="h-3 w-10 rounded opacity-60" />
          </div>
          <div className="flex items-center gap-4 pt-0.5">
            <ShimmerBox className="h-3.5 w-24 rounded" />
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-3.5 w-8 rounded" />
              <div className="w-8.5 h-4.5 rounded-full p-0.5 bg-canvas-subtle border border-theme flex items-center">
                <div className="w-3.5 h-3.5 rounded-full bg-surface" />
              </div>
            </div>
          </div>
        </div>
        <div className="h-1.5 w-full rounded-full bg-surface-hover overflow-hidden mt-2">
          <ShimmerBox className="h-full w-1/4 rounded-full bg-brand/35" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar divide-y divide-[var(--xp-border)]">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className={`px-5 py-3.5 border-l-[3px] space-y-2 select-none ${
              i === 1 ? "bg-brand-tint border-l-[var(--xp-brand)]" : "border-l-transparent"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShimmerCircle className="w-5.5 h-5.5" />
                <ShimmerBox className="h-4 w-10 rounded" />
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
 * Skeleton cho danh sách câu phụ đề khi chuyển bài bên trong Studio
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
 * Skeleton cho trang Video Dictation dạng STUDIO (?id=vid_...)
 */
export function VideoStudioSkeleton() {
  return (
    <div className="w-full h-screen max-h-screen flex flex-col overflow-hidden select-none font-sans bg-canvas">
      <StudioTopBarSkeleton activeMode="dictation" isVideo={true} />

      {/* Mobile Tab Switcher (< lg) */}
      <div className="flex lg:hidden items-center border-b border-theme bg-navbar/95 px-4 gap-6 shrink-0 sticky top-0 z-20 backdrop-blur-md">
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-brand flex justify-center">
          <ShimmerBox className="h-4 w-24 rounded-md bg-brand/25" />
        </div>
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-transparent flex justify-center">
          <ShimmerBox className="h-4 w-28 rounded-md opacity-60" />
        </div>
      </div>

      {/* 2-Column Studio Split */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-y-auto lg:overflow-hidden">
        <div className="lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto hide-scrollbar bg-canvas">
          {/* 16:9 Cinema Viewport */}
          <div className="relative w-full pb-3 border-b border-theme select-none flex flex-col justify-between gap-2.5">
            <div className="relative w-full rounded-2xl bg-[var(--neutral-950)] p-1.5 sm:p-2 border border-theme flex items-center justify-center overflow-hidden">
              <div
                style={{ width: "min(100%, calc(clamp(215px, 34vh, 340px) * 16 / 9))" }}
                className="relative aspect-video mx-auto rounded-xl overflow-hidden bg-[var(--neutral-950)] flex items-center justify-center shrink-0"
              >
                <ShimmerCircle className="w-14 h-14 sm:w-16 sm:h-16 bg-brand/60 ring-2 ring-[var(--color-primary-contrast)]/20" />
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
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl" />
                  <ShimmerCircle className="w-10 h-10 sm:w-11 sm:h-11 bg-brand/30" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl" />
                </div>
                <div className="flex items-center gap-1 sm:gap-1.5 justify-end">
                  <ShimmerBox className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl" />
                  <ShimmerBox className="h-8 sm:h-9 w-14 rounded-xl" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl hidden sm:block" />
                </div>
              </div>
            </div>
          </div>

          {/* Meta Row */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-4 w-14 rounded bg-brand/20" />
              <span className="text-muted-theme">·</span>
              <ShimmerBox className="h-4 w-16 rounded" />
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <ShimmerBox className="h-3.5 w-28 rounded" />
              <span className="text-muted-theme/40">·</span>
              <ShimmerBox className="h-3.5 w-20 rounded" />
            </div>
          </div>

          <StudioUtilityToolbarSkeleton />

          {/* Dictation Workspace */}
          <DictationWorkspaceLoadingSkeleton />
        </div>

        <TranscriptSidebarSkeleton />
      </div>
    </div>
  );
}

// Canonical Aliases
export const AudioListingSkeleton = ListeningListingSkeleton;
export const AudioStudioSkeleton = ListeningStudioSkeleton;

/**
 * Skeleton cho vùng Dictation Workspace (Word Tokens + Input Box)
 */
export function DictationWorkspaceLoadingSkeleton() {
  return (
    <div className="space-y-2 font-sans select-none">
      <div className="space-y-1.5 pt-0">
        <div className="flex items-center justify-between px-1">
          <ShimmerBox className="h-3.5 w-28 rounded" />
          <ShimmerBox className="h-3.5 w-20 rounded" />
        </div>
        <div className="px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-canvas-subtle border border-theme overflow-hidden">
          <div className="flex flex-nowrap items-center overflow-hidden gap-1.5 sm:gap-2 py-1.5 px-1.5">
            {[65, 45, 80, 50, 70, 40, 95, 60, 55, 75, 45].map((w, idx) => (
              <ShimmerBox
                key={idx}
                className="h-8.5 sm:h-9 rounded-lg border border-theme bg-surface shrink-0"
                style={{ width: w }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <ShimmerBox className="w-3.5 h-3.5 rounded-md" />
            <ShimmerBox className="h-3.5 w-40 rounded" />
          </div>
          <ShimmerBox className="h-3 w-44 rounded hidden sm:inline-block opacity-60" />
        </div>

        <ShimmerBox className="h-11 sm:h-12 w-full rounded-xl border border-theme" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
        <div className="flex items-center gap-2 flex-1 sm:flex-initial">
          <ShimmerBox className="h-9 w-28 sm:w-32 rounded-xl" />
          <ShimmerBox className="h-9 w-24 sm:w-28 rounded-xl" />
        </div>
        <div className="flex items-center gap-2">
          <ShimmerBox className="h-9 w-24 rounded-xl" />
          <ShimmerBox className="h-9 w-9 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

/**
 * Unboxed Question Skeleton matching active question workspace in VideoComprehensionStudioView.
 * Zero outer container card & zero leaked literal fake labels.
 */
export function QuestionBentoCardSkeleton() {
  return (
    <div className="pt-1 space-y-3.5 sm:space-y-4 select-none">
      {/* 1. Header: Stepper Shimmer & Translation Toggle Shimmer */}
      <div className="space-y-2 sm:space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <ShimmerBox className="h-4 w-32 rounded bg-brand/25" />

          <div className="flex items-center gap-2.5">
            <ShimmerBox className="w-4.5 h-4.5 rounded" />
            <ShimmerBox className="h-3.5 w-24 rounded" />
            <div className="w-9 h-5 rounded-full p-0.5 bg-surface-hover border border-theme flex items-center justify-start">
              <div className="w-4 h-4 rounded-full bg-surface shadow-xs" />
            </div>
          </div>
        </div>

        {/* Clean Progress Bar Track (bg-surface-hover) */}
        <div className="w-full h-1.5 rounded-full bg-surface-hover overflow-hidden">
          <ShimmerBox className="h-full w-1/3 rounded-full bg-brand/35" />
        </div>
      </div>

      {/* 2. Question Headline */}
      <div className="pt-0 pb-0.5 space-y-2">
        <ShimmerBox className="h-6 sm:h-7 w-11/12 rounded-lg" />
        <ShimmerBox className="h-6 sm:h-7 w-3/4 rounded-lg" />
      </div>

      {/* 3. Multiple Choice Options */}
      <div className="space-y-2 sm:space-y-2.5">
        {["w-4/5", "w-3/5", "w-5/6", "w-2/3"].map((widthCls, optIdx) => (
          <div
            key={optIdx}
            className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl border border-theme bg-surface flex items-center gap-3 sm:gap-3.5"
          >
            <ShimmerBox className="w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-lg shrink-0" />
            <ShimmerBox className={`h-5 rounded-md ${widthCls}`} />
          </div>
        ))}
      </div>

      {/* 4. Action Footer */}
      <div className="pt-2 sm:pt-2.5 border-t border-theme flex items-center justify-between gap-3">
        <ShimmerBox className="h-3.5 w-36 rounded" />
        <ShimmerBox className="h-9.5 w-32 rounded-xl bg-brand/25" />
      </div>
    </div>
  );
}

/**
 * Skeleton cho Video Comprehension Studio (/study/listening-speaking/video/comprehension/[id])
 * Zero leaked hardcoded labels ("B2", "0/10", "1x", ...).
 */
export function VideoComprehensionStudioSkeleton() {
  return (
    <div className="w-full h-screen min-h-screen bg-canvas flex flex-col font-sans select-none overflow-hidden">
      <StudioTopBarSkeleton activeMode="dictation" isVideo={false} />

      {/* MOBILE TAB SWITCHER (< lg — bg-navbar/95) */}
      <div className="flex lg:hidden items-center border-b border-theme bg-navbar/95 px-4 gap-6 shrink-0 z-20 backdrop-blur-md">
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-brand flex items-center justify-center gap-1.5">
          <ShimmerBox className="w-3.5 h-3.5 rounded" />
          <ShimmerBox className="w-28 h-3.5 rounded bg-brand/25" />
        </div>
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-transparent flex items-center justify-center gap-1.5">
          <ShimmerBox className="w-3.5 h-3.5 rounded opacity-60" />
          <ShimmerBox className="w-24 h-3.5 rounded opacity-60" />
        </div>
      </div>

      {/* MAIN 2-COLUMN WORKSPACE */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-hidden">
        <div className="lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto hide-scrollbar bg-canvas">
          {/* Cinema Video Viewport */}
          <div className="relative w-full pb-3 border-b border-theme select-none flex flex-col justify-between gap-2.5">
            <div className="relative w-full rounded-2xl bg-[var(--neutral-950)] p-1.5 sm:p-2 border border-theme flex items-center justify-center overflow-hidden">
              <div
                style={{ width: "min(100%, calc(clamp(220px, 38vh, 380px) * 16 / 9))" }}
                className="relative aspect-video mx-auto rounded-xl overflow-hidden bg-[var(--neutral-950)] flex items-center justify-center shrink-0"
              >
                <ShimmerCircle className="w-14 h-14 sm:w-16 sm:h-16 bg-brand/60 ring-2 ring-[var(--color-primary-contrast)]/20" />
              </div>
            </div>

            <div className="w-full shrink-0 pt-0.5 space-y-2">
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
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl" />
                  <ShimmerCircle className="w-10 h-10 sm:w-11 sm:h-11 bg-brand/30" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl" />
                </div>
                <div className="flex items-center gap-1 sm:gap-1.5 justify-end">
                  <ShimmerBox className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl" />
                  <ShimmerBox className="h-8 sm:h-9 w-12 rounded-xl" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl hidden sm:block" />
                </div>
              </div>
            </div>
          </div>

          {/* Unboxed Question Workspace */}
          <div className="w-full pb-8">
            <QuestionBentoCardSkeleton />
          </div>
        </div>

        <TranscriptSidebarSkeleton />
      </div>
    </div>
  );
}
