"use client";

import React from "react";
import { Headphones, GraduationCap, Mic } from "lucide-react";
import type { ExamCategorySlug } from "@/features/exam-prep/data/examCatalogTaxonomy";

const EXAM_CATEGORY_ICON_MAP: Record<
  ExamCategorySlug,
  React.ComponentType<{ className?: string }>
> = {
  "toeic-lr": Headphones,
  "ielts-academic": GraduationCap,
  "speaking-writing": Mic,
};

/**
 * Unboxed inline icon for each Exam Prep shelf, matching the section-header
 * icon treatment on `/study/listening-speaking` and `/study/reading`.
 */
export function ExamCategoryIcon({
  slug,
  className = "w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-brand-text shrink-0",
}: {
  slug: ExamCategorySlug;
  className?: string;
}) {
  const Icon = EXAM_CATEGORY_ICON_MAP[slug] ?? Headphones;
  return <Icon className={className} aria-hidden="true" />;
}

/**
 * Shared left-side section heading fragment (`icon + title + optional total count`)
 * reused across Exam Prep shelves and `ExamCategorySectionSkeleton`.
 */
export function ExamCategoryHeading({
  slug,
  title,
  totalCount,
}: {
  slug: ExamCategorySlug;
  title: string;
  totalCount?: number;
}) {
  return (
    <>
      <ExamCategoryIcon slug={slug} />
      <h2 className="text-base sm:text-lg font-extrabold text-main font-display tracking-tight truncate">
        {title}
      </h2>
      {typeof totalCount === "number" && (
        <span className="text-xs font-mono font-semibold text-muted-theme tabular-nums shrink-0">
          ({totalCount})
        </span>
      )}
    </>
  );
}
