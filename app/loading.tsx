"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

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

      {/* Band 1: Hero Skeleton matching Editorial Split Hero + Focal Quick Study Card */}
      <section className="pt-20 pb-8 md:pt-24 md:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <ShimmerBox className="h-3.5 w-52 rounded bg-brand/20" />
              <div className="space-y-2 max-w-[30rem]">
                <ShimmerBox className="h-9 w-10/12 rounded-xl" />
                <ShimmerBox className="h-9 w-3/4 rounded-xl bg-brand/20" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <ShimmerBox className="h-4 w-full rounded" />
                <ShimmerBox className="h-4 w-4/5 rounded" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <ShimmerBox className="h-11 w-44 rounded-full bg-brand/30" />
              <ShimmerBox className="h-11 w-44 rounded-full border border-theme" />
            </div>
          </div>

          {/* Right: 1:1 Unboxed HeroQuickStudyCard Desk Panel Skeleton */}
          <div className="lg:col-span-6 w-full">
            <div className="w-full border-y border-theme divide-y divide-[var(--xp-border)]">
              <div className="py-3 flex items-center justify-between">
                <ShimmerBox className="h-3.5 w-28 rounded" />
                <ShimmerBox className="h-8 w-24 rounded-full" />
              </div>
              <div className="py-4 sm:py-5 space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <ShimmerBox className="h-8 w-44 rounded-lg" />
                  <ShimmerBox className="h-9 w-28 rounded-full" />
                </div>
                <ShimmerBox className="h-4 w-11/12 rounded" />
              </div>
              <div className="py-3.5 space-y-2">
                <ShimmerBox className="h-3.5 w-48 rounded" />
                <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
                  <div className="py-3 flex items-center gap-3">
                    <ShimmerBox className="w-6 h-6 rounded-full shrink-0" />
                    <ShimmerBox className="h-4 w-52 rounded" />
                  </div>
                  <div className="py-3 flex items-center gap-3">
                    <ShimmerBox className="w-6 h-6 rounded-full shrink-0" />
                    <ShimmerBox className="h-4 w-48 rounded" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Unboxed Hairline Desk Grid Skeleton */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-10 md:pb-14 space-y-10">
        <div className="border-y border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch divide-y lg:divide-y-0 lg:divide-x divide-[var(--xp-border)]">
          {/* Left: SM-2 Curve + Axis */}
          <div className="lg:col-span-6 py-7 sm:py-8 lg:pr-8 space-y-5">
            <div className="space-y-1.5">
              <ShimmerBox className="h-3 w-28 rounded bg-brand/20" />
              <ShimmerBox className="h-6 w-64 rounded" />
              <ShimmerBox className="h-4 w-80 max-w-full rounded" />
            </div>
            <ShimmerBox className="h-24 w-full rounded-xl" />
            <div className="pt-2.5 border-t border-theme flex items-center justify-between">
              <ShimmerBox className="h-3.5 w-44 rounded" />
              <ShimmerBox className="h-3.5 w-36 rounded" />
            </div>
          </div>

          {/* Right: 4-Row Divide-y Vocab Directory */}
          <div className="lg:col-span-6 py-7 sm:py-8 lg:pl-8 space-y-4">
            <div className="space-y-1.5">
              <ShimmerBox className="h-3 w-28 rounded bg-brand/20" />
              <ShimmerBox className="h-6 w-56 rounded" />
              <ShimmerBox className="h-4 w-72 max-w-full rounded" />
            </div>
            <div className="divide-y divide-theme border-t border-theme">
              {[1, 2, 3, 4].map((idx) => (
                <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
                  <ShimmerBox className="h-4 w-44 rounded" />
                  <ShimmerBox className="h-3.5 w-32 rounded shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom 4-Column Hairline Ecosystem Strip */}
        <div className="space-y-5">
          <div className="flex items-end justify-between gap-2">
            <div className="space-y-1.5">
              <ShimmerBox className="h-3 w-28 rounded bg-brand/20" />
              <ShimmerBox className="h-6 w-72 rounded" />
            </div>
            <ShimmerBox className="h-4 w-28 rounded shrink-0" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-theme divide-y sm:divide-y-0 lg:divide-x divide-[var(--xp-border)]">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`py-6 sm:p-6 lg:first:pl-0 lg:last:pr-0 space-y-3 flex flex-col justify-between ${
                  idx % 2 === 0 ? "sm:border-l lg:border-l-0 border-theme" : ""
                } ${idx > 2 ? "sm:border-t lg:border-t-0 border-theme" : ""}`}
              >
                <div className="space-y-2.5">
                  <ShimmerBox className="w-9 h-9 rounded-xl" />
                  <ShimmerBox className="h-5 w-36 rounded" />
                  <ShimmerBox className="h-3.5 w-full rounded" />
                  <ShimmerBox className="h-3.5 w-4/5 rounded" />
                </div>
                <ShimmerBox className="h-4 w-28 rounded" />
              </div>
            ))}
          </div>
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
