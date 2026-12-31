"use client";

import React from "react";
import { BookOpen, GraduationCap } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import type { ReadingCategorySlug } from "@/features/reading/data/readingCatalogTaxonomy";

const READING_CATEGORY_ICON_MAP: Record<
  ReadingCategorySlug,
  React.ComponentType<{ className?: string }>
> = {
  basic: BookOpen,
  advanced: GraduationCap,
};

/**
 * Renders an unboxed inline icon for a Reading catalog shelf (`basic` vs `advanced`),
 * matching the section-header icon styling on `/study/listening-speaking`.
 */
export function ReadingCategoryIcon({
  slug,
  className = "w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-brand-text shrink-0",
}: {
  slug: ReadingCategorySlug;
  className?: string;
}) {
  const Icon = READING_CATEGORY_ICON_MAP[slug] ?? BookOpen;
  return <Icon className={className} aria-hidden="true" />;
}

/**
 * Shared left-side section heading (`icon + title + count/shimmer`) reused across
 * Reading shelves, loading skeletons, error fallbacks, and empty placeholders.
 */
export function ReadingCategoryHeading({
  slug,
  title,
  totalCount,
  isCountLoading = false,
}: {
  slug: ReadingCategorySlug;
  title: string;
  totalCount?: number;
  isCountLoading?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <ReadingCategoryIcon slug={slug} />
      <h2 className="text-base sm:text-lg font-bold text-main font-display tracking-tight truncate">
        {title}
      </h2>
      {typeof totalCount === "number" ? (
        <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums shrink-0">
          ({totalCount})
        </span>
      ) : isCountLoading ? (
        <ShimmerBox className="h-3.5 w-8 rounded shrink-0" />
      ) : null}
    </div>
  );
}
