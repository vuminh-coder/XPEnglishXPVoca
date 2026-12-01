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
          </div>
          <ShimmerBox className="md:hidden w-9 h-9 rounded-lg" />
        </div>
      </header>

      {/* Band 1: Hero Skeleton */}
      <section className="pt-22 pb-10 md:pt-26 md:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3.5">
              <ShimmerBox className="h-3.5 w-52 rounded bg-brand/20" />
              <div className="space-y-2">
                <ShimmerBox className="h-10 w-4/5 rounded-xl" />
                <ShimmerBox className="h-10 w-3/5 rounded-xl" />
              </div>
              <div className="space-y-1.5 max-w-xl">
                <ShimmerBox className="h-4 w-full rounded" />
                <ShimmerBox className="h-4 w-4/5 rounded" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <ShimmerBox className="h-11 w-44 rounded-xl bg-brand/30 border-b-2 border-brand-lip" />
              <ShimmerBox className="h-4 w-28 rounded" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0 pt-5 border-t border-theme sm:divide-x sm:divide-theme">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`space-y-1.5 ${
                    i === 1 ? "sm:pr-5" : i === 4 ? "sm:pl-5" : "sm:px-5"
                  }`}
                >
                  <ShimmerBox className="h-7 w-16 rounded" />
                  <ShimmerBox className="h-3 w-24 rounded" />
                </div>
              ))}
            </div>
          </div>

          {/* Right: Unboxed-Interior Specimen Card */}
          <div className="lg:col-span-5 w-full">
            <div className="w-full rounded-3xl bg-canvas-subtle border border-theme p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <ShimmerBox className="h-5 w-36 rounded-full" />
                <ShimmerBox className="h-5 w-16 rounded-full" />
              </div>

              <div className="border-l-[3px] border-brand pl-4 flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <ShimmerBox className="h-9 w-40 rounded-lg" />
                  <ShimmerBox className="h-4 w-28 rounded" />
                  <ShimmerBox className="h-4 w-36 rounded" />
                </div>
                <ShimmerCircle size="w-10 h-10" />
              </div>

              <div className="space-y-1.5 pt-2 border-t border-theme">
                <ShimmerBox className="h-3.5 w-full rounded" />
                <ShimmerBox className="h-3.5 w-5/6 rounded" />
              </div>

              <div className="pt-2 space-y-2">
                <div className="flex justify-between">
                  <ShimmerBox className="h-3 w-28 rounded" />
                  <ShimmerBox className="h-3 w-12 rounded" />
                </div>
                <ShimmerBox className="h-2.5 w-full rounded-full" />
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
