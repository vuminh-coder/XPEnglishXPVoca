"use client";
import React from "react";

export default function HomeLoading() {
  return (
    <div
      className="min-h-[100dvh] flex flex-col justify-between bg-[#fffefb] dark:bg-[#05070b] text-slate-900 dark:text-slate-100 overflow-x-hidden select-none animate-pulse font-sans"
      aria-busy="true"
      aria-label="Đang tải trang chủ..."
    >
      {/* Minimal Navbar Skeleton */}
      <header className="fixed top-0 left-0 right-0 w-full h-14 border-b border-slate-200/80 dark:border-slate-800 flex items-center z-50 bg-[#fffefb]/90 dark:bg-[#05070b]/90">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
          <div className="h-6 w-36 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="hidden md:flex items-center gap-6">
            <div className="h-4 w-24 rounded bg-slate-200/70 dark:bg-slate-800/70" />
            <div className="h-4 w-20 rounded bg-slate-200/70 dark:bg-slate-800/70" />
            <div className="h-4 w-24 rounded bg-slate-200/70 dark:bg-slate-800/70" />
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="h-4 w-16 rounded bg-slate-200/70 dark:bg-slate-800/70" />
            <div className="h-8.5 w-24 rounded-lg bg-blue-500/20 dark:bg-sky-500/20" />
          </div>
          <div className="md:hidden w-9 h-9 rounded-lg bg-slate-200 dark:bg-slate-800" />
        </div>
      </header>

      {/* Band 1: Hero Skeleton */}
      <section className="pt-22 pb-10 md:pt-26 md:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3.5">
              <div className="h-3.5 w-52 rounded bg-blue-500/20 dark:bg-sky-500/20" />
              <div className="space-y-2">
                <div className="h-10 w-4/5 rounded-xl bg-slate-200 dark:bg-slate-800" />
                <div className="h-10 w-3/5 rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
              </div>
              <div className="space-y-1.5 max-w-xl">
                <div className="h-4 w-full rounded bg-slate-200/80 dark:bg-slate-800/80" />
                <div className="h-4 w-4/5 rounded bg-slate-200/70 dark:bg-slate-800/70" />
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="h-10.5 w-40 rounded-xl bg-[#0059bb]/30 dark:bg-sky-500/30" />
              <div className="h-4 w-28 rounded bg-slate-200/80 dark:bg-slate-800/80" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-slate-200/80 dark:border-slate-800">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-1.5">
                  <div className="h-7 w-16 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-24 rounded bg-slate-200/70 dark:bg-slate-800/70" />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 w-full">
            <div className="w-full rounded-3xl bg-sky-50/70 dark:bg-slate-900/60 p-6 sm:p-7 space-y-5">
              <div className="h-6 w-48 rounded-full bg-slate-200/80 dark:bg-slate-800" />
              <div className="h-16 w-48 rounded bg-slate-200/80 dark:bg-slate-800" />
              <div className="h-14 rounded bg-slate-100 dark:bg-slate-800/60" />
              <div className="h-4 w-full rounded-full bg-slate-200/70 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Unboxed Editorial Ecosystem Skeleton */}
      <section className="py-10 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full border-t border-slate-200/80 dark:border-slate-800 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80 dark:border-slate-800">
          <div className="lg:col-span-6 h-40 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
          <div className="lg:col-span-6 h-40 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="h-28 rounded-xl bg-slate-100/60 dark:bg-slate-900/40" />
          ))}
        </div>
      </section>

      {/* Band 3: Footer Skeleton */}
      <footer className="w-full mt-auto border-t border-slate-200/80 dark:border-slate-800 py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="h-10 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          <div className="h-5 w-full rounded bg-slate-100 dark:bg-slate-800/60" />
        </div>
      </footer>
    </div>
  );
}
