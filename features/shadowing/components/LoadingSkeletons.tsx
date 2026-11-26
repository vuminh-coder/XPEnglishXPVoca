"use client";
import React from "react";
import { Mic, Video, Sparkles } from "lucide-react";
import { JAGGED_ACOUSTIC_SPEECH_SPIKES_95 } from "@/features/listening/components/StudioWaveformCard";
import { EditorialTileSkeleton } from "@/features/listening/components/EditorialMediaCatalog";

/**
 * High-End Shimmer Skeleton Box helper
 */
export function ShimmerBox({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  const hasCustomRounding = className.includes("rounded");
  return (
    <div
      style={style}
      className={`relative overflow-hidden bg-slate-200/80 dark:bg-slate-800/80 ${hasCustomRounding ? "" : "rounded-lg"} before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/40 dark:before:via-white/10 before:to-transparent ${className}`}
    />
  );
}

/**
 * Skeleton cho cụm 4 thẻ Bento thống kê nhanh của Shadowing (chuẩn như /analytics)
 */
export function ShadowingListingHeroStatsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5 w-full">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xs flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
            <ShimmerBox className="w-5 h-5 rounded-md" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <ShimmerBox className="h-5 w-16 rounded-md" />
            <ShimmerBox className="h-3.5 w-24 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton cho trang Shadowing dạng LISTING (khi chưa chọn bài, không có ?id=)
 * Bao gồm: Top bar 56px → Filter search → Hero Stats Bento → 2 hàng bài học (8 Basic Cards + 8 Advanced Cards)
 */
export function ShadowingListingSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#fffefb] dark:bg-slate-950 flex flex-col font-sans select-none">
      {/* 1. TOP APP HEADER SKELETON (56px Baseline - Mobile Only) */}
      <div className="w-full h-14 bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-6 flex lg:hidden items-center justify-between gap-4 shrink-0 shadow-2xs">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 inline-flex items-center gap-1">
            <ShimmerBox className="h-7 w-24 rounded-lg bg-blue-500/20 dark:bg-blue-500/10" />
            <ShimmerBox className="h-7 w-24 rounded-lg hidden sm:block" />
            <ShimmerBox className="h-7 w-28 rounded-lg hidden md:block" />
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Mobile search button shimmer */}
          <ShimmerBox className="h-9 w-9 rounded-xl lg:hidden" />
          {/* Action button shimmer */}
          <ShimmerBox className="h-9 w-24 sm:w-36 rounded-xl bg-blue-600/30 shrink-0" />
          {/* User Avatar shimmer */}
          <ShimmerBox className="w-8.5 h-8.5 rounded-full ring-2 ring-slate-200 dark:ring-slate-700 shrink-0" />
        </div>
      </div>

      {/* 2. MAIN CONTENT CANVAS SKELETON */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6 sm:space-y-7 pb-20">
        {/* VIEW MODE PILL TOGGLE (Standard Audio is ACTIVE) */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-3 flex-wrap">
          <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-1 sm:gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200/90 dark:border-slate-700/60 shadow-2xs">
            <div className="w-full justify-center px-1.5 xs:px-2.5 sm:px-4 py-2 rounded-xl text-[11px] xs:text-xs sm:text-sm font-extrabold flex items-center gap-1 sm:gap-2 bg-white dark:bg-slate-900 text-[#0059bb] dark:text-sky-400 shadow-xs relative select-none text-center whitespace-nowrap">
              <Mic className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0059bb] dark:text-sky-400 shrink-0" />
              <span>Nhại Âm Tiêu Chuẩn</span>
            </div>
            <div className="w-full justify-center px-1.5 xs:px-2.5 sm:px-4 py-2 rounded-xl text-[11px] xs:text-xs sm:text-sm font-bold flex items-center gap-1 sm:gap-2 text-slate-600 dark:text-slate-400 relative select-none text-center whitespace-nowrap">
              <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 dark:text-slate-500 shrink-0" />
              <span>Nhại Âm Video</span>
            </div>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 hidden md:flex items-center gap-1.5 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <ShimmerBox className="h-4 w-60 rounded" />
          </div>
        </div>

        {/* ROW 1: BÀI HỌC CƠ BẢN (A1 - A2) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="pr-2.5 border-r border-slate-200/90 dark:border-slate-800 shrink-0">
                <ShimmerBox className="h-3.5 w-12 rounded bg-blue-500/25 dark:bg-sky-500/25" />
              </div>
              <ShimmerBox className="h-5 w-40 sm:w-56 rounded-md" />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <ShimmerBox className="h-3.5 w-6 rounded mr-0.5" />
              <ShimmerBox className="w-8 h-8 rounded-full" />
              <ShimmerBox className="w-8 h-8 rounded-full" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <EditorialTileSkeleton key={i} className={i > 1 ? "hidden sm:flex" : ""} />
            ))}
          </div>
        </div>

        {/* ROW 2: BÀI HỌC TRUNG CẤP (B1 - B2) */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="pr-2.5 border-r border-slate-200/90 dark:border-slate-800 shrink-0">
                <ShimmerBox className="h-3.5 w-12 rounded bg-amber-500/25 dark:bg-amber-400/25" />
              </div>
              <ShimmerBox className="h-5 w-44 sm:w-60 rounded-md" />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <ShimmerBox className="h-3.5 w-6 rounded mr-0.5" />
              <ShimmerBox className="w-8 h-8 rounded-full" />
              <ShimmerBox className="w-8 h-8 rounded-full" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <EditorialTileSkeleton key={i} className={i > 1 ? "hidden sm:flex" : ""} />
            ))}
          </div>
        </div>

        {/* ROW 3: BÀI HỌC NÂNG CAO (C1 - C2) */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="pr-2.5 border-r border-slate-200/90 dark:border-slate-800 shrink-0">
                <ShimmerBox className="h-3.5 w-12 rounded bg-purple-500/25 dark:bg-purple-400/25" />
              </div>
              <ShimmerBox className="h-5 w-44 sm:w-60 rounded-md" />
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <ShimmerBox className="h-3.5 w-6 rounded mr-0.5" />
              <ShimmerBox className="w-8 h-8 rounded-full" />
              <ShimmerBox className="w-8 h-8 rounded-full" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <EditorialTileSkeleton key={i} className={i > 1 ? "hidden sm:flex" : ""} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton cho trang Shadowing dạng STUDIO (khi đã chọn bài, có ?id=)
 * Chuẩn hóa hình học 1:1 pixel-perfect với ShadowingStudioWorkspace (0px CLS):
 * - StudioTopHeader: Back button (34px mob / 86px desk), CEFR Badge, Title, Bookmark, Mode Switcher (Nói active), Timer capsule hổ phách, 3 nút công cụ phụ. Không có Accent Switcher thừa.
 * - Mobile Switcher: Apple-grade Sliding Pill 2 nút cân xứng (Mic "Luyện nói" active / List "Danh sách phụ đề").
 * - Waveform Card: Status LED xanh ngọc, volume slider + timer, 95 cột sóng chuẩn, cụm 4 nút Transport + Master Play 48px + Speed dock 5 mức.
 * - Meta Status Row: Badge #1, số từ, độ khớp, 2 phím tắt kbd chip.
 * - Sentence Utility Toolbar: Nút Lưu câu, Báo cáo, chỉnh cỡ chữ -A / +A, 2 công tắc gạt iOS 32x16px (Tự động tiếp, Ẩn dịch).
 * - Shadowing Core Sentence Card: Hàng hướng dẫn tra từ điển, Words horizontal track đa dạng độ rộng từ, dòng IPA, khung bản dịch tiếng Việt bg-slate-50.
 * - Action Shortcut Buttons: Nút Thu âm & Chấm điểm đỏ Rose (W), Nghe câu mẫu (Space), Ẩn dịch, Làm lại câu.
 * - Interactive Transcript Sidebar: Header 2 Tab với gạch chân xanh #0059bb, Toolbar tiến độ 0/4 + Reset + Switch "Hiện", thẻ câu #1 active viền xanh ring-2 + icon tai nghe, các câu sau mờ hơn.
 * - Mobile Sticky Audio Dock: Thanh dock đáy cố định 64px với 5 nút bấm hình học chuẩn và nút Thu Âm Thumb CTA to tròn 52px màu đỏ Rose.
 */
export function ShadowingStudioSkeleton() {
  return (
    <div className="w-full h-full max-h-full flex flex-col overflow-hidden select-none font-sans min-h-0 bg-[#fffefb] dark:bg-slate-950">
      {/* 1. TOP HEADER SKELETON (56px Baseline - StudioTopHeader Twin) */}
      <div className="w-full px-3.5 sm:px-5 lg:px-6 h-14 bg-[#fffefb]/95 dark:bg-slate-950/95 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 h-full overflow-hidden">
          <ShimmerBox className="w-8 sm:w-[76px] h-7 rounded-xl shrink-0" />
          <div className="pl-2 sm:pl-2.5 border-l border-slate-200/80 dark:border-slate-800 shrink-0">
            <ShimmerBox className="h-4 w-7 rounded bg-[#0059bb]/25 dark:bg-sky-500/25" />
          </div>
          <ShimmerBox className="h-5 w-36 xs:w-48 sm:w-60 rounded-md" />
          <ShimmerBox className="w-7 h-7 rounded-xl hidden xs:block shrink-0" />

          {/* Mode Underline Tabs (Shadowing active) */}
          <div className="hidden sm:inline-flex items-center gap-4 border-l border-slate-200/80 dark:border-slate-800 pl-3 ml-0.5 self-stretch shrink-0">
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-4 w-16 rounded opacity-60" />
            </div>
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-[#0059bb]">
              <ShimmerBox className="h-4 w-18 rounded" />
            </div>
          </div>

          {/* Accent Underline Tabs */}
          <div className="hidden md:inline-flex items-center gap-1.5 lg:gap-2 border-l border-slate-200/80 dark:border-slate-800 pl-3.5 self-stretch shrink-0">
            <div className="h-full inline-flex items-center px-2 border-b-2 -mb-px border-[#0059bb]">
              <ShimmerBox className="h-4 w-5 rounded" />
            </div>
            <div className="h-full inline-flex items-center px-2 border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-4 w-5 rounded opacity-60" />
            </div>
            <div className="h-full inline-flex items-center px-2 border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-4 w-5 rounded opacity-60" />
            </div>
          </div>
        </div>

        {/* Right: Unboxed Studio Toolbar Icons & Avatar */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-1 border-l border-slate-200/80 dark:border-slate-800 pl-2">
            <ShimmerBox className="w-8 h-8 rounded-xl" />
            <ShimmerBox className="w-8 h-8 rounded-xl" />
          </div>
          <ShimmerBox className="w-7 h-7 sm:w-8 sm:h-8 rounded-full" />
        </div>
      </div>

      {/* 2. MOBILE TAB SWITCHER SKELETON (< lg - Dashboard Underline Style) */}
      <div className="flex lg:hidden items-center border-b border-slate-200/80 dark:border-slate-800/80 bg-[#fffefb]/95 dark:bg-slate-950/95 px-4 gap-6 shrink-0 sticky top-0 z-20 backdrop-blur-md">
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-[#0059bb] dark:border-sky-400 flex justify-center">
          <ShimmerBox className="h-4 w-24 rounded-md bg-[#0059bb]/25 dark:bg-sky-400/25" />
        </div>
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-transparent flex justify-center">
          <ShimmerBox className="h-4 w-28 rounded-md opacity-60" />
        </div>
      </div>

      {/* 3. 2-COLUMN STUDIO WORKSPACE SKELETON (8/12 + 4/12 Editorial Hairline Split) */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-hidden">
        {/* CỘT TRÁI (8/12): SINGLE-SENTENCE FOCUS SHADOWING WORKSPACE */}
        <div className="lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto hide-scrollbar pb-28 lg:pb-5 bg-[#fffefb] dark:bg-slate-950/75">
          {/* 3.1. UNBOXED AUDIO WAVEFORM STAGE */}
          <div className="pt-1.5 pb-3 border-b border-slate-200/75 dark:border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 py-0.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500/40 animate-pulse" />
                <ShimmerBox className="w-4 h-4 rounded" />
                <div className="hidden xs:flex items-center gap-1.5 pl-1.5 border-l border-slate-200/80 dark:border-slate-800">
                  <ShimmerBox className="w-14 sm:w-16 h-1.5 rounded-lg" />
                  <ShimmerBox className="w-7 h-3 rounded" />
                </div>
              </div>
              <div className="flex items-center gap-1">
                <ShimmerBox className="h-4 w-10 rounded font-mono" />
                <span className="text-slate-300 dark:text-slate-600 text-xs font-bold">/</span>
                <ShimmerBox className="h-4 w-10 rounded font-mono opacity-60" />
              </div>
            </div>

            <div className="w-full flex justify-center items-center py-0.5 sm:py-1">
              <div className="relative w-full max-w-lg sm:max-w-xl lg:max-w-2xl h-22 sm:h-24 lg:h-28 flex items-center justify-center px-1 bg-transparent select-none overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 dark:via-white/10 to-transparent -translate-x-full animate-shimmer pointer-events-none z-20" />
                <div className="relative z-10 w-full flex items-center justify-center gap-[1.2px] sm:gap-[1.6px] lg:gap-[1.8px] h-full">
                  {JAGGED_ACOUSTIC_SPEECH_SPIKES_95.map((amp, i) => (
                    <div
                      key={i}
                      style={{
                        height: `${Math.max(8, amp)}%`,
                        transformOrigin: "center center",
                      }}
                      className="w-[2px] sm:w-[2.4px] lg:w-[2.8px] rounded-full shrink-0 bg-slate-300 dark:bg-slate-700 transition-colors"
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="w-full flex flex-col items-center gap-1.5 sm:gap-2 pt-0.5">
              <div className="flex items-center justify-center gap-2 sm:gap-3 lg:gap-3.5 select-none">
                <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl shrink-0" />
                <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl shrink-0" />
                <ShimmerBox className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#0059bb]/30 dark:bg-sky-500/30 shrink-0" />
                <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl shrink-0" />
                <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl shrink-0" />
              </div>

              <div className="flex justify-center pt-0.5">
                <div className="inline-flex items-center justify-center border-b border-slate-200/70 dark:border-slate-800 gap-3.5 sm:gap-5 pb-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <ShimmerBox key={s} className="h-3.5 w-7 rounded" />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 3.2. META STATUS ROW SKELETON */}
          <div className="flex items-center justify-between text-xs font-medium flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-4 w-14 rounded bg-[#0059bb]/20 dark:bg-sky-500/20" />
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <ShimmerBox className="h-4 w-18 rounded" />
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <ShimmerBox className="h-3.5 w-28 rounded" />
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <ShimmerBox className="h-3.5 w-24 rounded" />
            </div>
          </div>

          {/* 3.3. SENTENCE UTILITY TOOLBAR SKELETON */}
          <div className="w-full py-2 border-y border-slate-200/75 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <ShimmerBox className="h-7 w-20 rounded-xl" />
              <ShimmerBox className="h-7 w-20 rounded-xl" />
              <ShimmerBox className="h-7 w-28 rounded-xl" />
            </div>
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <ShimmerBox className="h-7 w-14 rounded-lg" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 rounded-full bg-[#0059bb]/40 relative">
                  <div className="w-3 h-3 rounded-full bg-white absolute top-0.5 right-0.5" />
                </div>
                <ShimmerBox className="h-3.5 w-18 rounded hidden sm:inline-block" />
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 rounded-full bg-slate-200 dark:bg-slate-700 relative">
                  <div className="w-3 h-3 rounded-full bg-white dark:bg-slate-300 absolute top-0.5 left-0.5" />
                </div>
                <ShimmerBox className="h-3.5 w-16 rounded hidden sm:inline-block" />
              </div>
            </div>
          </div>

          {/* 3.4. SHADOWING CORE SENTENCE SECTION SKELETON */}
          <div className="space-y-2 pt-0">
            <div className="flex items-center justify-between text-xs px-0.5">
              <div className="flex items-center gap-1.5">
                <ShimmerBox className="w-3.5 h-3.5 rounded" />
                <ShimmerBox className="h-3.5 w-48 rounded" />
              </div>
            </div>

            <div className="px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/45 border border-slate-200/65 dark:border-slate-800/70 overflow-hidden">
              <div className="flex flex-nowrap items-center overflow-hidden gap-1.5 sm:gap-2 py-1.5 px-1.5">
                {[52, 76, 88, 48, 36, 62, 68, 56, 72, 46].map((w, idx) => (
                  <ShimmerBox
                    key={idx}
                    style={{ width: `${w}px` }}
                    className="h-8.5 sm:h-9 rounded-lg border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 shrink-0"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 3.5. ACTION SHORTCUT BUTTONS BAR */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2 flex-1 sm:flex-initial flex-wrap">
              <ShimmerBox className="h-9 w-40 rounded-xl bg-[#0059bb]/30 dark:bg-sky-500/30" />
              <ShimmerBox className="h-9 w-36 rounded-xl" />
            </div>
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-9 w-24 rounded-xl" />
              <ShimmerBox className="h-9 w-9 rounded-xl" />
            </div>
          </div>

          {/* 3.6. UNBOXED HELPER ACCORDION SKELETON */}
          <div className="pt-2.5 mt-1 border-t border-slate-200/75 dark:border-slate-800/80 space-y-2.5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-4">
                <ShimmerBox className="h-4 w-16 rounded" />
                <ShimmerBox className="h-4 w-20 rounded opacity-60" />
              </div>
              <ShimmerBox className="h-4 w-14 rounded opacity-60" />
            </div>
            <div className="pl-3.5 pr-3 py-2 border-l-2 border-[#0059bb]/60 bg-[#0059bb]/5 rounded-r-xl">
              <ShimmerBox className="h-4 w-4/5 rounded" />
            </div>
          </div>
        </div>

        {/* CỘT PHẢI (4/12): HAIRLINE-DIVIDED TRANSCRIPT SIDEBAR SKELETON */}
        <div className="hidden lg:flex lg:col-span-4 shrink-0 border-l border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-[#f3f6fc]/80 via-[#f7f9fd]/70 to-[#f1f5fb]/85 dark:from-slate-900/75 dark:via-slate-900/55 dark:to-slate-950/80 h-full flex-col overflow-hidden">
          <div className="flex items-center border-b border-slate-200/80 dark:border-slate-800/80 px-5 pt-2.5 gap-6 sm:gap-7 shrink-0">
            <div className="pb-2.5 border-b-2 border-[#0059bb] dark:border-sky-400 -mb-px flex items-center gap-2">
              <ShimmerBox className="w-4 h-4 rounded" />
              <ShimmerBox className="h-4 w-16 rounded" />
            </div>
            <div className="pb-2.5 border-b-2 border-transparent -mb-px flex items-center gap-2 opacity-60">
              <ShimmerBox className="w-4 h-4 rounded" />
              <ShimmerBox className="h-4 w-24 rounded" />
            </div>
          </div>

          <div className="px-5 pt-3.5 pb-3 border-b border-slate-200/75 dark:border-slate-800/80 space-y-2 shrink-0">
            <div className="flex items-start justify-between">
              <div>
                <ShimmerBox className="h-6 w-12 rounded-md mb-1" />
                <ShimmerBox className="h-3 w-10 rounded opacity-60" />
              </div>
              <div className="flex items-center gap-3.5 pt-0.5">
                <ShimmerBox className="h-3.5 w-24 rounded" />
                <div className="flex items-center gap-2">
                  <ShimmerBox className="h-3.5 w-10 rounded" />
                  <div className="w-8.5 h-4.5 rounded-full p-0.5 bg-slate-200 dark:bg-slate-700 flex items-center">
                    <div className="w-3.5 h-3.5 rounded-full bg-white" />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
              <ShimmerBox className="h-full w-1/4 rounded-full bg-[#0059bb]/40 dark:bg-sky-400/40" />
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-200/75 dark:divide-slate-800/80 overflow-y-auto hide-scrollbar">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`px-5 py-3.5 border-l-[3px] space-y-2 select-none ${
                  idx === 1
                    ? "bg-[#0059bb]/6 dark:bg-sky-500/10 border-l-[#0059bb] dark:border-l-sky-400"
                    : "border-l-transparent"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShimmerBox className="w-5.5 h-5.5 rounded-full" />
                    <ShimmerBox className="h-4 w-8 rounded font-mono" />
                  </div>
                  <ShimmerBox className="w-7 h-7 rounded-xl" />
                </div>
                <div className="space-y-1.5 pt-0.5">
                  <ShimmerBox className="h-3.5 w-full rounded" />
                  <ShimmerBox className="h-3 w-4/5 rounded opacity-60" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 1 single card shimmer matching unboxed 5-column Shadowing lesson tiles
 */
export function LessonCardShimmer() {
  return <EditorialTileSkeleton />;
}

/**
 * Skeleton cho Tab 2 (Gợi ý bài học) trên Sidebar khi đang nạp CSDL hoặc đổi gợi ý
 */
export function RecommendationCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="divide-y divide-slate-200/75 dark:divide-slate-800/80">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="px-4 py-3.5 flex gap-3.5 items-center select-none min-h-[92px]"
        >
          <div className="w-[96px] sm:w-[104px] h-[70px] sm:h-[74px] shrink-0 rounded-xl overflow-hidden relative bg-slate-100 dark:bg-slate-800 border border-slate-200/75 dark:border-slate-700/60">
            <ShimmerBox className="w-full h-full rounded-xl" />
            <div className="absolute bottom-1 left-1 w-8 h-4 rounded-md bg-slate-900/40" />
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between space-y-1.5">
            <div className="flex items-center justify-between gap-1.5">
              <ShimmerBox className="h-3.5 w-20 rounded" />
              <ShimmerBox className="h-3.5 w-10 rounded" />
            </div>
            <div className="space-y-1">
              <ShimmerBox className="h-3.5 w-full rounded" />
              <ShimmerBox className="h-3.5 w-4/5 rounded" />
            </div>
            <div className="flex items-center justify-between pt-0.5">
              <ShimmerBox className="h-3.5 w-24 rounded" />
              <ShimmerBox className="h-6 w-14 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton cho danh sách câu phụ đề khi chuyển bài bên trong Studio (In-Place Transition)
 */
export function TranscriptSentencesSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="divide-y divide-slate-200/75 dark:divide-slate-800/80">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className={`px-5 py-3.5 border-l-[3px] space-y-2 select-none ${
            i === 0
              ? "bg-[#0059bb]/6 dark:bg-sky-500/10 border-l-[#0059bb] dark:border-l-sky-400"
              : "border-l-transparent"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <ShimmerBox className="w-5.5 h-5.5 rounded-full" />
              <ShimmerBox className="h-4 w-8 rounded font-mono" />
              {i === 0 && (
                <ShimmerBox className="h-4 w-16 rounded bg-blue-500/20 dark:bg-blue-500/10" />
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <ShimmerBox className="w-6 h-6 rounded-xl" />
            </div>
          </div>
          <div className="space-y-1.5 pt-0.5">
            <ShimmerBox className="h-3.5 w-full rounded" />
            <ShimmerBox className="h-3.5 w-3/4 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton cho trang Shadowing Video dạng LISTING (/study/shadowing/video)
 * Khớp 100% bố cục VideoCatalogBrowseView:
 * 56px Header → Tabs (Video Active) → Spotlight Banner YouTube → Category Chips Bar → Search/Level Filters → Lưới Video Card 16:9
 */
export function ShadowingVideoListingSkeleton() {
  return (
    <div className="w-full min-h-screen bg-[#fffefb] dark:bg-slate-950 flex flex-col font-sans select-none">
      {/* 1. TOP APP HEADER SKELETON (56px Baseline - Mobile Only) */}
      <div className="w-full h-14 bg-white dark:bg-slate-900 border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-6 flex lg:hidden items-center justify-between gap-4 shrink-0 shadow-2xs">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 inline-flex items-center gap-1">
            <ShimmerBox className="h-7 w-24 rounded-lg bg-blue-500/20 dark:bg-blue-500/10" />
            <ShimmerBox className="h-7 w-24 rounded-lg hidden sm:block" />
            <ShimmerBox className="h-7 w-28 rounded-lg hidden md:block" />
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* User Avatar shimmer */}
          <ShimmerBox className="w-8.5 h-8.5 rounded-full ring-2 ring-slate-200 dark:ring-slate-700 shrink-0" />
        </div>
      </div>

      {/* 2. MAIN CONTENT CANVAS SKELETON */}
      <div className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-6 pb-24">
        {/* VIEW MODE UNDERLINE TABS (Nhại Âm Video is ACTIVE) */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-5 sm:gap-7">
            <div className="relative pb-3 pt-1 text-[13px] sm:text-sm font-semibold flex items-center gap-2 text-slate-500 dark:text-slate-400 whitespace-nowrap">
              <Mic className="w-4 h-4 shrink-0" />
              <span>Nhại Âm Tiêu Chuẩn</span>
            </div>
            <div className="relative pb-3 pt-1 text-[13px] sm:text-sm font-bold flex items-center gap-2 text-[#0059bb] dark:text-sky-400 whitespace-nowrap">
              <Video className="w-4 h-4 shrink-0" />
              <span>Nhại Âm Video</span>
              <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-[#0059bb] dark:bg-sky-400" />
            </div>
          </div>
          <ShimmerBox className="hidden lg:block h-4 w-64 rounded mb-2" />
        </div>

        {/* 1. FILTER ROW + CATEGORY CHIPS SKELETON */}
        <div className="space-y-3">
          <div className="flex flex-col md:flex-row md:items-center gap-2.5">
            <ShimmerBox className="h-9 flex-1 md:max-w-md rounded-xl" />
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex h-9 items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700/60">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <ShimmerBox key={lvl} className="h-7 w-9 rounded-lg" />
                ))}
              </div>
              <ShimmerBox className="h-9 w-36 rounded-xl" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 hide-scrollbar">
            <ShimmerBox className="h-8 w-24 rounded-xl bg-[#0059bb]/30" />
            <ShimmerBox className="h-8 w-36 rounded-xl" />
            <ShimmerBox className="h-8 w-36 rounded-xl" />
            <ShimmerBox className="h-8 w-32 rounded-xl" />
            <ShimmerBox className="h-8 w-32 rounded-xl" />
            <ShimmerBox className="h-8 w-32 rounded-xl" />
          </div>
        </div>

        {/* 2. VIDEO 5-COLUMN UNBOXED ROWS SKELETON */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <EditorialTileSkeleton
              key={i}
              includeActionsRow={true}
              className={i > 1 ? "hidden sm:flex" : ""}
            />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 xl:gap-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <EditorialTileSkeleton
              key={i}
              includeActionsRow={true}
              className={i > 1 ? "hidden sm:flex" : ""}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton cho phòng luyện Shadowing Video dạng STUDIO (/study/shadowing/video?id=...)
 * Tái hiện 100% hình học thực tế của VideoCinemaFrame + Shadowing Speech Workspace (0px CLS):
 * - StudioTopHeader: Back button, CEFR Badge, Title, Bookmark, Mode Switcher (Nói active), MediaDisplayModeToggle [Audio/Video], Timer capsule hổ phách, 3 nút công cụ phụ.
 * - Mobile Switcher: Apple-grade Sliding Pill 2 nút cân xứng (Mic "Luyện nói" active / List "Danh sách phụ đề").
 * - VideoCinemaFrame: Outer card rounded-2xl p-1.5, 16:9 Cinema Viewport max-h-[260px] với nút play tâm điểm, Control Dock bên dưới gồm Scrubber tiến độ + hàng 3 zone (Badge phân đoạn, Cụm 5 nút Playback với Master Play #0059bb, Cụm 3 nút phụ Loop/Speed/Volume).
 * - Meta Status Row: Badge #1, số từ, độ khớp, 2 phím tắt kbd chip.
 * - Sentence Utility Toolbar: Nút Lưu câu, Báo cáo, Ghép câu kế tiếp (+1), chỉnh cỡ chữ -A / +A, 2 công tắc gạt iOS 32x16px (Tự động tiếp, Ẩn dịch).
 * - Shadowing Core Sentence Card: Hàng hướng dẫn tra từ điển, Words horizontal track đa dạng độ rộng từ, dòng IPA, khung bản dịch tiếng Việt bg-slate-50.
 * - Action Shortcut Buttons: Nút Thu âm & Chấm điểm đỏ Rose (W), Nghe câu mẫu (Space), Ẩn dịch, Làm lại câu.
 * - Interactive Transcript Sidebar: Header 2 Tab với gạch chân xanh #0059bb, Toolbar tiến độ 0/4 + Reset + Switch "Hiện", thẻ câu #1 active viền xanh ring-2 + icon tai nghe, các câu sau mờ hơn.
 * - Mobile Sticky Audio Dock: Thanh dock đáy cố định 64px với 5 nút bấm hình học chuẩn và nút Thu Âm Thumb CTA to tròn 52px màu đỏ Rose.
 */
export function ShadowingVideoStudioSkeleton() {
  return (
    <div className="w-full h-full max-h-full flex flex-col overflow-hidden select-none font-sans min-h-0 bg-[#fffefb] dark:bg-slate-950">
      {/* 1. TOP HEADER SKELETON (56px Baseline - StudioTopHeader Twin) */}
      <div className="w-full px-3.5 sm:px-5 lg:px-6 h-14 bg-[#fffefb]/95 dark:bg-slate-950/95 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 h-full overflow-hidden">
          <ShimmerBox className="w-8 sm:w-[76px] h-7 rounded-xl shrink-0" />
          <div className="pl-2 sm:pl-2.5 border-l border-slate-200/80 dark:border-slate-800 shrink-0">
            <ShimmerBox className="h-4 w-7 rounded bg-[#0059bb]/25 dark:bg-sky-500/25" />
          </div>
          <ShimmerBox className="h-5 w-36 xs:w-48 sm:w-60 rounded-md" />
          <ShimmerBox className="w-7 h-7 rounded-xl hidden xs:block shrink-0" />

          {/* Mode Underline Tabs (Shadowing active) */}
          <div className="hidden sm:inline-flex items-center gap-4 border-l border-slate-200/80 dark:border-slate-800 pl-3 ml-0.5 self-stretch shrink-0">
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-4 w-16 rounded opacity-60" />
            </div>
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-[#0059bb]">
              <ShimmerBox className="h-4 w-18 rounded" />
            </div>
          </div>
        </div>

        {/* Right Zone: Đọc hiểu AI + Audio | Video Underline Tabs + Icons + Avatar */}
        <div className="flex items-center gap-2 shrink-0 h-full">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5">
            <ShimmerBox className="w-3.5 h-3.5 rounded-full bg-purple-500/20" />
            <ShimmerBox className="h-4 w-20 rounded" />
          </div>
          <div className="inline-flex items-center gap-3.5 border-l border-slate-200/80 dark:border-slate-800 pl-3 self-stretch">
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-transparent">
              <ShimmerBox className="h-3.5 w-11 rounded opacity-60" />
            </div>
            <div className="h-full inline-flex items-center border-b-2 -mb-px border-[#0059bb]">
              <ShimmerBox className="h-3.5 w-11 rounded" />
            </div>
          </div>
          <div className="hidden md:flex items-center gap-1 border-l border-slate-200/80 dark:border-slate-800 pl-2">
            <ShimmerBox className="w-8 h-8 rounded-xl" />
            <ShimmerBox className="w-8 h-8 rounded-xl" />
          </div>
          <ShimmerBox className="w-7 h-7 sm:w-8 sm:h-8 rounded-full shrink-0" />
        </div>
      </div>

      {/* 2. MOBILE TAB SWITCHER SKELETON (< lg) */}
      <div className="flex lg:hidden items-center border-b border-slate-200/80 dark:border-slate-800/80 bg-[#fffefb]/95 dark:bg-slate-950/95 px-4 gap-6 shrink-0 sticky top-0 z-20 backdrop-blur-md">
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-[#0059bb] dark:border-sky-400 flex justify-center">
          <ShimmerBox className="h-4 w-24 rounded-md bg-[#0059bb]/25 dark:bg-sky-400/25" />
        </div>
        <div className="flex-1 py-2.5 border-b-2 -mb-px border-transparent flex justify-center">
          <ShimmerBox className="h-4 w-28 rounded-md opacity-60" />
        </div>
      </div>

      {/* 3. 2-COLUMN STUDIO WORKSPACE SKELETON (8/12 + 4/12 Editorial Hairline Split) */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-hidden">
        {/* CỘT TRÁI (8/12): VIDEO CINEMA & SHADOWING RECORDING WORKSPACE */}
        <div className="lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto hide-scrollbar pb-28 lg:pb-5 bg-[#fffefb] dark:bg-slate-950/75">
          {/* 3.1. UNBOXED VIDEO CINEMA FRAME SKELETON */}
          <div className="relative w-full pb-3 border-b border-slate-200/75 dark:border-slate-800/80 select-none flex flex-col justify-between gap-2.5">
            <div className="relative w-full rounded-2xl bg-slate-950 p-1.5 sm:p-2 border border-slate-200/80 dark:border-slate-800/80 flex items-center justify-center overflow-hidden">
              <div
                style={{ width: "min(100%, calc(clamp(215px, 34vh, 340px) * 16 / 9))" }}
                className="relative aspect-video mx-auto rounded-xl overflow-hidden bg-black flex items-center justify-center group shrink-0"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#0059bb]/60 ring-2 ring-white/20 flex items-center justify-center">
                  <div className="w-0 h-0 border-y-[9px] border-y-transparent border-l-[15px] border-l-white/80 ml-1" />
                </div>
              </div>
            </div>

            <div className="w-full shrink-0 pt-0.5 space-y-2 select-none">
              <div className="flex items-center gap-2.5">
                <ShimmerBox className="h-3 w-8 rounded font-mono" />
                <div className="relative flex-1 h-1.5 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                  <ShimmerBox className="h-full w-1/3 rounded-full bg-[#0059bb]/40 dark:bg-sky-400/40" />
                </div>
                <ShimmerBox className="h-3 w-8 rounded font-mono" />
              </div>

              <div className="grid grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-2 select-none">
                <div className="flex items-center gap-2 justify-start min-w-0">
                  <ShimmerBox className="h-4 w-10 rounded font-mono bg-[#0059bb]/20 dark:bg-sky-400/20" />
                </div>
                <div className="flex items-center justify-center gap-1.5 sm:gap-2.5">
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl shrink-0" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl shrink-0" />
                  <ShimmerBox className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#0059bb]/30 dark:bg-sky-500/30 shrink-0" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl shrink-0" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9.5 sm:h-9.5 rounded-xl shrink-0" />
                </div>
                <div className="flex items-center gap-1 sm:gap-1.5 justify-end">
                  <ShimmerBox className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl" />
                  <ShimmerBox className="h-8 sm:h-9 w-14 rounded-xl" />
                  <ShimmerBox className="w-8.5 h-8.5 sm:w-9 sm:h-9 rounded-xl hidden sm:block" />
                </div>
              </div>
            </div>
          </div>

          {/* 3.2. META STATUS ROW SKELETON */}
          <div className="flex items-center justify-between text-xs font-medium flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-4 w-14 rounded bg-[#0059bb]/20 dark:bg-sky-500/20" />
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <ShimmerBox className="h-4 w-18 rounded" />
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <ShimmerBox className="h-3.5 w-28 rounded" />
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <ShimmerBox className="h-3.5 w-24 rounded" />
            </div>
          </div>

          {/* 3.3. SENTENCE UTILITY TOOLBAR SKELETON */}
          <div className="w-full py-2 border-y border-slate-200/75 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <ShimmerBox className="h-7 w-20 rounded-xl" />
              <ShimmerBox className="h-7 w-20 rounded-xl" />
              <ShimmerBox className="h-7 w-28 rounded-xl" />
            </div>
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <ShimmerBox className="h-7 w-14 rounded-lg" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 rounded-full bg-[#0059bb]/40 relative">
                  <div className="w-3 h-3 rounded-full bg-white absolute top-0.5 right-0.5" />
                </div>
                <ShimmerBox className="h-3.5 w-18 rounded hidden sm:inline-block" />
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 rounded-full bg-slate-200 dark:bg-slate-700 relative">
                  <div className="w-3 h-3 rounded-full bg-white dark:bg-slate-300 absolute top-0.5 left-0.5" />
                </div>
                <ShimmerBox className="h-3.5 w-16 rounded hidden sm:inline-block" />
              </div>
            </div>
          </div>

          {/* 3.4. SHADOWING CORE SENTENCE SECTION SKELETON */}
          <div className="space-y-2 pt-0">
            <div className="flex items-center justify-between text-xs px-0.5">
              <div className="flex items-center gap-1.5">
                <ShimmerBox className="w-3.5 h-3.5 rounded" />
                <ShimmerBox className="h-3.5 w-48 rounded" />
              </div>
            </div>
            <div className="px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/45 border border-slate-200/65 dark:border-slate-800/70 overflow-hidden">
              <div className="flex flex-nowrap items-center overflow-hidden gap-1.5 sm:gap-2 py-1.5 px-1.5">
                {[52, 76, 88, 48, 36, 62, 68, 56, 72, 46].map((w, idx) => (
                  <ShimmerBox
                    key={idx}
                    style={{ width: `${w}px` }}
                    className="h-8.5 sm:h-9 rounded-lg border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 shrink-0"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* 3.5. ACTION SHORTCUT BUTTONS BAR */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2 flex-1 sm:flex-initial flex-wrap">
              <ShimmerBox className="h-9 w-40 rounded-xl bg-[#0059bb]/30 dark:bg-sky-500/30" />
              <ShimmerBox className="h-9 w-36 rounded-xl" />
            </div>
            <div className="flex items-center gap-2">
              <ShimmerBox className="h-9 w-24 rounded-xl" />
              <ShimmerBox className="h-9 w-9 rounded-xl" />
            </div>
          </div>
        </div>

        {/* CỘT PHẢI (4/12): HAIRLINE-DIVIDED TRANSCRIPT SIDEBAR SKELETON */}
        <div className="hidden lg:flex lg:col-span-4 shrink-0 border-l border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-[#f3f6fc]/80 via-[#f7f9fd]/70 to-[#f1f5fb]/85 dark:from-slate-900/75 dark:via-slate-900/55 dark:to-slate-950/80 h-full flex-col overflow-hidden">
          <div className="flex items-center border-b border-slate-200/80 dark:border-slate-800/80 px-5 pt-2.5 gap-6 sm:gap-7 shrink-0">
            <div className="pb-2.5 border-b-2 border-[#0059bb] dark:border-sky-400 -mb-px flex items-center gap-2">
              <ShimmerBox className="w-4 h-4 rounded" />
              <ShimmerBox className="h-4 w-16 rounded" />
            </div>
            <div className="pb-2.5 border-b-2 border-transparent -mb-px flex items-center gap-2 opacity-60">
              <ShimmerBox className="w-4 h-4 rounded" />
              <ShimmerBox className="h-4 w-24 rounded" />
            </div>
          </div>

          <div className="px-5 pt-3.5 pb-3 border-b border-slate-200/75 dark:border-slate-800/80 space-y-2 shrink-0">
            <div className="flex items-start justify-between">
              <div>
                <ShimmerBox className="h-6 w-12 rounded-md mb-1" />
                <ShimmerBox className="h-3 w-10 rounded opacity-60" />
              </div>
              <div className="flex items-center gap-3.5 pt-0.5">
                <ShimmerBox className="h-3.5 w-24 rounded" />
                <div className="flex items-center gap-2">
                  <ShimmerBox className="h-3.5 w-10 rounded" />
                  <div className="w-8.5 h-4.5 rounded-full p-0.5 bg-slate-200 dark:bg-slate-700 flex items-center">
                    <div className="w-3.5 h-3.5 rounded-full bg-white" />
                  </div>
                </div>
              </div>
            </div>
            <div className="h-1.5 w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
              <ShimmerBox className="h-full w-1/4 rounded-full bg-[#0059bb]/40 dark:bg-sky-400/40" />
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-200/75 dark:divide-slate-800/80 overflow-y-auto hide-scrollbar">
            {[1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className={`px-5 py-3.5 border-l-[3px] space-y-2 select-none ${
                  idx === 1
                    ? "bg-[#0059bb]/6 dark:bg-sky-500/10 border-l-[#0059bb] dark:border-l-sky-400"
                    : "border-l-transparent"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShimmerBox className="w-5.5 h-5.5 rounded-full" />
                    <ShimmerBox className="h-4 w-8 rounded font-mono" />
                  </div>
                  <ShimmerBox className="w-7 h-7 rounded-xl" />
                </div>
                <div className="space-y-1.5 pt-0.5">
                  <ShimmerBox className="h-3.5 w-full rounded" />
                  <ShimmerBox className="h-3 w-4/5 rounded opacity-60" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Canonical Aliases
export const ShadowingAudioListingSkeleton = ShadowingListingSkeleton;
export const ShadowingAudioStudioSkeleton = ShadowingStudioSkeleton;

/**
 * Skeleton cho khối câu luyện nói Shadowing (Words track + Helper) khi chuyển bài bên trong Studio
 */
export function ShadowingSentenceLoadingSkeleton() {
  return (
    <div className="space-y-2 pt-0 select-none">
      <div className="flex items-center justify-between text-xs px-0.5">
        <div className="flex items-center gap-1.5">
          <ShimmerBox className="w-3.5 h-3.5 rounded" />
          <ShimmerBox className="h-3.5 w-48 rounded" />
        </div>
      </div>

      <div className="px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/45 border border-slate-200/65 dark:border-slate-800/70 overflow-hidden">
        <div className="flex flex-nowrap items-center overflow-hidden gap-1.5 sm:gap-2 py-1.5 px-1.5">
          {[52, 76, 88, 48, 36, 62, 68, 56, 72, 46].map((w, idx) => (
            <ShimmerBox
              key={idx}
              style={{ width: `${w}px` }}
              className="h-8.5 sm:h-9 rounded-lg border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800/90 shrink-0"
            />
          ))}
        </div>
      </div>

      <div className="pt-2.5 mt-1 border-t border-slate-200/75 dark:border-slate-800/80 space-y-2.5">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-4">
            <ShimmerBox className="h-4 w-16 rounded" />
            <ShimmerBox className="h-4 w-20 rounded opacity-60" />
          </div>
          <ShimmerBox className="h-4 w-14 rounded opacity-60" />
        </div>
        <div className="pl-3.5 pr-3 py-2 border-l-2 border-[#0059bb]/60 bg-[#0059bb]/5 rounded-r-xl">
          <ShimmerBox className="h-4 w-4/5 rounded" />
        </div>
      </div>
    </div>
  );
}
