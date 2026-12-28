"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getGrammarTopicIcon } from "../GrammarTopicIcon";
import { getGrammarCoverImage } from "../../utils/grammarImageMapper";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";
import type { GrammarTopic, GrammarLevel } from "../../types/grammarTypes";

export interface GrammarTopicCardProps {
  topic: GrammarTopic;
  index?: number;
  status?: {
    completed?: boolean;
    inProgress?: boolean;
    score?: number;
  };
  showProgress?: boolean;
  compact?: boolean;
}

const LEVEL_COVER_CONFIG: Record<
  GrammarLevel,
  { cefr: string; gradient: string; accentBorder: string }
> = {
  basic: {
    cefr: "A1 – A2",
    gradient:
      "from-sky-50/95 via-blue-50/60 to-indigo-50/75 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/45",
    accentBorder: "border-theme group-hover:border-brand-subtle",
  },
  intermediate: {
    cefr: "B1 – B2",
    gradient:
      "from-amber-50/85 via-orange-50/45 to-stone-100/75 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/35",
    accentBorder: "border-theme group-hover:border-brand-subtle",
  },
  advanced: {
    cefr: "C1",
    gradient:
      "from-violet-50/85 via-purple-50/45 to-slate-100/80 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950/40",
    accentBorder: "border-theme group-hover:border-brand-subtle",
  },
};

export function GrammarTopicCard({
  topic,
  status,
  showProgress = true,
}: GrammarTopicCardProps) {
  const cover = LEVEL_COVER_CONFIG[topic.level];
  const isCompleted = Boolean(showProgress && status?.completed);
  const isInProgress = Boolean(showProgress && !isCompleted && status?.inProgress);
  const coverUrl = getGrammarCoverImage(topic);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgError = failedSrc === coverUrl;

  return (
    <Link
      href={`/study/grammar/${topic.id}`}
      className="group block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
    >
      {/* Editorial 16:10 Local .png Cover */}
      <div
        data-testid="grammar-card-thumb"
        className={`relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-gradient-to-br ${cover.gradient} border transition-colors ${
          isCompleted
            ? "border-emerald-300/80 dark:border-emerald-800/70 group-hover:border-emerald-500/60"
            : cover.accentBorder
        }`}
      >
        {/* Instant semantic fallback icon behind/on error */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-11 h-11 rounded-xl bg-surface/95 border border-theme flex items-center justify-center shadow-2xs">
            {getGrammarTopicIcon(topic.id)}
          </div>
        </div>

        {!imgError && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverUrl}
            alt={topic.name}
            width={640}
            height={400}
            loading="lazy"
            decoding="async"
            onError={() => setFailedSrc(coverUrl)}
            className="relative z-10 w-full h-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:group-hover:scale-[1.03]"
          />
        )}

        {/* Subtle bottom contrast scrim for readable CEFR pill over any photograph */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-15 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent"
        />

        {/* Minimal bottom-left CEFR level tag */}
        <span className="absolute bottom-2 left-2 z-20 px-2.5 py-0.5 rounded-full bg-surface/92 border border-theme text-xs sm:text-[0.625rem] font-bold tracking-wide text-sub tabular-nums">
          {cover.cefr}
        </span>

        {/* Top-right status badge only when learned/in progress */}
        {isCompleted && (
          <span className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50/95 dark:bg-emerald-950/85 border border-emerald-200/90 dark:border-emerald-800/70 text-xs sm:text-[0.625rem] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
            <CheckCircle2 className="w-3 h-3" />
            <span>{status?.score ? `${status.score}%` : "Đã thuộc"}</span>
          </span>
        )}
        {isInProgress && (
          <span className="absolute top-2 right-2 z-20 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brand-tint border border-brand-subtle text-xs sm:text-[0.625rem] font-bold text-brand-text tabular-nums">
            <span>Đang học {status?.score ? `· ${status.score}%` : ""}</span>
          </span>
        )}
      </div>

      {/* Unboxed Typography directly on warm canvas (height-parity with GrammarTopicCardShimmer) */}
      <div className="pt-2.5 space-y-0.5">
        <p className="text-xs sm:text-[0.6875rem] font-semibold text-sub truncate">
          {topic.focus} · 5 câu
        </p>
        <h3 className="text-sm sm:text-[0.9375rem] font-bold text-main group-hover:text-brand-text transition-colors line-clamp-2 min-h-[2.75em] leading-snug">
          {topic.name}
        </h3>
        <p className="text-xs text-sub line-clamp-1">
          {topic.nameEn}
        </p>
      </div>
    </Link>
  );
}

/**
 * Pixel-exact single Grammar card skeleton matching `GrammarTopicCard` at both 390px and 1440px.
 */
export function GrammarTopicCardShimmer({
  delayIndex = 0,
  className = "",
}: {
  delayIndex?: number;
  className?: string;
}) {
  const delayMs = Math.min(Math.max(0, delayIndex), 12) * 60;

  return (
    <div
      data-testid="grammar-card-skeleton"
      aria-hidden="true"
      className={`skeleton-row select-none min-w-0 ${className}`}
      style={{ "--d": `${delayMs}ms` } as React.CSSProperties}
    >
      <ShimmerBox className="aspect-[16/10] w-full rounded-xl border border-transparent" />
      <div className="pt-2.5 space-y-0.5">
        {/* Focus line parity (`text-xs sm:text-[0.6875rem]`) */}
        <div className="relative text-xs sm:text-[0.6875rem] font-semibold">
          <span className="invisible select-none">&nbsp;</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center"
          >
            <ShimmerText className="h-3 w-28" />
          </span>
        </div>

        {/* 2-line title slot parity (`min-h-[2.75em]`, `leading-snug`) */}
        <div className="text-sm sm:text-[0.9375rem] font-bold leading-snug min-h-[2.75em]">
          <div className="relative">
            <span className="invisible select-none">&nbsp;</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center"
            >
              <ShimmerText className="h-3.5 w-11/12" />
            </span>
          </div>
          <div className="relative">
            <span className="invisible select-none">&nbsp;</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center"
            >
              <ShimmerText className="h-3.5 w-3/4 opacity-80" />
            </span>
          </div>
        </div>

        {/* English subtitle line parity (`text-xs`) */}
        <div className="relative text-xs">
          <span className="invisible select-none">&nbsp;</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center"
          >
            <ShimmerText className="h-3 w-2/3 opacity-75" />
          </span>
        </div>
      </div>
    </div>
  );
}
