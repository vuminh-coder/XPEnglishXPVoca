"use client";

import React, { useSyncExternalStore } from "react";
import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";
import { ThemeCardItemShimmer } from "@/features/vocabulary";
import { isStudioSessionActive } from "../utils/vocabDeckResolver";

/**
 * 1. Catalog Hub Skeleton (/study/practice without active studio params)
 */
export function PracticeCatalogHubSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải kho bài Luyện Từ & Câu..."
      className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none"
    >
      {/* Mobile-only Global Nav & Search Header (< 1024px) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={true}
      />

      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6 pb-24">
        {/* Editorial Header + Underline Macro Tabs (3 tabs: Từ vựng / Nối từ / Ghép câu) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-x-6 gap-y-3 border-b border-theme">
          <div className="space-y-2 pb-1 sm:pb-3.5">
            <div className="flex items-baseline gap-2.5">
              <ShimmerBox className="h-7 sm:h-8 w-44 rounded-lg" />
              <ShimmerText className="h-3.5 w-28 rounded" />
            </div>
            <ShimmerText className="h-4 w-72 max-w-full rounded" />
          </div>
          <div className="inline-flex items-center gap-5 sm:gap-6 pb-3 shrink-0">
            <ShimmerBox className="h-5 w-18 rounded bg-brand/25" />
            <ShimmerBox className="h-5 w-16 rounded" />
            <ShimmerBox className="h-5 w-20 rounded" />
          </div>
        </div>

        {/* Unboxed Priority Spotlight (5/12) + 3-Row Smart Drill Ledger (7/12) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-5 lg:gap-y-0 pb-5 border-b border-theme">
          <div className="lg:col-span-5 lg:pr-8 lg:border-r lg:border-theme space-y-3">
            <ShimmerText className="h-3.5 w-44 rounded" />
            <ShimmerBox className="h-5 w-60 rounded" />
            <ShimmerText className="h-4 w-full max-w-xs rounded" />
            <ShimmerBox className="h-9 w-36 rounded-lg bg-brand/25" />
          </div>
          <div className="lg:col-span-7 lg:pl-8 border-t lg:border-t-0 border-theme pt-3 lg:pt-0 divide-y divide-theme">
            {[1, 2, 3].map((i) => (
              <div key={i} className="py-2.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <ShimmerBox className="w-8 h-8 rounded-lg shrink-0" />
                  <div className="space-y-1.5">
                    <ShimmerBox className="h-4 w-40 rounded" />
                    <ShimmerText className="h-3 w-56 rounded" />
                  </div>
                </div>
                <ShimmerText className="h-3.5 w-20 rounded shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Filter Tabs + Search Input */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-theme pb-2">
          <div className="flex items-center gap-4 sm:gap-6 overflow-hidden">
            <ShimmerBox className="h-5 w-14 rounded bg-brand/25 shrink-0" />
            <ShimmerBox className="h-5 w-24 rounded shrink-0" />
            <ShimmerBox className="h-5 w-24 rounded shrink-0" />
            <ShimmerBox className="h-5 w-20 rounded shrink-0" />
          </div>
          <ShimmerBox className="h-9 w-full lg:w-80 rounded-lg" />
        </div>

        {/* Responsive Theme Grid (2-col Mobile / 3-col Tablet / 5-col Desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-3 sm:gap-x-4 xl:gap-x-5 gap-y-5 sm:gap-y-6">
          {Array.from({ length: 10 }).map((_, idx) => (
            <ThemeCardItemShimmer key={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Shared Top Bar + Unified 6-Mode Underline Selector (PracticeSubModeBar).
 */
function UnifiedStudioTopHeaderSkeleton({
  activeIndex = 0,
  hideSubModeBar = false,
}: {
  activeIndex?: number;
  hideSubModeBar?: boolean;
}) {
  const modeWidths = ["w-22", "w-20", "w-14", "w-18", "w-14", "w-18"];
  return (
    <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 pt-2.5 sm:pt-4 pb-1 shrink-0 space-y-2.5">
      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
        <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0" />
        <ShimmerBox className="flex-1 h-3.5 sm:h-4 rounded-full" />
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <ShimmerBox className="hidden md:block w-36 h-4 rounded-md" />
          <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0" />
          <ShimmerBox className="w-10 h-4 rounded-md" />
          <ShimmerBox className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl shrink-0" />
        </div>
      </div>

      {!hideSubModeBar && (
        <div className="flex items-center justify-start sm:justify-center gap-4 sm:gap-5 border-b border-theme pb-2 overflow-hidden">
          {modeWidths.map((w, idx) => (
            <div key={idx} className="inline-flex items-center gap-1.5 shrink-0">
              {idx === 4 && <span className="h-3.5 w-px bg-theme mr-1.5 hidden sm:inline-block" />}
              <ShimmerBox
                className={`h-4 ${w} rounded ${
                  idx === activeIndex ? "bg-brand/25" : ""
                }`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * 2. Word-Link (Nối từ) 100dvh Studio Skeleton
 */
export function PracticeWordLinkSkeleton() {
  return (
    <div className="w-full min-h-dvh h-dvh flex flex-col bg-canvas font-sans select-none overflow-hidden">
      <UnifiedStudioTopHeaderSkeleton activeIndex={4} />

      <div className="flex-1 w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 flex flex-col justify-center min-h-0 py-2 sm:py-4">
        <div className="w-full max-w-2xl mx-auto flex flex-col justify-center gap-3.5 sm:gap-5 my-auto">
          {/* Unboxed Companion Prompt */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <ShimmerBox className="w-14 h-20 sm:w-20 sm:h-26 rounded-2xl shrink-0" />
            <div className="flex-1 flex items-center gap-3 px-0.5 py-1">
              <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
              <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
              <div className="h-7 w-px bg-[var(--xp-border)] shrink-0" />
              <div className="flex-1 space-y-2">
                <ShimmerBox className="w-48 h-4 rounded-md" />
                <ShimmerBox className="hidden sm:block w-64 h-3 rounded-md" />
              </div>
            </div>
          </div>

          {/* Symmetric 4-pair Flat Card Grid */}
          <div className="w-full space-y-2">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 px-1">
              <ShimmerBox className="w-16 h-3 rounded-sm" />
              <ShimmerBox className="w-16 h-3 rounded-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="w-full h-14 sm:h-[3.75rem] rounded-2xl border border-theme bg-surface px-4 flex items-center justify-center gap-2"
                >
                  <ShimmerBox className="w-20 h-4 rounded-md" />
                  {idx % 2 === 0 && <ShimmerBox className="w-12 h-3 rounded-sm" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="w-full border-t border-theme shrink-0">
        <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between">
          <ShimmerBox className="w-36 h-4 rounded-md" />
          <ShimmerBox className="w-20 h-4 rounded-md" />
        </div>
      </div>
    </div>
  );
}

/**
 * 3. Sentence-Builder (Ghép câu) 100dvh Studio Skeleton
 */
export function PracticeSentenceBuilderSkeleton() {
  return (
    <div className="w-full min-h-dvh h-dvh flex flex-col bg-canvas font-sans select-none overflow-hidden">
      <UnifiedStudioTopHeaderSkeleton activeIndex={5} />

      <div className="flex-1 w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 flex flex-col justify-center min-h-0 py-2 sm:py-4">
        <div className="w-full max-w-2xl mx-auto flex flex-col justify-center gap-5 sm:gap-6 my-auto">
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <ShimmerBox className="w-14 h-20 sm:w-20 sm:h-26 rounded-2xl shrink-0" />
            <div className="flex-1 flex items-center gap-3 px-0.5 py-1">
              <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
              <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
              <div className="h-7 w-px bg-[var(--xp-border)] shrink-0" />
              <div className="flex-1 space-y-2">
                <ShimmerBox className="w-40 h-3.5 rounded-md" />
                <ShimmerBox className="w-64 sm:w-80 h-6 rounded-lg" />
              </div>
            </div>
          </div>

          <div className="min-h-[6.5rem] flex flex-col justify-between py-3 shrink-0">
            <div className="w-full h-px bg-[var(--xp-border)]" />
            <div className="w-full h-px bg-[var(--xp-border)]" />
          </div>

          <div className="flex flex-wrap justify-center gap-2 sm:gap-2.5 px-1 py-1 shrink-0">
            {["w-16", "w-24", "w-14", "w-28", "w-20", "w-24", "w-16"].map((wClass, idx) => (
              <ShimmerBox
                key={idx}
                className={`${wClass} h-10 sm:h-11 rounded-xl border border-theme`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="w-full border-t border-theme shrink-0">
        <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
          <ShimmerBox className="w-28 h-4 rounded-md hidden sm:block" />
          <ShimmerBox className="w-full sm:w-56 h-10 sm:h-11 rounded-xl ml-auto bg-brand/25" />
        </div>
      </div>
    </div>
  );
}

/**
 * 4. Standard Practice Drill 100dvh Studio Skeleton (Quiz/Flashcard/Writing/Speaking/Checkpoint)
 */
export function PracticeDrillStudioSkeleton({
  isCheckpoint = false,
}: {
  isCheckpoint?: boolean;
}) {
  return (
    <div className="w-full min-h-dvh h-dvh flex flex-col bg-canvas font-sans select-none overflow-hidden">
      <UnifiedStudioTopHeaderSkeleton activeIndex={0} hideSubModeBar={isCheckpoint} />

      <div className="flex-1 w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 flex flex-col justify-center min-h-0 py-2 sm:py-4">
        <div className="w-full max-w-2xl mx-auto flex flex-col justify-center gap-4 sm:gap-5 my-auto">
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <ShimmerBox className="w-14 h-20 sm:w-20 sm:h-26 rounded-2xl shrink-0" />
            <div className="flex-1 flex items-center gap-3 px-0.5 py-1">
              <ShimmerCircle className="w-8 h-8 shrink-0" />
              <div className="h-7 w-px bg-[var(--xp-border)] shrink-0" />
              <div className="flex-1 space-y-2">
                <ShimmerBox className="w-44 h-5 rounded-md" />
                <ShimmerBox className="w-32 h-3.5 rounded-md" />
              </div>
            </div>
          </div>

          {/* 4 Quiz Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((opt) => (
              <div
                key={opt}
                className="h-14 sm:h-16 rounded-2xl border border-theme bg-surface px-4 flex items-center gap-3"
              >
                <ShimmerBox className="w-7 h-7 rounded-lg shrink-0" />
                <ShimmerBox className="h-4 flex-1 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full border-t border-theme shrink-0">
        <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between gap-3">
          <ShimmerBox className="w-24 h-4 rounded-md hidden sm:block" />
          <ShimmerBox className="w-full sm:w-48 h-10 sm:h-11 rounded-xl ml-auto bg-brand/25" />
        </div>
      </div>
    </div>
  );
}

const emptySubscribe = () => () => {};
const getClientSearch = () => window.location.search;
const getServerSearch = () => "__SSR__";

/**
 * URL-Adaptive Skeleton for /study/practice, /study/word-link, /study/sentence-builder, /study/match, /study.
 */
export function AdaptivePracticeSkeleton({
  defaultMode = "hub",
}: {
  defaultMode?: "hub" | "word-link" | "sentence";
}) {
  const search = useSyncExternalStore(
    emptySubscribe,
    getClientSearch,
    getServerSearch
  );

  if (search !== "__SSR__") {
    const params = new URLSearchParams(search);
    const tabParam = (
      params.get("tab") ||
      params.get("subMode") ||
      params.get("mode") ||
      ""
    ).toLowerCase();
    const isCheckpoint = tabParam === "checkpoint";
    const studioActive = isStudioSessionActive(params);

    if (studioActive || defaultMode === "word-link" || defaultMode === "sentence") {
      if (
        tabParam === "word-link" ||
        tabParam === "match_pairs" ||
        tabParam === "match" ||
        (defaultMode === "word-link" && tabParam !== "sentence" && tabParam !== "sentence_builder")
      ) {
        return <PracticeWordLinkSkeleton />;
      }
      if (
        tabParam === "sentence" ||
        tabParam === "sentence_builder" ||
        tabParam === "sentence-builder" ||
        defaultMode === "sentence"
      ) {
        return <PracticeSentenceBuilderSkeleton />;
      }
      if (studioActive) {
        return <PracticeDrillStudioSkeleton isCheckpoint={isCheckpoint} />;
      }
    }
  }

  if (defaultMode === "word-link") return <PracticeWordLinkSkeleton />;
  if (defaultMode === "sentence") return <PracticeSentenceBuilderSkeleton />;
  return <PracticeCatalogHubSkeleton />;
}
