"use client";
import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import { AdminDashboardSectionsSkeleton } from "@/features/admin/AdminSkeleton";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-canvas space-y-4 pb-24 md:pb-10 font-sans select-none antialiased">
      {/* 1. APP TOP HEADER SKELETON (Matches 3 Admin tabs, no phantom CTA or desktop hamburger) */}
      <AppTopHeaderSkeleton
        tabWidths={["w-28", "w-32", "w-32"]}
        hideOnSmallIndices={[2]}
        showGamificationStats={false}
      />

      {/* 2. MAIN CONTAINER SKELETON */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 sm:space-y-6 pt-1">
        {/* Hero Stage with --gradient-hero + RBAC Verified Box */}
        <div
          className="p-5 sm:p-6 rounded-2xl shadow-md relative overflow-hidden"
          style={{ background: "var(--gradient-hero)" }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <ShimmerBox className="h-5 w-32 sm:w-36 rounded-md bg-white/25" />
                <ShimmerBox className="h-4 w-36 sm:w-40 rounded bg-white/20" />
              </div>
              <ShimmerBox className="h-8 w-48 sm:w-64 max-w-full rounded-lg bg-white/30" />
              <ShimmerBox className="h-4 w-full max-w-lg rounded bg-white/20" />
            </div>
            <ShimmerBox className="hidden lg:block h-16 w-48 rounded-xl bg-white/15 border border-white/20 shrink-0" />
          </div>
        </div>

        <AdminDashboardSectionsSkeleton />
      </div>
    </div>
  );
}
