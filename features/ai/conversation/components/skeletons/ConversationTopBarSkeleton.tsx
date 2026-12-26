"use client";

import React from "react";
import {
  Bot,
  CheckCircle2,
  History,
  Search,
  SlidersHorizontal,
  Target,
  Volume2,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed static top bars (Desktop + Mobile) for `/ai/conversation`.
 * Outer search pill border, hairline dividers, static labels, and primary CTA remain mounted immediately;
 * only dynamic topic/persona/difficulty values shimmer inside.
 */
export function ConversationTopBarSkeleton() {
  return (
    <>
      {/* Desktop Unified Top Bar (>= 1024px) */}
      <div
        aria-busy="true"
        className="hidden lg:flex relative z-30 border-b border-theme px-3 xl:px-6 py-2.5 items-center justify-between gap-2 shrink-0 bg-surface"
      >
        <div className="flex items-center gap-1 xl:gap-1.5 flex-1 min-w-0">
          <div className="relative flex items-center gap-1.5 flex-1 min-w-0 max-w-[22rem] h-9 px-3.5 rounded-full bg-surface-input border border-theme">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sub whitespace-nowrap shrink-0">
              <Search className="w-3.5 h-3.5 text-brand-text shrink-0" aria-hidden="true" />
              <span>Chủ đề:</span>
            </span>
            <ShimmerBox className="h-3.5 w-32 rounded" />
          </div>

          <span className="h-4 w-px bg-[var(--xp-border)] mx-0.5 shrink-0" aria-hidden="true" />

          <div className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 shrink-0">
            <Bot className="w-3.5 h-3.5 text-brand-text shrink-0" aria-hidden="true" />
            <ShimmerBox className="h-3.5 w-11 rounded" />
          </div>

          <div className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 shrink-0">
            <SlidersHorizontal className="w-3 h-3 text-muted-theme shrink-0" aria-hidden="true" />
            <ShimmerBox className="h-3.5 w-8 rounded" />
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text whitespace-nowrap">
            <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Bật âm</span>
          </div>

          <div className="h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-xs font-semibold text-sub whitespace-nowrap">
            <History className="w-3.5 h-3.5 text-brand-text shrink-0" aria-hidden="true" />
            <span>Lịch sử</span>
          </div>

          <div className="h-9 px-4 rounded-full bg-emerald-accent/80 text-[var(--color-primary-contrast)] font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap opacity-85">
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2] shrink-0" aria-hidden="true" />
            <span>Chấm điểm bài nói</span>
          </div>
        </div>
      </div>

      {/* Mobile Sub-Header Strip (< 1024px) */}
      <div
        aria-busy="true"
        className="flex lg:hidden flex-col border-b border-theme px-3 py-1 gap-1 shrink-0 bg-surface"
      >
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          <div className="h-9 flex items-center gap-1.5 px-3 rounded-full bg-surface-input border border-theme min-w-0 flex-1">
            <Search className="w-3.5 h-3.5 text-brand-text shrink-0" aria-hidden="true" />
            <span className="hidden min-[360px]:inline text-xs font-bold text-sub shrink-0">
              Chủ đề:
            </span>
            <ShimmerBox className="h-3.5 w-24 rounded" />
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <ShimmerBox className="h-7 w-14 rounded-full" />
            <ShimmerBox className="h-7 w-12 rounded-full" />
          </div>
        </div>

        <div className="pt-1 border-t border-theme flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div className="h-9 px-2.5 rounded-full text-brand-text text-xs font-semibold inline-flex items-center gap-1 shrink-0">
              <Target className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Mục tiêu</span>
              <ShimmerBox className="h-3 w-6 rounded" />
            </div>
            <div className="h-9 px-3.5 rounded-full bg-emerald-accent/80 text-[var(--color-primary-contrast)] text-xs font-semibold inline-flex items-center gap-1 shrink-0 opacity-85">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Chấm điểm bài nói</span>
            </div>
          </div>
          <div className="h-9 px-2.5 rounded-full text-brand-text text-xs font-bold inline-flex items-center gap-1 shrink-0">
            <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden min-[360px]:inline">Bật âm</span>
          </div>
        </div>
      </div>
    </>
  );
}
