"use client";

import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export default function AiConversationResultLoading() {
  return (
    <div className="min-h-screen w-full bg-[#f8fafc] dark:bg-slate-950 flex flex-col select-none">
      {/* Mobile App Top Header Skeleton */}
      <div className="lg:hidden w-full h-14 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0 shadow-2xs">
        <ShimmerBox className="w-9 h-9 rounded-full shrink-0" />
        <ShimmerBox className="h-7 w-28 rounded-lg" />
        <div className="flex items-center gap-1.5 shrink-0">
          <ShimmerBox className="w-18 h-8 rounded-lg" />
          <ShimmerBox className="w-9 h-9 rounded-full shrink-0" />
        </div>
      </div>

      <div className="flex-1 w-full max-w-[960px] mx-auto px-3 sm:px-6 py-4 sm:py-7 pb-20 lg:pb-8 flex flex-col gap-3.5 sm:gap-4">
        <div className="flex items-center justify-between">
          <ShimmerBox className="h-5 w-48 rounded-md" />
          <ShimmerBox className="hidden lg:block h-7 w-28 rounded-lg" />
        </div>

        {/* Hero Scorecard Skeleton */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2.5">
              <ShimmerBox className="h-4 w-64 rounded" />
              <div className="flex items-baseline gap-3">
                <ShimmerBox className="h-11 w-24 rounded-lg !bg-[#0059bb]/15" />
                <ShimmerBox className="h-5 w-20 rounded" />
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <ShimmerBox className="w-9 h-9 rounded-full shrink-0" />
              <div className="space-y-1.5">
                <ShimmerBox className="h-4 w-28 rounded" />
                <ShimmerBox className="h-3.5 w-36 rounded" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="px-4 py-3 space-y-1.5">
                <ShimmerBox className="h-3.5 w-20 rounded" />
                <ShimmerBox className="h-5 w-16 rounded" />
              </div>
            ))}
          </div>
        </div>

        {/* Advice Skeleton */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-2.5">
          <ShimmerBox className="h-3.5 w-44 rounded" />
          <ShimmerBox className="h-10 w-full rounded-md" />
        </div>

        {/* Grammar & Transcript Skeleton */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <ShimmerBox className="h-4 w-52 rounded" />
            <ShimmerBox className="h-3.5 w-14 rounded" />
          </div>
          <div className="px-4 sm:px-5 py-4 space-y-2">
            <ShimmerBox className="h-4 w-full rounded" />
            <ShimmerBox className="h-4 w-3/4 rounded" />
          </div>
          <div className="px-4 sm:px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40">
            <ShimmerBox className="h-4 w-52 rounded" />
          </div>
        </div>

        {/* Bottom Actions Skeleton */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          <ShimmerBox className="h-9 sm:w-36 w-full rounded-lg" />
          <ShimmerBox className="h-9 sm:w-32 w-full rounded-lg" />
          <ShimmerBox className="h-9 sm:w-40 w-full rounded-lg !bg-[#0059bb]/20" />
        </div>
      </div>
    </div>
  );
}
