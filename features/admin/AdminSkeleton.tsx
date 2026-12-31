"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { Card } from "@/shared/components/ui/Card";

/**
 * Shared 1:1 skeleton for Admin overview sections (used by both `app/(dashboard)/admin/loading.tsx` and inline `isLoading`).
 */
export function AdminDashboardSectionsSkeleton() {
  return (
    <>
      {/* 4 KPI Cards (`Card variant="bezel"` + Live DB badge + 3 text elements) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} variant="bezel" className="max-sm:!p-3.5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-1.5">
                <ShimmerBox className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl shrink-0" />
                <ShimmerBox className="h-5 w-14 sm:w-16 rounded-full" />
              </div>
              <div className="space-y-1.5 pt-0.5">
                <ShimmerBox className="h-7 w-16 sm:w-20 rounded-lg" />
                <ShimmerBox className="h-3 w-24 sm:w-28 rounded" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Pending VIP Approvals Card */}
      <Card variant="bezel" noPadding className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="space-y-1.5 min-w-0">
            <ShimmerBox className="h-3.5 w-32 sm:w-40 rounded" />
            <ShimmerBox className="h-5 w-40 sm:w-48 rounded-lg" />
          </div>
          <ShimmerBox className="h-8 w-20 rounded-xl shrink-0" />
        </div>
        <div className="p-3.5 rounded-xl bg-canvas-subtle border border-theme flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <ShimmerBox className="h-4 w-44 max-w-full rounded" />
            <ShimmerBox className="h-3 w-56 max-w-full rounded" />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ShimmerBox className="h-8 w-20 rounded-xl" />
            <ShimmerBox className="h-8 w-20 rounded-xl bg-emerald-500/20" />
          </div>
        </div>
      </Card>

      {/* 7-day DAU Bar Chart (lg:col-span-2) + Theme Content Overview (lg:col-span-1) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card variant="bezel" noPadding className="lg:col-span-2 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="space-y-1.5">
              <ShimmerBox className="h-3.5 w-36 rounded" />
              <ShimmerBox className="h-5 w-48 rounded-lg" />
            </div>
            <ShimmerBox className="h-5 w-16 rounded-full" />
          </div>
          <div className="flex items-end justify-between gap-3 h-40">
            {[45, 70, 55, 90, 60, 40, 80].map((h, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
                <ShimmerBox className="h-3 w-6 rounded" />
                <ShimmerBox className="w-full rounded-t-xl" style={{ height: `${h}%` }} />
                <ShimmerBox className="h-3 w-8 rounded" />
              </div>
            ))}
          </div>
        </Card>

        <Card variant="bezel" noPadding className="p-5 sm:p-6">
          <ShimmerBox className="h-3.5 w-36 rounded" />
          <div className="space-y-3 mt-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between gap-3">
                <ShimmerBox className="h-4 w-36 rounded" />
                <ShimmerBox className="h-5 w-20 rounded-full shrink-0" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Add Word Form (lg:col-span-1) + DB Vocabulary Table (lg:col-span-2) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card variant="bezel">
          <div className="space-y-3.5">
            <ShimmerBox className="h-4 w-40 rounded mb-1" />
            {[1, 2, 3, 4, 5].map((f) => (
              <div key={f} className="space-y-1.5">
                <ShimmerBox className="h-3 w-24 rounded" />
                <div className="h-10 w-full rounded-xl bg-surface-input border border-theme px-3.5 flex items-center">
                  <ShimmerBox className="h-3.5 w-36 max-w-full rounded" />
                </div>
              </div>
            ))}
            <ShimmerBox className="h-10 w-full rounded-xl bg-brand/25" />
          </div>
        </Card>

        <Card variant="bezel" noPadding className="lg:col-span-2 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <ShimmerBox className="h-5 w-32 sm:w-44 rounded-lg" />
            <div className="h-9 w-28 sm:w-48 rounded-xl bg-surface-input border border-theme px-3 flex items-center">
              <ShimmerBox className="h-3 w-24 max-w-full rounded" />
            </div>
          </div>
          <div className="space-y-2.5">
            {[1, 2, 3, 4, 5, 6].map((row) => (
              <div
                key={row}
                className="h-12 w-full rounded-xl bg-canvas-subtle border border-theme px-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <ShimmerBox className="h-5 w-14 rounded-md bg-brand/20 shrink-0" />
                  <ShimmerBox className="h-3.5 w-40 max-w-full rounded" />
                </div>
                <ShimmerBox className="hidden sm:block h-3.5 w-20 rounded shrink-0" />
                <ShimmerBox className="h-7 w-16 rounded-lg shrink-0" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
