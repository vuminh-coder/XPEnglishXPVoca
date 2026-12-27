"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  EXAM_CATEGORY_META,
  EXAM_CATEGORY_ORDER,
} from "@/features/exam-prep/data/examCatalogTaxonomy";

const EDITORIAL_GRID_5_CLASS =
  "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6";

/**
 * Pixel-exact single Exam card skeleton matching `ExamPaperCard` at both 390px and 1440px.
 */
export function ExamPaperCardShimmer({
  delayIndex = 0,
  className = "",
}: {
  delayIndex?: number;
  className?: string;
}) {
  const delayMs = Math.min(Math.max(0, delayIndex), 12) * 60;

  return (
    <div
      data-testid="exam-card-skeleton"
      aria-hidden="true"
      className={`skeleton-row flex flex-col gap-2.5 select-none min-w-0 ${className}`}
      style={{ "--d": `${delayMs}ms` } as React.CSSProperties}
    >
      <ShimmerBox className="aspect-[16/10] w-full rounded-[18px] border border-theme shrink-0" />
      <div className="space-y-1 px-0.5 min-w-0">
        {/* Top meta line height parity (`text-xs` leading 16px) */}
        <div className="relative flex items-center justify-between gap-2 text-xs font-medium">
          <span className="invisible select-none">&nbsp;</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center justify-between gap-2"
          >
            <ShimmerBox className="h-3 w-20 rounded-full" />
            <ShimmerCircle className="w-3.5 h-3.5" />
          </span>
        </div>

        {/* 2-line title slot height parity (`min-h-[2.75em]`, `text-[0.90625rem] sm:text-[0.9375rem] leading-snug`) */}
        <div className="text-[0.90625rem] sm:text-[0.9375rem] font-bold leading-snug min-h-[2.75em]">
          <div className="relative">
            <span className="invisible select-none">&nbsp;</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center"
            >
              <ShimmerBox className="h-3.5 w-11/12 rounded-md" />
            </span>
          </div>
          <div className="relative">
            <span className="invisible select-none">&nbsp;</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center"
            >
              <ShimmerBox className="h-3.5 w-3/4 rounded-md opacity-75" />
            </span>
          </div>
        </div>

        {/* Bottom row height parity (`text-[0.6875rem] sm:text-xs pt-0.5`) */}
        <div className="relative flex items-center justify-between gap-1.5 text-[0.6875rem] sm:text-xs pt-0.5">
          <span className="invisible select-none">&nbsp;</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 right-0 pt-0.5 flex items-center justify-between gap-2"
          >
            <ShimmerBox className="h-3 w-24 rounded-full opacity-75" />
            <ShimmerBox className="h-3 w-12 rounded-full opacity-75" />
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Staggered skeleton cards inside an already-mounted Exam category `<section>`.
 */
export function ExamSectionCardsSkeleton({
  rows = 8,
  from = 0,
  layout = "auto",
  srLabel = "Đang tải danh sách bộ đề thi",
}: {
  rows?: number;
  from?: number;
  layout?: "auto" | "carousel" | "grid";
  srLabel?: string;
}) {
  const safeRows = Math.min(Math.max(rows, 1), 10);
  const isCarouselShape = layout === "carousel" || (layout === "auto" && safeRows > 5);
  const visibleCount = isCarouselShape ? 5 : safeRows;

  return (
    <div role="status" aria-busy="true" className="min-w-0">
      <span className="sr-only">{srLabel}</span>
      <div
        className={
          isCarouselShape
            ? "flex items-start sm:items-stretch gap-4 sm:gap-5 sm:grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 sm:gap-4 xl:gap-5 py-1 -my-1"
            : EDITORIAL_GRID_5_CLASS
        }
      >
        {Array.from({ length: visibleCount }, (_, idx) => (
          <ExamPaperCardShimmer
            key={idx}
            delayIndex={from + idx}
            className={
              isCarouselShape
                ? `w-full min-w-full shrink-0 sm:w-auto sm:min-w-0 sm:shrink ${
                    idx > 0 ? "hidden sm:flex" : ""
                  }`
                : ""
            }
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Framed unboxed Exam category section skeleton preserving badge, title, and carousel chevron space.
 */
export function ExamCategorySectionSkeleton({
  slug,
  badge,
  badgeClass,
  title,
  rows = 8,
  from = 0,
  showViewAllPlaceholder = false,
}: {
  slug: string;
  badge: string;
  badgeClass: string;
  title: string;
  rows?: number;
  from?: number;
  showViewAllPlaceholder?: boolean;
}) {
  const usesCarousel = rows > 5;

  return (
    <section
      data-exam-category={slug}
      className="space-y-3.5 border-0 bg-transparent min-w-0"
    >
      <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <span
            className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-bold font-sans uppercase tracking-wide border shrink-0 ${badgeClass}`}
          >
            {badge}
          </span>
          <h2 className="text-[0.9375rem] sm:text-lg font-extrabold text-main font-display truncate">
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {showViewAllPlaceholder && (
            <ShimmerBox className="h-6 w-20 rounded-full opacity-50" />
          )}
          {usesCarousel && (
            <div className="flex items-center gap-1.5 shrink-0 opacity-40" aria-hidden="true">
              <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                <ChevronLeft className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              </span>
              <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                <ChevronRight className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
              </span>
            </div>
          )}
        </div>
      </div>

      <ExamSectionCardsSkeleton
        rows={rows}
        from={from}
        layout={usesCarousel ? "carousel" : "grid"}
        srLabel={`Đang tải mục ${title}`}
      />
    </section>
  );
}

/**
 * Framed 3-row 5-column carousel shelf skeleton (`loading.tsx`) for `/study/exam-prep`.
 * Keeps section badges, row titles, and circular carousel controls visible immediately.
 */
export function ExamCategoryRowsSkeleton() {
  return (
    <div className="space-y-6 sm:space-y-7 pt-1">
      {EXAM_CATEGORY_ORDER.map((slug, idx) => {
        const meta = EXAM_CATEGORY_META[slug];
        return (
          <ExamCategorySectionSkeleton
            key={slug}
            slug={slug}
            badge={meta.badge}
            badgeClass={meta.badgeClass}
            title={meta.title}
            rows={15}
            from={idx * 5}
            showViewAllPlaceholder={slug === "ielts-academic"}
          />
        );
      })}
    </div>
  );
}
