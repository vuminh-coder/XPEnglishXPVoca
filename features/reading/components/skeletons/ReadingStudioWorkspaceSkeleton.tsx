"use client";

import React from "react";
import { ArrowLeft, BookOpen, HelpCircle, Search } from "lucide-react";
import { ShimmerBox, ShimmerCircle, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed Studio top/tabs/body + right dock skeleton for `/study/reading/[id]`.
 * Keeps borders, mobile 3-column capsule tabs (`Bài đọc | Câu hỏi | Tra từ`), and right dock tabs visible immediately.
 */
export function ReadingStudioWorkspaceSkeleton() {
  return (
    <>
      {/* 1B. MOBILE VIEWPORT SEGMENTED CAPSULE (< 1024px: Bài đọc | Câu hỏi | Tra từ) */}
      <div className="block lg:hidden shrink-0 px-4 pt-2.5 pb-2 z-10">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-surface-input border border-theme text-xs font-bold">
          <div className="h-8 rounded-full bg-surface text-brand-text shadow-2xs flex items-center justify-center gap-1">
            <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Bài đọc</span>
          </div>
          <div className="h-8 rounded-full text-sub flex items-center justify-center gap-1">
            <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Câu hỏi</span>
          </div>
          <div className="h-8 rounded-full text-sub flex items-center justify-center gap-1">
            <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Tra từ</span>
          </div>
        </div>
      </div>

      {/* 2. BORDERLESS EDITORIAL CANVAS + SLIM RIGHT UTILITY DOCK */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
        {/* LEFT COLUMN */}
        <div className="flex-1 min-w-0 h-full min-h-0 flex flex-col bg-canvas overflow-hidden">
          <div className="hidden lg:flex h-[3.25rem] px-5 lg:px-8 border-b border-theme bg-navbar items-center justify-between gap-3 shrink-0">
            <span className="h-7 px-3 rounded-full border border-theme bg-surface text-xs font-bold text-sub inline-flex items-center gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Quay lại</span>
            </span>
            <ShimmerBox className="hidden xl:block h-4 w-64 rounded-full" />
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-7 w-24 rounded-full" />
              <ShimmerBox className="h-7 w-18 rounded-full" />
              <ShimmerBox className="h-7 w-18 rounded-full" />
            </div>
          </div>

          <div aria-busy="true" className="flex-1 overflow-hidden px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
            <div className="w-full max-w-3xl mx-auto space-y-6">
              <div className="space-y-3 pb-4 border-b border-theme">
                <ShimmerBox className="h-5 w-44 rounded-full" />
                <ShimmerBox className="h-8 w-4/5 rounded-xl" />
              </div>

              <div className="space-y-3">
                <ShimmerText className="h-4 w-full" />
                <ShimmerText className="h-4 w-[95%]" />
                <ShimmerText className="h-4 w-[90%]" />
                <ShimmerText className="h-4 w-[70%]" />
              </div>

              <div className="space-y-3 pt-2">
                <ShimmerText className="h-4 w-full" />
                <ShimmerText className="h-4 w-[96%]" />
                <ShimmerText className="h-4 w-[88%]" />
              </div>
            </div>
          </div>

          {/* Mobile Sticky Bottom Jump CTA (< lg) */}
          <div className="block lg:hidden shrink-0 px-4 pt-2.5 pb-3 border-t border-theme bg-navbar">
            <div className="w-full h-11 rounded-full bg-brand/85 text-white font-bold text-xs flex items-center justify-center opacity-85">
              Làm câu hỏi đọc hiểu
            </div>
          </div>
        </div>

        {/* RIGHT: SLIM DOCK (320px-336px) */}
        <div className="hidden lg:flex lg:flex-col w-[20rem] xl:w-[21rem] shrink-0 border-l border-theme bg-canvas lg:bg-surface h-full min-h-0 justify-between">
          <div>
            <div className="flex items-center gap-5 px-4 h-[3.25rem] border-b border-theme text-xs font-bold">
              <span className="h-full inline-flex items-center border-b-2 -mb-px border-brand text-brand-text">
                Câu hỏi trắc nghiệm
              </span>
              <span className="h-full inline-flex items-center border-b-2 -mb-px border-transparent text-sub">
                Tra từ điển
              </span>
            </div>
            <div aria-busy="true" className="p-4 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <ShimmerBox className="h-3.5 w-16 rounded" />
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <ShimmerCircle key={i} size="w-7 h-7" />
                  ))}
                </div>
              </div>
              <ShimmerText className="h-5 w-4/5" />
              <div className="space-y-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-11 w-full rounded-[20px] border border-theme bg-surface px-3.5 flex items-center gap-2.5"
                  >
                    <ShimmerCircle size="w-5 h-5" />
                    <ShimmerText className="h-3.5 w-3/4" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="px-4 py-3 border-t border-theme">
            <div className="h-9 w-full rounded-full bg-brand/90 text-white text-xs font-bold flex items-center justify-center">
              Kiểm tra đáp án
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Framed lookup shimmer skeleton for the AI Dictionary tab inside `ReadingPracticeStudio`.
 */
export function ReadingDictionarySkeleton() {
  return (
    <div aria-busy="true" className="py-8 space-y-4">
      <ShimmerBox className="h-6 w-36 rounded-lg" />
      <ShimmerBox className="h-4 w-24 rounded-lg" />
      <div className="rounded-2xl border border-theme bg-surface p-4 space-y-2">
        <ShimmerBox className="h-3.5 w-full rounded" />
        <ShimmerBox className="h-3.5 w-5/6 rounded" />
      </div>
    </div>
  );
}
