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
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-sub">
      <span className="font-semibold text-main tabular-nums">
        {levelMode === "basic"
          ? `${basicCount} chủ đề A1–A2`
          : `${advancedCount} chủ đề B1–C2`}
      </span>
      <span aria-hidden="true" className="text-muted-theme/40">
        ·
      </span>
      <span className="tabular-nums">
        Đã thuộc{" "}
        <strong className="text-main">
          {learnedWordsCount} từ
        </strong>
      </span>
      <span aria-hidden="true" className="text-muted-theme/40">
        ·
      </span>
      <Link
        href="/study/practice"
        className="font-semibold text-brand-text hover:underline"
      >
        Ôn tập SRS
      </Link>
    </div>
  );
}
