"use client";

import React from "react";
import { Layers, Link as LinkIcon, Plus, Video } from "lucide-react";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed header, mobile mode tabs (`Phòng Học | Thư Viện`), and YouTube URL import bar
 * for `/myvideo`. Keeps static headings, borders, and primary CTA frame visible immediately.
 */
export function MyVideoHeaderSkeleton() {
  return (
    <>
      {/* Desktop Inline Header */}
      <header className="hidden lg:flex items-baseline justify-between gap-4">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-main font-display">
            Video của tôi
          </h1>
          <span aria-busy="true" className="inline-flex">
            <ShimmerText className="h-3.5 w-24 rounded-md" />
          </span>
        </div>
        <span aria-busy="true" className="inline-flex">
          <ShimmerText className="h-3.5 w-52 rounded-md" />
        </span>
      </header>

      {/* Mobile View Mode Underline Tabs (< 1024px) */}
      <div className="lg:hidden border-b border-theme grid grid-cols-2 select-none">
        <span className="py-2.5 px-3 text-xs font-bold font-display flex items-center justify-center gap-1.5 border-b-2 -mb-px border-brand text-brand-text">
          <Video className="w-4 h-4" aria-hidden="true" />
          <span>Phòng Học</span>
        </span>
        <span className="py-2.5 px-3 text-xs font-bold font-display flex items-center justify-center gap-1.5 border-b-2 -mb-px border-transparent text-sub">
          <Layers className="w-4 h-4" aria-hidden="true" />
          <span>Thư Viện</span>
        </span>
      </div>

      {/* Compact Inline YouTube Import Strip */}
      <div className="hidden lg:block pb-3.5 border-b border-theme">
        <div className="flex flex-col xl:flex-row xl:items-center gap-2.5 xl:gap-4">
          <div
            aria-busy="true"
            className="h-10 flex-1 rounded-full bg-surface-input border border-theme px-4 flex items-center gap-2.5"
          >
            <LinkIcon className="w-4 h-4 text-muted-theme shrink-0" aria-hidden="true" />
            <ShimmerText className="h-3.5 w-64 max-w-full" />
          </div>
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-between xl:justify-end gap-3 shrink-0">
            <div className="h-9 w-28 rounded-full border border-theme bg-surface-input px-3 flex items-center">
              <ShimmerText className="h-3.5 w-16" />
            </div>
            <span className="hidden sm:inline-block h-4 w-px bg-[var(--xp-border)]" aria-hidden="true" />
            <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-sub">
              <span>Dễ</span>
              <span>Vừa</span>
              <span>Khó</span>
            </div>
            <span className="h-10 px-4 rounded-full bg-brand/90 text-[var(--color-primary-contrast)] text-xs font-semibold inline-flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Nhập Video</span>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
