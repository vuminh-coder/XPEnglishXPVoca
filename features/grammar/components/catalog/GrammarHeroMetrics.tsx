"use client";

import React from "react";

export interface GrammarHeroMetricsProps {
  stats: {
    total: number;
    completed: number;
    progressPercent: number;
    accuracy: number;
    totalXp?: number;
    minutesStudied?: number;
  };
}

export function GrammarHeroMetrics({ stats }: GrammarHeroMetricsProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
      <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
        {stats.completed}/{stats.total} đã thuộc ({stats.progressPercent}%)
      </span>
      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
        ·
      </span>
      <span className="tabular-nums">
        Độ chính xác trung bình:{" "}
        <strong className="text-slate-900 dark:text-white">
          {stats.accuracy > 0 ? `${stats.accuracy}%` : "Chưa có"}
        </strong>
      </span>
    </div>
  );
}
