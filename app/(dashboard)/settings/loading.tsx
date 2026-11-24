import React from "react";

export default function SettingsLoading() {
  return (
    <div className="min-h-screen bg-[#fffefb] dark:bg-[#05070b] pb-20 animate-pulse">
      <div className="h-14 border-b border-slate-200/80 dark:border-slate-800 px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="h-4 w-16 rounded bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-4 w-20 rounded bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-4 w-16 rounded bg-slate-200/70 dark:bg-slate-800" />
        </div>
        <div className="h-8 w-28 rounded-xl bg-slate-200/70 dark:bg-slate-800 hidden sm:block" />
      </div>

      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        <div className="pb-5 border-b border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="h-7 w-72 rounded-lg bg-slate-200/70 dark:bg-slate-800" />
          <div className="h-4 w-96 rounded bg-slate-200/70 dark:bg-slate-800" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="h-56 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
            <div className="h-44 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
          </div>
          <div className="lg:col-span-5 space-y-6">
            <div className="h-52 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
            <div className="h-40 rounded-xl bg-slate-100/70 dark:bg-slate-900/40" />
          </div>
        </div>
      </main>
    </div>
  );
}
