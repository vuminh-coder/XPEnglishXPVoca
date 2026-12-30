"use client";
import React from "react";
import {
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/ShimmerSkeleton";

const VOCAB_TRACK_ROWS = [
  { dot: "bg-brand/60", titleW: "w-32", metaW: "w-44" },
  { dot: "bg-amber-accent/60", titleW: "w-48", metaW: "w-48" },
  { dot: "bg-emerald-accent/60", titleW: "w-40", metaW: "w-44" },
  { dot: "bg-[var(--color-accent-ai)]/60", titleW: "w-48", metaW: "w-48" },
] as const;

const CAPABILITY_SKELETONS = [
  {
    iconBg: "bg-brand-tint",
    titleW: "w-40",
    ctaW: "w-28",
  },
  {
    iconBg: "bg-[var(--color-accent-ai)]/12",
    titleW: "w-32",
    ctaW: "w-32",
  },
  {
    iconBg: "bg-emerald-tint",
    titleW: "w-44",
    ctaW: "w-28",
  },
  {
    iconBg: "bg-amber-tint",
    titleW: "w-36",
    ctaW: "w-24",
  },
] as const;

/**
 * 1:1 Unboxed Landing Page Skeleton matching `app/page.tsx` and `HeroQuickStudyCard.tsx`
 * across Navbar (with Theme pill + mobile menu), Hero + Quick Study Card, SM-2 Curve + Vocab Tracks,
 * 4-Column Capabilities Strip, and Conversion Footer.
 */
export default function HomeLoading() {
  return (
    <div
      className="min-h-[100dvh] flex flex-col justify-between bg-canvas text-main overflow-x-hidden select-none font-sans antialiased"
      aria-busy="true"
      aria-label="Đang tải trang chủ..."
    >
      {/* Top Navbar Skeleton matching app/page.tsx (56px, Folio Paper bar) */}
      <header className="fixed top-0 left-0 right-0 w-full h-14 border-b border-theme flex items-center z-50 bg-navbar backdrop-blur-md">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
          <ShimmerText className="h-5 w-40 shrink-0" />

          <div className="hidden md:flex items-center gap-1.5">
            <div className="px-3 py-1.5">
              <ShimmerText className="h-3.5 w-24" />
            </div>
            <div className="px-3 py-1.5">
              <ShimmerText className="h-3.5 w-20" />
            </div>
            <div className="px-3 py-1.5">
              <ShimmerText className="h-3.5 w-22" />
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <div className="h-9 px-3.5 rounded-full inline-flex items-center gap-1.5">
              <ShimmerCircle size="w-3.5 h-3.5" className="bg-brand/25" />
              <ShimmerText className="h-3.5 w-16" />
            </div>
            <div className="h-9 px-4 rounded-full bg-brand-tint border border-brand-subtle inline-flex items-center">
              <ShimmerText className="h-3.5 w-20 bg-brand/25" />
            </div>
            <span className="h-4 w-px bg-theme mx-0.5" aria-hidden="true" />
            {/* ThemePopoverButton variant="pill" size="sm" skeleton */}
            <div className="inline-flex items-center gap-1.5 shrink-0">
              <div className="rounded-full bg-surface border border-theme p-0.5 inline-flex items-center">
                <div className="h-8 px-2 rounded-full bg-brand-tint inline-flex items-center gap-1">
                  <ShimmerCircle size="w-3.5 h-3.5" className="bg-brand/25" />
                  <ShimmerText className="h-3 w-7 bg-brand/25" />
                </div>
                <div className="h-8 px-2 rounded-full inline-flex items-center gap-1">
                  <ShimmerCircle size="w-3.5 h-3.5" />
                  <ShimmerText className="h-3 w-5" />
                </div>
              </div>
              <div className="h-9 px-3 rounded-full border border-theme bg-surface inline-flex items-center gap-1.5">
                <ShimmerCircle size="w-3 h-3" className="bg-brand/30" />
                <ShimmerText className="h-3 w-12" />
              </div>
            </div>
          </div>

          <div className="md:hidden flex items-center gap-2 shrink-0">
            <div className="h-11 min-w-11 px-3 rounded-full border border-theme bg-surface inline-flex items-center justify-center gap-1.5">
              <ShimmerCircle size="w-4 h-4" className="bg-brand/25" />
              <ShimmerCircle size="w-2.5 h-2.5" />
            </div>
            <div className="w-11 h-11 rounded-full border border-theme bg-surface flex items-center justify-center">
              <ShimmerBox className="w-4.5 h-4.5 rounded-md" />
            </div>
          </div>
        </div>
      </header>

      {/* Band 1: Unboxed Editorial Split Hero */}
      <section className="pt-20 pb-8 md:pt-24 md:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <ShimmerText className="h-3 w-56 max-w-full bg-brand/20" />
              <div className="space-y-2 max-w-[30rem]">
                <ShimmerText className="h-7 sm:h-9 w-11/12 max-w-[24rem]" />
                <ShimmerText className="h-7 sm:h-9 w-10/12 max-w-[26rem] bg-brand/20" />
              </div>
              <div className="space-y-1.5 max-w-[29rem]">
                <ShimmerText className="h-4 w-full" />
                <ShimmerText className="h-4 w-5/6" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="h-11 px-6 rounded-full bg-brand/20 border border-brand-subtle inline-flex items-center justify-center gap-2">
                <ShimmerText className="h-3.5 w-28 bg-brand/30" />
                <ShimmerBox className="w-4 h-4 rounded-md bg-brand/30" />
              </div>
              <div className="h-11 px-5 rounded-full border border-theme bg-surface inline-flex items-center justify-center">
                <ShimmerText className="h-3.5 w-36" />
              </div>
            </div>
          </div>

          {/* Right: 1:1 Unboxed HeroQuickStudyCard Desk Panel Skeleton */}
          <div className="lg:col-span-6 w-full">
            <div className="w-full border-y border-theme divide-y divide-[var(--xp-border)]">
              {/* Row 1: Meta + Switch Button */}
              <div className="py-3 flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-brand/40 shrink-0" aria-hidden="true" />
                  <ShimmerText className="h-3.5 w-28" />
                </div>
                <div className="min-h-11 sm:min-h-8 px-2.5 py-1 inline-flex items-center gap-1.5">
                  <ShimmerCircle size="w-3.5 h-3.5" />
                  <ShimmerText className="h-3.5 w-18" />
                </div>
              </div>

              {/* Row 2: Headword + IPA + POS + Audio Pill + Left-Accent Sentence */}
              <div className="py-4 sm:py-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1.5 min-w-0">
                    <ShimmerText className="h-7 w-28" />
                    <ShimmerText className="h-4 w-24" />
                    <ShimmerText className="h-3 w-14" />
                  </div>
                  <div className="h-9 px-3.5 rounded-full bg-surface-input border border-theme inline-flex items-center gap-1.5 shrink-0">
                    <ShimmerCircle size="w-3.5 h-3.5" className="bg-brand/25" />
                    <ShimmerText className="h-3.5 w-20" />
                  </div>
                </div>
                <div className="pl-3.5 py-0.5 border-l-2 border-brand/65 space-y-1.5">
                  <ShimmerText className="h-4 w-11/12" />
                  <ShimmerText className="h-4 w-2/3 sm:hidden" />
                </div>
              </div>

              {/* Row 3: Prompt + 2 Hairline Choice Rows */}
              <div className="py-3.5 space-y-2">
                <ShimmerText className="h-3.5 w-52" />
                <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
                  {["w-52 sm:w-60", "w-44 sm:w-52"].map((optionW, idx) => (
                    <div
                      key={idx}
                      className="min-h-[3.125rem] py-3 px-2.5 sm:px-3 border-l-[3px] border-l-transparent flex items-center gap-3"
                    >
                      <ShimmerCircle size="w-6 h-6" />
                      <ShimmerText className={`h-4 ${optionW}`} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Unboxed Hairline Desk Grid */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-10 md:pb-14 space-y-10">
        {/* Part 1: 2-Column Hairline Desk Split (SM-2 Curve & Vocab Directory) */}
        <div className="border-y border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch divide-y lg:divide-y-0 lg:divide-x divide-[var(--xp-border)]">
          {/* Left: SM-2 Curve Gridlines + Axis + 14-day Legend */}
          <div className="lg:col-span-6 py-7 sm:py-8 lg:pr-8 flex flex-col justify-between space-y-5">
            <div className="space-y-1.5">
              <ShimmerText className="h-3 w-32 bg-brand/20" />
              <ShimmerText className="h-6 w-72 max-w-full" />
              <div className="space-y-1.5 max-w-[30rem] pt-0.5">
                <ShimmerText className="h-3.5 w-full" />
                <ShimmerText className="h-3.5 w-4/5" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="relative h-24 w-full overflow-hidden rounded-lg">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 dark:via-white/10 to-transparent -translate-x-full animate-shimmer pointer-events-none" />
                  <svg
                    className="w-full h-full"
                    viewBox="0 0 360 90"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <line
                      x1="0"
                      y1="22"
                      x2="360"
                      y2="22"
                      className="stroke-[var(--xp-border)]"
                      strokeWidth="1"
                      strokeDasharray="2 4"
                    />
                    <line
                      x1="0"
                      y1="52"
                      x2="360"
                      y2="52"
                      className="stroke-[var(--xp-border)]"
                      strokeWidth="1"
                      strokeDasharray="2 4"
                    />
                    <line
                      x1="0"
                      y1="82"
                      x2="360"
                      y2="82"
                      className="stroke-[var(--xp-border)]"
                      strokeWidth="1"
                    />
                  </svg>
                </div>

                <div className="flex items-center justify-between">
                  {[1, 2, 3, 4].map((d) => (
                    <ShimmerText key={d} className="h-3 w-11" />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-theme">
                <div className="flex items-center gap-5">
                  <div className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-crimson-accent/40" aria-hidden="true" />
                    <ShimmerText className="h-3 w-20" />
                  </div>
                  <div className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-brand/40" aria-hidden="true" />
                    <ShimmerText className="h-3 w-24" />
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <ShimmerText className="h-3 w-12 mr-1.5" />
                  {Array.from({ length: 14 }, (_, idx) => (
                    <span
                      key={idx}
                      className="w-2.5 h-2.5 rounded-[3px] bg-slate-900/[0.09] dark:bg-slate-100/[0.12]"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: 4-Row Divide-y Vocab Directory */}
          <div className="lg:col-span-6 py-7 sm:py-8 lg:pl-8 space-y-4 flex flex-col justify-between">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <ShimmerText className="h-3 w-28 bg-brand/20" />
                <div className="flex items-center gap-2">
                  <ShimmerBox className="w-4.5 h-4.5 rounded-md bg-brand/20 shrink-0" />
                  <ShimmerText className="h-6 w-56 max-w-full" />
                </div>
                <ShimmerText className="h-3.5 w-72 max-w-full" />
              </div>
              <ShimmerText className="h-3.5 w-20 bg-brand/20 shrink-0" />
            </div>

            <div className="divide-y divide-theme border-t border-theme">
              {VOCAB_TRACK_ROWS.map((row, idx) => (
                <div
                  key={idx}
                  className="py-3.5 px-2.5 -mx-2.5 flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                >
                  <div className="inline-flex items-center gap-2.5 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${row.dot}`} aria-hidden="true" />
                    <ShimmerText className={`h-4 ${row.titleW}`} />
                  </div>
                  <ShimmerText className={`h-3.5 ${row.metaW} ml-4.5 sm:ml-0 shrink-0`} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Part 2: Unboxed 4-Column Capabilities Strip */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1.5">
              <ShimmerText className="h-3 w-32 bg-brand/20" />
              <ShimmerText className="h-6 w-80 max-w-full" />
            </div>
            <ShimmerText className="h-3.5 w-32 bg-brand/20 shrink-0" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-theme divide-y sm:divide-y-0 lg:divide-x divide-[var(--xp-border)]">
            {CAPABILITY_SKELETONS.map((cap, idx) => (
              <div
                key={idx}
                className={`py-6 sm:p-6 lg:first:pl-0 lg:last:pr-0 space-y-3 flex flex-col justify-between ${
                  idx % 2 === 1 ? "sm:border-l lg:border-l-0 border-theme" : ""
                } ${idx >= 2 ? "sm:border-t lg:border-t-0 border-theme" : ""}`}
              >
                <div className="space-y-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl ${cap.iconBg} flex items-center justify-center`}
                  >
                    <ShimmerBox className="w-4.5 h-4.5 rounded-md" />
                  </div>
                  <ShimmerText className={`h-5 ${cap.titleW}`} />
                  <div className="space-y-1.5">
                    <ShimmerText className="h-3.5 w-full" />
                    <ShimmerText className="h-3.5 w-11/12" />
                    <ShimmerText className="h-3.5 w-3/4" />
                  </div>
                </div>
                <ShimmerText className={`h-3.5 ${cap.ctaW} bg-brand/20 mt-1`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Band 3: Clean Conversion & Footer Skeleton */}
      <footer className="w-full mt-auto border-t border-theme bg-canvas py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-theme">
            <div className="space-y-2">
              <ShimmerText className="h-5 w-72 max-w-full" />
              <ShimmerText className="h-3.5 w-80 max-w-full" />
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
              <ShimmerText className="h-3.5 w-28" />
              <div className="h-11 sm:h-9 px-4 rounded-full bg-brand-tint border border-brand-subtle inline-flex items-center">
                <ShimmerText className="h-3.5 w-32 bg-brand/25" />
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
              <ShimmerText className="h-4 w-36" />
              <ShimmerText className="h-3.5 w-12" />
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {["w-20", "w-20", "w-18", "w-14", "w-16", "w-20"].map((w, idx) => (
                <ShimmerText key={idx} className={`h-3.5 ${w}`} />
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
