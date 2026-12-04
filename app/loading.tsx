"use client";
import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * 1:1 Unboxed Landing Page Skeleton matching `app/page.tsx` across Hero, Specimen Card, Band 2 Ecosystem, and Footer.
 */
export default function HomeLoading() {
  return (
    <div
      className="min-h-[100dvh] flex flex-col justify-between bg-canvas text-main overflow-x-hidden select-none font-sans antialiased"
      aria-busy="true"
      aria-label="Đang tải trang chủ..."
    >
      {/* Minimal Navbar Skeleton */}
      <header className="fixed top-0 left-0 right-0 w-full h-14 border-b border-theme flex items-center z-50 bg-navbar backdrop-blur-md">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
          <ShimmerBox className="h-6 w-36 rounded-lg" />
          <div className="hidden md:flex items-center gap-6">
            <ShimmerBox className="h-4 w-24 rounded" />
            <ShimmerBox className="h-4 w-20 rounded" />
            <ShimmerBox className="h-4 w-24 rounded" />
          </div>
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <ShimmerBox className="h-4 w-16 rounded" />
            <ShimmerBox className="h-8.5 w-24 rounded-lg bg-brand/20 border border-brand-subtle" />
            <span className="h-4 w-px bg-theme mx-0.5" aria-hidden="true" />
            <ShimmerBox className="w-8 h-8 rounded-xl" />
          </div>
          <div className="md:hidden flex items-center gap-2 shrink-0">
            <ShimmerBox className="w-8 h-8 rounded-xl" />
            <ShimmerBox className="w-9 h-9 rounded-lg" />
          </div>
        </div>
      </header>

      {/* Band 1: Hero Skeleton */}
      <section className="pt-18 pb-8 md:pt-20 md:pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 xl:gap-12 items-center">
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            <div className="space-y-3">
              <ShimmerBox className="h-3.5 w-52 rounded bg-brand/20" />
              <div className="space-y-2 max-w-[30.625rem]">
                <ShimmerBox className="h-9 w-11/12 rounded-xl" />
                <ShimmerBox className="h-9 w-3/4 rounded-xl" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <ShimmerBox className="h-4 w-full rounded" />
                <ShimmerBox className="h-4 w-4/5 rounded" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <ShimmerBox className="h-11 w-44 rounded-xl bg-brand/30 border-b-2 border-brand-lip" />
              <ShimmerBox className="h-4 w-28 rounded" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-5 gap-y-3 pt-4 border-t border-theme max-w-md">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-1.5">
                  <ShimmerBox className="h-6 w-16 rounded" />
                  <ShimmerBox className="h-3.5 w-28 rounded" />
                </div>
              ))}
            </div>
          </div>

          {/* Right: Stacked Screenshot Deck Skeleton (1:1 Geometry with LandingShowcaseDeck) */}
          <div className="lg:col-span-7 w-full">
            <div className="w-full max-w-[700px] lg:max-w-none mx-auto space-y-3">
              <div className="relative w-full pt-8 sm:pt-9 px-0.5 sm:px-2">
                {/* Stacked peeking edges behind front card */}
                <div
                  className="absolute inset-x-0.5 sm:inset-x-2 top-8 sm:top-9 h-16 rounded-2xl border-2 showcase-deck-card-back bg-canvas-subtle -translate-y-5 scale-[0.92] opacity-80"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-x-0.5 sm:inset-x-2 top-8 sm:top-9 h-16 rounded-2xl border-2 showcase-deck-card-back bg-surface -translate-y-2.5 scale-[0.96]"
                  aria-hidden="true"
                />
                <div className="relative rounded-2xl overflow-hidden border-2 showcase-deck-card-front bg-canvas-subtle shadow-sm">
                  <ShimmerBox className="aspect-[1440/912] w-full rounded-none" />
                </div>
              </div>

              <div className="px-1 sm:px-2 flex items-center justify-center gap-2.5 sm:gap-3">
                <ShimmerCircle size="w-8 h-8" />
                <ShimmerBox className="h-1.5 w-20 rounded-full" />
                <ShimmerBox className="h-3.5 w-8 rounded" />
                <ShimmerCircle size="w-8 h-8" />
                <ShimmerBox className="hidden sm:block h-3.5 w-28 rounded" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Unboxed Editorial Ecosystem Skeleton */}
      <section className="py-10 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full border-t border-theme space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-theme">
          {/* Left: SM-2 Curve + 14-day heatmap */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1.5">
              <ShimmerBox className="h-5 w-52 rounded" />
              <ShimmerBox className="h-3.5 w-72 max-w-full rounded" />
            </div>
            <ShimmerBox className="h-36 w-full rounded-xl" />
            <div className="grid grid-cols-7 gap-2 pt-1">
              {Array.from({ length: 14 }).map((_, i) => (
                <ShimmerBox key={i} className="h-5 rounded-md" />
              ))}
            </div>
          </div>

          {/* Right: 4-Row Divide-y Vocab Directory */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1.5">
              <ShimmerBox className="h-5 w-48 rounded" />
              <ShimmerBox className="h-3.5 w-64 max-w-full rounded" />
            </div>
            <div className="divide-y divide-theme border-y border-theme">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <ShimmerBox className="h-4 w-44 rounded" />
                    <ShimmerBox className="h-3 w-64 max-w-full rounded" />
                  </div>
                  <ShimmerBox className="h-4 w-16 rounded shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom 4 Open Unboxed Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <ShimmerBox className="w-9 h-9 rounded-xl" />
                <ShimmerBox className="h-5 w-36 rounded" />
                <ShimmerBox className="h-3.5 w-full rounded" />
                <ShimmerBox className="h-3.5 w-4/5 rounded" />
              </div>
              <ShimmerBox className="h-4 w-24 rounded" />
            </div>
          ))}
        </div>
      </section>

      {/* Band 3: Footer Skeleton */}
      <footer className="w-full mt-auto border-t border-theme bg-canvas pt-7 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-theme">
            <div className="space-y-1.5">
              <ShimmerBox className="h-5 w-52 rounded" />
              <ShimmerBox className="h-3.5 w-72 max-w-full rounded" />
            </div>
            <ShimmerBox className="h-10 w-36 rounded-xl bg-brand/25 shrink-0" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ShimmerBox className="h-4 w-44 rounded" />
            <div className="flex flex-wrap items-center gap-5">
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <ShimmerBox key={idx} className="h-3.5 w-16 rounded" />
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
