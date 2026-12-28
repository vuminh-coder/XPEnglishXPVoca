"use client";

import React from "react";

export interface RoadmapFrameProps {
  header: React.ReactNode;
  heroStrip: React.ReactNode;
  focusCard: React.ReactNode;
  milestonePanel?: React.ReactNode;
  detailPanel?: React.ReactNode;
  toolbar: React.ReactNode;
  errorAlert?: React.ReactNode;
  pathway: React.ReactNode;
}

/**
 * Shared Unboxed Desk structural frame for both `/roadmap` and `/roadmap/loading`.
 * Mirrors `DashboardFrame` outer width, hairline column dividers, elevated focal mission
 * sheet border, and sticky desktop context desk so hydration maintains 0px CLS.
 */
export function RoadmapFrame({
  header,
  heroStrip,
  focusCard,
  milestonePanel,
  detailPanel,
  toolbar,
  errorAlert,
  pathway,
}: RoadmapFrameProps) {
  return (
    <div
      className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12"
      suppressHydrationWarning
    >
      {header}

      <div className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-16 space-y-5 sm:space-y-6">
        {/* 1. Overview & Hairline Roadmap Metrics Strip */}
        <section aria-label="Tổng quan lộ trình học tập">{heroStrip}</section>

        {/* 2. Unboxed Desk Layout (7/12 Pathway + 5/12 Sticky Focus & Milestone Desk) */}
        <div className="-mx-4 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* RIGHT DESK / MOBILE TOP FOCAL SLOT (5/12) */}
          <aside
            aria-label="Chặng trọng tâm và cột mốc"
            className="lg:col-span-5 lg:order-2 order-1 lg:border-l border-b lg:border-b-0 border-theme bg-canvas flex flex-col"
          >
            <div className="lg:sticky lg:top-4 divide-y divide-[var(--xp-border)]">
              {/* Elevated Single Focal Sheet (identical geometry to DashboardMissionDeck) */}
              <div className="p-4 sm:p-5 bg-canvas">
                <div className="rounded-2xl bg-surface border border-theme-strong p-4 sm:p-5">
                  {focusCard}
                </div>
              </div>

              {/* Desktop Contextual Panels (Hidden on < lg so Mobile keeps S-curve above fold) */}
              {milestonePanel && (
                <div className="hidden lg:block px-5 py-5 bg-canvas">{milestonePanel}</div>
              )}
              {detailPanel && (
                <div className="hidden lg:block px-5 py-5 bg-canvas">{detailPanel}</div>
              )}
            </div>
          </aside>

          {/* LEFT PATHWAY COLUMN (7/12) — zero overflow-hidden so ZiczacUnitHeader stays sticky */}
          <div className="lg:col-span-7 lg:order-1 order-2 flex flex-col divide-y divide-[var(--xp-border)] bg-canvas min-w-0">
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-canvas">{toolbar}</div>

            <div className="px-4 sm:px-6 py-3 sm:py-5 flex-1 bg-canvas min-w-0 space-y-3">
              {errorAlert}
              {pathway}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
