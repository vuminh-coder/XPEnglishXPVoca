"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getSemanticThemeIcon } from "../../utils/themeSemanticIcons";
import { getThemeCoverImage } from "../../utils/themeImageMapper";
import { getThemeLearnedCount } from "../../utils/themeProgressUtils";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";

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
  href?: string;
  cefrLabel?: string;
  showProgress?: boolean;
  imageLoading?: "eager" | "lazy";
  imageFetchPriority?: "high" | "low" | "auto";
}

const EMPTY_LEARNED_LIST: never[] = [];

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
  href,
  cefrLabel,
  showProgress = true,
  imageLoading,
  imageFetchPriority,
}: ThemeCardItemProps) {
  const learnedList = useVocabularyStore((s) =>
    !showProgress || typeof propLearnedCount === "number" ? EMPTY_LEARNED_LIST : s.learned
  );
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const resolvedLearnedCount = useMemo(() => {
    if (!showProgress) return 0;
    if (typeof propLearnedCount === "number") return propLearnedCount;
    return getThemeLearnedCount(theme.id, learnedList);
  }, [showProgress, propLearnedCount, theme.id, learnedList]);

  const total = Math.max(1, theme.totalVocabs || 20);
  const percentage = Math.min(
    100,
    Math.round((resolvedLearnedCount / total) * 100)
  );
  const isCompleted = resolvedLearnedCount > 0 && percentage >= 100;
  const coverUrl = getThemeCoverImage(theme);

  useEffect(() => {
    setImgError(false);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setImgLoaded(true);
    } else {
      setImgLoaded(false);
    }
  }, [coverUrl]);
  const diffMeta =
    DIFFICULTY_COVER_CONFIG[theme.difficulty] || DIFFICULTY_COVER_CONFIG[2];

  return (
    <Link
      href={href || `/vocabulary/${theme.id}`}
      className="group block min-w-0 select-none rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
    >
      {/* Editorial 16:10 Cover */}
      <div
        data-testid="vocab-card-thumb"
        className={`relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-gradient-to-br ${diffMeta.gradient} border transition-colors ${
          isCompleted
            ? "border-emerald-300/85 dark:border-emerald-800/70 group-hover:border-emerald-500/60"
            : "border-theme group-hover:border-brand/50"
        }`}
      >
        {/* Clean fallback semantic icon visible before/if cover image fails */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-11 h-11 rounded-xl bg-surface/95 border border-theme flex items-center justify-center shadow-2xs">
            {getSemanticThemeIcon(theme)}
          </div>
        </div>

        {!imgError && coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            ref={imgRef}
            src={coverUrl}
            alt={theme.name}
            width={640}
            height={400}
            loading={imageLoading}
            decoding="async"
            fetchPriority={imageFetchPriority}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`relative z-10 w-full h-full object-cover transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover:scale-[1.03] ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Minimal corner CEFR tag */}
        <span className="absolute bottom-2 left-2 z-20 px-2.5 py-0.5 rounded-full bg-surface/92 border border-theme text-[0.625rem] font-bold tracking-wide text-sub tabular-nums">
          {cefrLabel || diffMeta.cefr}
        </span>

        {/* Progress pill shown ONLY when user auth is resolved and has learned words in this theme */}
        {showProgress && resolvedLearnedCount > 0 && (
          <span
            className={`absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[0.625rem] font-bold tabular-nums ${
              isCompleted
                ? "bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800/80 text-emerald-700 dark:text-emerald-300"
                : "bg-surface/92 border-theme text-brand-text"
            }`}
          >
            {isCompleted && <CheckCircle2 className="w-3 h-3" />}
            <span>
              {resolvedLearnedCount}/{theme.totalVocabs} từ
            </span>
          </span>
        )}
      </div>

      {/* Unboxed Typography directly on warm canvas (height-locked with ThemeCardItemShimmer) */}
      <div className="pt-2.5 space-y-0.5">
        <p className="text-[0.6875rem] leading-4 font-semibold text-sub truncate tabular-nums">
          {theme.totalVocabs} từ vựng
          {showProgress && resolvedLearnedCount > 0 ? ` · Đã thuộc ${percentage}%` : ""}
        </p>
        <h3 className="text-sm sm:text-[0.9375rem] leading-[1.25rem] sm:leading-[1.3125rem] min-h-[2.5rem] sm:min-h-[1.3125rem] font-bold text-main group-hover:text-brand-text transition-colors line-clamp-2 sm:line-clamp-1">
          {theme.name}
        </h3>
        <p className="text-xs leading-4 text-sub line-clamp-1">
          {theme.nameEn || "Vocabulary Topic"}
        </p>
      </div>
    </Link>
  );
}

export function ThemeCardItemShimmer({
  delayMs = 0,
  className = "",
}: {
  delayMs?: number;
  className?: string;
}) {
  return (
    <div
      data-testid="vocab-card-skeleton"
      aria-hidden="true"
      className={`skeleton-row select-none min-w-0 ${className}`}
      style={{ "--d": `${delayMs}ms` } as React.CSSProperties}
    >
      <ShimmerBox className="aspect-[16/10] w-full rounded-xl border border-transparent" />
      <div className="pt-2.5 space-y-0.5">
        <div className="h-4 flex items-center">
          <ShimmerText className="h-3 w-24 rounded" />
        </div>
        <div className="min-h-[2.5rem] sm:min-h-[1.3125rem] flex flex-col justify-center gap-1">
          <ShimmerText className="h-3.5 w-4/5 rounded" />
          <ShimmerText className="h-3.5 w-3/5 rounded sm:hidden" />
        </div>
        <div className="h-4 flex items-center">
          <ShimmerText className="h-3 w-2/3 rounded opacity-75" />
        </div>
      </div>
    </div>
  );
}
