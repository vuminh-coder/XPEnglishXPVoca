"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GrammarTopicCardShimmer } from "../catalog/GrammarTopicCard";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  GRAMMAR_CATEGORY_META,
  GRAMMAR_CATEGORY_ORDER,
  GrammarCategorySlug,
} from "@/features/grammar/data/grammarCatalogTaxonomy";

const EDITORIAL_GRID_5_CLASS =
  "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6";

/**
 * Staggered skeleton cards inside an already-mounted Grammar category `<section>`.
 * Matches `EditorialCarouselRow` geometry (`1` card visible on 390px mobile carousel,
 * `5` cards visible on Desktop) while preserving 5 DOM tiles in `aspect-[16/10]`.
 */
export function GrammarSectionCardsSkeleton({
  rows = 8,
  from = 0,
  layout = "auto",
  srLabel = "Đang tải danh sách chuyên đề ngữ pháp",
}: {
  rows?: number;
  from?: number;
  layout?: "auto" | "carousel" | "grid";
  srLabel?: string;
}) {
  const safeRows = Math.min(Math.max(rows, 1), 10);
  const isCarouselShape = layout === "carousel" || (layout === "auto" && safeRows > 5);
  const count = isCarouselShape ? 5 : safeRows;

  return (
    <div role="status" aria-busy="true" className="min-w-0">
      <span className="sr-only">{srLabel}</span>
      <div className={isCarouselShape ? "relative py-1 -my-1" : "relative"}>
        <div className={EDITORIAL_GRID_5_CLASS}>
          {Array.from({ length: count }, (_, idx) => (
            <GrammarTopicCardShimmer
              key={idx}
              delayIndex={from + idx}
              className={isCarouselShape && idx > 0 ? "hidden sm:block" : ""}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Framed per-category skeleton section keeping the section title & subtitle visible immediately.
 */
export function GrammarCategorySectionSkeleton({
  slug,
  title,
  subtitle,
  rows = 8,
  from = 0,
  hasTopDivider = false,
  showViewAllPlaceholder = true,
}: {
  slug: GrammarCategorySlug;
  title: string;
  subtitle: string;
  rows?: number;
  from?: number;
  hasTopDivider?: boolean;
  showViewAllPlaceholder?: boolean;
}) {
  const meta = GRAMMAR_CATEGORY_META[slug];

  return (
    <section
      data-grammar-category={slug}
      className={
        hasTopDivider
          ? "pt-5 border-t border-slate-200/70 dark:border-slate-800/80 space-y-3.5 min-w-0"
          : "space-y-3.5 min-w-0"
      }
    >
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-bold text-main font-display tracking-tight">
              {title}
            </h2>
            <span aria-busy="true" className="inline-flex">
              <ShimmerText className="h-3.5 w-16 rounded" />
            </span>
          </div>
          <p className="text-xs text-sub mt-0.5 line-clamp-1">
            {subtitle || meta.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 opacity-45" aria-hidden="true">
          {showViewAllPlaceholder && (
            <span className="text-xs font-bold text-brand-text whitespace-nowrap inline-flex items-center gap-1 px-2 py-1">
              <span>Xem tất cả</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          )}
          <span className="text-xs font-mono font-semibold text-muted-theme mx-0.5 tabular-nums">
            1/4
          </span>
          <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
            <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
          </span>
          <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
            <ChevronRight className="w-4 h-4 stroke-[2.2]" />
          </span>
        </div>
      </div>

      <GrammarSectionCardsSkeleton rows={rows} from={from} layout="carousel" />
    </section>
  );
}

/**
 * Framed 3-row (`3 × 5 = 15` `aspect-[16/10]` tiles) catalog skeleton for `/study/grammar`.
 * Preserves section titles visible immediately and staggered `.skeleton-row` cards inside.
 */
export function GrammarRowsSkeleton() {
  return (
    <div className="space-y-7">
      {GRAMMAR_CATEGORY_ORDER.map((slug, idx) => {
        const meta = GRAMMAR_CATEGORY_META[slug];
        return (
          <GrammarCategorySectionSkeleton
            key={slug}
            slug={slug}
            title={meta.title}
            subtitle={meta.subtitle}
            rows={15}
            from={idx * 5}
            hasTopDivider={idx > 0}
            showViewAllPlaceholder={true}
          />
        );
      })}
    </div>
  );
}
