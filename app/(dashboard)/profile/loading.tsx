import React from "react";

export default function ProfileLoading() {
  return (
    <div className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] pb-20 animate-pulse">
      <div className="h-14 border-b border-slate-200/80 dark:border-slate-800 px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="h-4 w-16 rounded bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-4 w-20 rounded bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-4 w-16 rounded bg-slate-200/70 dark:bg-slate-800" />
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <div className="h-8 w-20 rounded-xl bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-8 w-28 rounded-xl bg-slate-200/70 dark:bg-slate-800" />
        </div>
      </div>

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        <div className="pb-6 border-b border-slate-200/80 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-slate-200/70 dark:bg-slate-800 shrink-0" />
            <div className="space-y-2.5">
              <div className="h-7 w-52 rounded-lg bg-slate-200/70 dark:bg-slate-800" />
              <div className="h-4 w-64 rounded bg-slate-200/70 dark:bg-slate-800" />
              <div className="h-4 w-48 rounded bg-slate-200/70 dark:bg-slate-800" />
            </div>
          </div>
          <div className="lg:w-72 space-y-2">
            <div className="h-3.5 w-36 rounded bg-slate-200/70 dark:bg-slate-800" />
            <div className="h-2 w-full rounded-full bg-slate-200/70 dark:bg-slate-800" />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-3.5 w-24 rounded bg-slate-200/70 dark:bg-slate-800" />
              <div className="h-7 w-28 rounded bg-slate-200/70 dark:bg-slate-800" />
              <div className="h-3 w-32 rounded bg-slate-200/70 dark:bg-slate-800" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="h-60 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-28 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40"
                />
              ))}
            </div>
          </div>
          <div className="lg:col-span-4 space-y-6">
            <div className="h-48 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40" />
            <div className="h-56 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40" />
          </div>
        </div>
      </main>
    </div>
  );
}
