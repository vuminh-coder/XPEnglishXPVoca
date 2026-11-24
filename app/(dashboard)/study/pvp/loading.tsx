import React from "react";

export default function PvpLoading() {
  return (
    <div className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] pb-20 animate-pulse">
      <div className="h-14 border-b border-slate-200/80 dark:border-slate-800 px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="h-4 w-20 rounded bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-4 w-28 rounded bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-4 w-20 rounded bg-slate-200/70 dark:bg-slate-800" />
        </div>
        <div className="h-8 w-28 rounded-lg bg-slate-200/70 dark:bg-slate-800 hidden sm:block" />
      </div>

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        <div className="pb-6 border-b border-slate-200/80 dark:border-slate-800 space-y-4">
          <div className="h-8 w-72 rounded-lg bg-slate-200/80 dark:bg-slate-800" />
          <div className="h-4 w-96 max-w-full rounded bg-slate-200/70 dark:bg-slate-800" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="h-3 w-20 rounded bg-slate-200/70 dark:bg-slate-800" />
                <div className="h-7 w-16 rounded bg-slate-200/80 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="h-10 w-64 border-b border-slate-200/80 dark:border-slate-800" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-28 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40"
                />
              ))}
            </div>
            <div className="h-12 w-full rounded-xl bg-[#0059bb]/30" />
          </div>
          <div className="lg:col-span-5 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-11 border-b border-slate-200/70 dark:border-slate-800 bg-slate-100/40 dark:bg-slate-900/30"
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
