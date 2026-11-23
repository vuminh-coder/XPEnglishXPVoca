"use client";

import React from "react";
import Link from "next/link";

export interface VocabularyStatsBarProps {
  levelMode: "basic" | "advanced";
  basicCount: number;
  advancedCount: number;
  learnedWordsCount?: number;
}

export function VocabularyStatsBar({
  levelMode,
  basicCount,
  advancedCount,
  learnedWordsCount = 0,
}: VocabularyStatsBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
      <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
        {levelMode === "basic"
          ? `${basicCount} chủ đề A1–A2`
          : `${advancedCount} chủ đề B1–C2`}
      </span>
      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
        ·
      </span>
      <span className="tabular-nums">
        Đã thuộc{" "}
        <strong className="text-slate-900 dark:text-white">
          {learnedWordsCount} từ
        </strong>
      </span>
      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
        ·
      </span>
      <Link
        href="/study/practice"
        className="font-semibold text-[#0059bb] dark:text-sky-400 hover:underline"
      >
        Ôn tập SRS
      </Link>
    </div>
  );
}
