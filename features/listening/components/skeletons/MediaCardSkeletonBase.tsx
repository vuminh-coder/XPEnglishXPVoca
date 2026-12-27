"use client";

import React from "react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  EDITORIAL_GRID_5_CLASS,
  EDITORIAL_PAGE_SIZE,
} from "../EditorialMediaCatalog";

/**
 * Shared pixel-exact 16:10 editorial tile skeleton base used by both
 * Video (`includeFooter: true`) and Audio (`includeFooter: false`) sections.
 * Matches `EditorialMediaTile` (`titleClassName="min-h-[2.75em]"`) at 390px and 1440px.
 */
export function MediaCardSkeletonBase({
  delayIndex = 0,
  includeFooter = false,
  className = "",
}: {
  delayIndex?: number;
  includeFooter?: boolean;
  className?: string;
}) {
  const delayMs = Math.min(Math.max(0, delayIndex), 12) * 60;

  return (
    <div
      aria-hidden="true"
      className={`skeleton-row flex flex-col w-full h-full select-none min-w-0 ${className}`}
      style={{ "--d": `${delayMs}ms` } as React.CSSProperties}
    >
      <ShimmerBox className="w-full aspect-[16/10] rounded-xl shrink-0" />

      <div className="pt-2.5 flex-1 flex flex-col justify-between gap-1.5 min-w-0">
        <div className="space-y-1 min-w-0">
          {/* Metadata row height parity */}
          <div className="relative flex items-center text-[0.71875rem] sm:text-xs font-medium">
            <span className="invisible select-none">&nbsp;</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center"
            >
              <ShimmerBox className="h-3 w-28 rounded-full" />
            </span>
          </div>

          {/* 2-line title slot height parity (`2 * 1.375em = 2.75em`) */}
          <div className="min-h-[2.75em] text-[0.84375rem] sm:text-sm font-bold font-sans leading-snug">
            <div className="relative">
              <span className="invisible select-none">&nbsp;</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center"
              >
                <ShimmerBox className="h-3.5 w-full rounded-md" />
              </span>
            </div>
            <div className="relative">
              <span className="invisible select-none">&nbsp;</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center"
              >
                <ShimmerBox className="h-3.5 w-4/5 rounded-md opacity-75" />
              </span>
            </div>
          </div>
        </div>

        {/* Count line height parity */}
        <div className="relative text-[0.71875rem] sm:text-xs font-medium">
          <span className="invisible select-none">&nbsp;</span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 flex items-center"
          >
            <ShimmerBox className="h-3 w-20 rounded-full opacity-75" />
          </span>
        </div>
      </div>

      {includeFooter && (
        <div className="pt-1 flex items-center justify-between gap-2 min-w-0">
          <div className="relative flex items-center text-[0.6875rem] font-semibold py-0.5 leading-normal">
            <span className="invisible select-none">&nbsp;</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 flex items-center"
            >
              <ShimmerBox className="h-3 w-20 rounded-full bg-brand/20" />
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Shared staggered grid / carousel skeleton list inside an already-mounted section header.
 */
export function MediaSectionCardsSkeleton({
  rows,
  from = 0,
  includeFooter = false,
  srLabel,
}: {
  rows: number;
  from?: number;
  includeFooter?: boolean;
  srLabel: string;
}) {
  const safeRows = Math.min(Math.max(rows, 1), 15);
  const isCarouselShape = safeRows > EDITORIAL_PAGE_SIZE;
  const visibleCount = isCarouselShape ? EDITORIAL_PAGE_SIZE : safeRows;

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
          <MediaCardSkeletonBase
            key={idx}
            delayIndex={from + idx}
            includeFooter={includeFooter}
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
