"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { getDefaultAudioTopicsForMode } from "@/features/listening/data/audioCatalogTaxonomy";
import { AudioTopicIcon } from "../AudioTopicIcon";
import { EDITORIAL_PAGE_SIZE } from "../EditorialMediaCatalog";
import {
  MediaCardSkeletonBase,
  MediaSectionCardsSkeleton,
} from "./MediaCardSkeletonBase";

export function AudioTopicCardSkeleton({
  delayIndex = 0,
  className = "",
}: {
  delayIndex?: number;
  className?: string;
}) {
  return (
    <MediaCardSkeletonBase
      delayIndex={delayIndex}
      includeFooter={false}
      className={className}
    />
  );
}

/**
 * Staggered Audio skeleton cards inside an unboxed topic `<section>`.
 */
export function AudioTopicSectionSkeleton({
  rows,
  from = 0,
}: {
  rows: number;
  from?: number;
}) {
  return (
    <MediaSectionCardsSkeleton
      rows={rows}
      from={from}
      includeFooter={false}
      srLabel="Đang tải danh sách bài audio"
    />
  );
}

/**
 * Unboxed 8-section Audio catalog skeleton for `loading.tsx` / `<Suspense>`:
 * keeps all 8 topic titles visible immediately in strict Dictation/Shadowing order.
 */
export function AudioCatalogSectionsSkeleton({
  practiceMode = "dictation",
}: {
  practiceMode?: "dictation" | "shadowing";
}) {
  const topics = getDefaultAudioTopicsForMode(practiceMode);
  return (
    <div className="space-y-9">
      {topics.map((topic, idx) => {
        const expectedRows = Math.min(Math.max(topic.lessonsCount || 5, 1), 15);
        const from = idx * 2;
        const usesCarousel = expectedRows > EDITORIAL_PAGE_SIZE;

        return (
          <section
            key={topic.slug}
            data-audio-topic={topic.slug}
            className="space-y-3.5 min-w-0"
          >
            <div className="flex items-center justify-between gap-2 sm:gap-4 min-h-8">
              <div className="flex items-center gap-2 min-w-0">
                <AudioTopicIcon
                  slug={topic.slug}
                  className="w-4 h-4 sm:w-[1.125rem] sm:h-[1.125rem] text-brand-text shrink-0"
                />
                <h2 className="text-base sm:text-lg font-bold text-main tracking-tight truncate">
                  {topic.name}
                </h2>
                <ShimmerBox className="h-3.5 w-8 rounded shrink-0" />
              </div>

              {usesCarousel && (
                <div className="flex items-center gap-1.5 shrink-0 opacity-40" aria-hidden="true">
                  <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                    <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
                  </span>
                  <span className="w-8 h-8 rounded-full border border-theme bg-surface text-sub flex items-center justify-center">
                    <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                  </span>
                </div>
              )}
            </div>

            <AudioTopicSectionSkeleton rows={expectedRows} from={from} />
          </section>
        );
      })}
    </div>
  );
}
