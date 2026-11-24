"use client";
import React from "react";

export default function MyVideoLoading() {
  return (
    <div className="w-full min-h-screen bg-[#fffefb] dark:bg-slate-950 flex flex-col font-sans select-none pb-24 md:pb-12 animate-pulse">
      {/* 0. MOBILE-ONLY TOP HEADER SKELETON (56PX - Hidden on Desktop lg:hidden) */}
      <div className="lg:hidden w-full h-14 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/90 dark:border-slate-800 flex items-center justify-between px-3 sm:px-6 shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0" />
          <div className="h-5 w-28 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0" />
          <div className="h-8.5 w-8.5 rounded-full bg-slate-200 dark:bg-slate-700 shrink-0" />
        </div>
      </div>

      {/* MAIN STUDIO & EDITORIAL LIBRARY SKELETON */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-4 sm:py-6 pb-24 sm:pb-10 space-y-5 sm:space-y-6">
        {/* 0. DESKTOP INLINE EDITORIAL HEADER */}
        <div className="hidden lg:flex items-baseline justify-between">
          <div className="h-7 w-40 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-56 rounded-md bg-slate-100 dark:bg-slate-800" />
        </div>

        {/* 1. UNBOXED INLINE YOUTUBE IMPORT STRIP */}
        <div className="pb-3.5 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-col xl:flex-row xl:items-center gap-3">
          <div className="h-9.5 flex-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
          <div className="flex items-center gap-4 shrink-0">
            <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-9.5 w-28 rounded-xl bg-blue-500/20" />
          </div>
        </div>

        {/* 2. MASTER-DETAIL SPLIT WORKSPACE (1.58fr : 1fr) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.58fr_1fr] gap-5 xl:gap-6 items-stretch">
          {/* LEFT COLUMN: UNBOXED VIDEO PLAYER */}
          <div className="flex flex-col">
            <div className="aspect-video w-full max-h-[430px] rounded-2xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-[#0059bb]/30" />
            </div>
            <div className="py-2.5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800" />
                <div className="w-9 h-9 rounded-full bg-[#0059bb]/35" />
                <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800" />
              </div>
              <div className="h-4 w-32 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="pt-3 space-y-2">
              <div className="h-4 w-48 rounded-md bg-slate-100 dark:bg-slate-800" />
              <div className="h-5 w-3/4 rounded-md bg-slate-200 dark:bg-slate-700" />
            </div>
          </div>

          {/* RIGHT COLUMN: UNBOXED HAIRLINE SUBTITLE & DICTATION DOCK */}
          <div className="lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-6 flex flex-col min-h-[420px]">
            <div className="h-[42px] border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-6">
              <div className="h-4 w-16 rounded-md bg-[#0059bb]/25" />
              <div className="h-4 w-24 rounded-md bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="py-3 divide-y divide-slate-100 dark:divide-slate-800 flex-1 overflow-hidden">
              {[1, 2, 3].map((n) => (
                <div key={n} className="py-3 space-y-2">
                  <div className="h-3.5 w-14 rounded bg-blue-500/20" />
                  <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-3.5 w-4/5 rounded bg-slate-100 dark:bg-slate-800" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. UNBOXED 5-COLUMN EDITORIAL LIBRARY */}
        <div className="space-y-4 pt-2 border-t border-slate-200/70 dark:border-slate-800">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-2 border-b border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-4">
              <div className="h-6 w-36 rounded-md bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-52 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="h-9 w-full lg:w-72 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="space-y-2.5">
                <div className="aspect-[16/10] w-full rounded-xl bg-slate-200/80 dark:bg-slate-800" />
                <div className="h-3 w-28 rounded-full bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-full rounded-md bg-slate-200 dark:bg-slate-700" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
