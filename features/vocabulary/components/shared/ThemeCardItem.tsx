"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getSemanticThemeIcon } from "../../utils/themeSemanticIcons";
import { getThemeCoverImage } from "../../utils/themeImageMapper";
import { getThemeLearnedCount } from "../../utils/themeProgressUtils";
import { useVocabularyStore } from "@/stores/vocabularyStore";

export interface ThemeCardItemData {
  id: string;
  name: string;
  nameEn: string;
  icon?: string;
  totalVocabs: number;
  difficulty: number;
}

export interface ThemeCardItemProps {
  theme: ThemeCardItemData;
  learnedCount?: number;
}

const DIFFICULTY_COVER_CONFIG: Record<
  number,
  { cefr: string; gradient: string }
> = {
  1: {
    cefr: "A1 – A2",
    gradient:
      "from-sky-50 via-blue-50/75 to-indigo-50/80 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/45",
  },
  2: {
    cefr: "B1 – B2",
    gradient:
      "from-amber-50/85 via-orange-50/45 to-stone-100/80 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/35",
  },
  3: {
    cefr: "C1 – C2",
    gradient:
      "from-violet-50/85 via-purple-50/45 to-slate-100/85 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950/40",
  },
};

export function ThemeCardItem({
  theme,
  learnedCount: propLearnedCount,
}: ThemeCardItemProps) {
  const learnedList = useVocabularyStore((s) => s.learned);
  const [imgError, setImgError] = useState(false);

  const resolvedLearnedCount = useMemo(() => {
    if (typeof propLearnedCount === "number") return propLearnedCount;
    return getThemeLearnedCount(theme.id, learnedList);
  }, [propLearnedCount, theme.id, learnedList]);

  const total = Math.max(1, theme.totalVocabs || 20);
  const percentage = Math.min(
    100,
    Math.round((resolvedLearnedCount / total) * 100)
  );
  const isCompleted = resolvedLearnedCount > 0 && percentage >= 100;
  const coverUrl = getThemeCoverImage(theme);
  const diffMeta =
    DIFFICULTY_COVER_CONFIG[theme.difficulty] || DIFFICULTY_COVER_CONFIG[2];

  return (
    <Link
      href={`/vocabulary/${theme.id}`}
      className="group block min-w-0 select-none rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffefb] dark:focus-visible:ring-offset-slate-950"
    >
      {/* Editorial 16:10 Cover */}
      <div
        className={`relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-gradient-to-br ${diffMeta.gradient} border transition-colors ${
          isCompleted
            ? "border-emerald-300/85 dark:border-emerald-800/70 group-hover:border-emerald-500/60"
            : "border-slate-200/85 dark:border-slate-800 group-hover:border-[#0059bb]/45 dark:group-hover:border-sky-500/45"
        }`}
      >
        {/* Clean fallback semantic icon visible before/if cover image fails */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-11 h-11 rounded-xl bg-white/95 dark:bg-slate-950/90 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center shadow-2xs">
            {getSemanticThemeIcon(theme)}
          </div>
        </div>

        {!imgError && coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverUrl}
            alt={theme.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="relative z-10 w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        )}

        {/* Minimal corner CEFR tag */}
        <span className="absolute bottom-2 left-2 z-20 px-2 py-0.5 rounded-md bg-white/92 dark:bg-slate-950/88 border border-slate-200/80 dark:border-slate-800 text-[10px] font-bold tracking-wide text-slate-700 dark:text-slate-200 tabular-nums">
          {diffMeta.cefr}
        </span>

        {/* Progress pill shown ONLY when user has learned words in this theme */}
        {resolvedLearnedCount > 0 && (
          <span
            className={`absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold tabular-nums ${
              isCompleted
                ? "bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300"
                : "bg-white/92 dark:bg-slate-950/88 border-slate-200/80 dark:border-slate-800 text-[#0059bb] dark:text-sky-300"
            }`}
          >
            {isCompleted && <CheckCircle2 className="w-3 h-3" />}
            <span>
              {resolvedLearnedCount}/{theme.totalVocabs} từ
            </span>
          </span>
        )}
      </div>

      {/* Unboxed Typography directly on warm canvas */}
      <div className="pt-2.5 space-y-0.5">
        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate tabular-nums">
          {theme.totalVocabs} từ vựng
          {resolvedLearnedCount > 0 ? ` · Đã thuộc ${percentage}%` : ""}
        </p>
        <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors line-clamp-1 leading-snug">
          {theme.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
          {theme.nameEn || "Vocabulary Topic"}
        </p>
      </div>
    </Link>
  );
}

export function ThemeCardItemShimmer() {
  return (
    <div className="select-none animate-pulse">
      <div className="aspect-[16/10] w-full rounded-xl bg-slate-200/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-800" />
      <div className="pt-2.5 space-y-1.5">
        <div className="h-3 w-24 rounded bg-slate-200/80 dark:bg-slate-800" />
        <div className="h-4 w-4/5 rounded bg-slate-200/85 dark:bg-slate-800" />
        <div className="h-3 w-2/3 rounded bg-slate-200/65 dark:bg-slate-800/70" />
      </div>
    </div>
  );
}
