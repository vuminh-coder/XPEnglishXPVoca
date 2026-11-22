"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/ShimmerSkeleton";
import { MOCK_EXAM_PAPERS, SkillType } from "../data/exam-papers";

/**
 * 1. SKELETON EXAM HUB (Mặc định khi truy cập /study/exam-prep không có ?id=...)
 * Tái hiện chính xác 1:1 bố cục: Top Toolbar 56px, Hero Banner Bento,
 * Ma trận 4 kỹ năng, Segmented Tabs bộ lọc, và Lưới 6 thẻ đề thi 3 cột.
 */
export function ExamHubSkeleton() {
  return (
    <div
      className="w-full min-h-screen bg-[#fffefb] dark:bg-slate-950 flex flex-col font-sans select-none pb-16 md:pb-8"
      aria-label="Đang tải phòng thi thử chuẩn hóa..."
    >
      {/* ─── 0. MOBILE-ONLY TOP HEADER SKELETON (lg:hidden matching real layout) ─── */}
      <header className="lg:hidden sticky top-0 z-30 w-full h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile Sidebar Trigger + Navigation Pill Items */}
        <div className="flex items-center gap-2 min-w-0">
          <ShimmerBox className="lg:hidden w-8 h-8 rounded-xl shrink-0" />
          <div className="p-0.5 sm:p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 flex items-center gap-1 shrink-0">
            {/* Active Pill: Thi thử đề */}
            <ShimmerBox className="h-7 w-24 sm:w-28 rounded-lg bg-white dark:bg-slate-700" />
            {/* Secondary Pills */}
            <ShimmerBox className="h-7 w-24 sm:w-28 rounded-lg hidden sm:block" />
            <ShimmerBox className="h-7 w-20 sm:w-24 rounded-lg hidden md:block" />
          </div>
        </div>

        {/* Right: CTA Tạo AI */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <ShimmerBox className="h-8 w-20 rounded-xl bg-[#0059bb]/30 dark:bg-[#0059bb]/20" />
          <ShimmerCircle className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
        </div>
      </header>

      {/* ─── MAIN CONTAINER (1:1 with ExamHub layout) ─── */}
      <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 pt-3 sm:pt-4 lg:pt-6">
        {/* INLINE DESKTOP HEADER SKELETON */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <ShimmerText className="h-7 w-40" />
            <ShimmerText className="h-4 w-44 hidden sm:block" />
          </div>
          <ShimmerBox className="hidden lg:block h-9 w-36 rounded-xl bg-[#0059bb]/30" />
        </div>
        {/* ─── 1. SINGLE-ROW SEARCH & FILTER PILLS SKELETON ─── */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-0.5">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-0.5">
            <ShimmerBox className="h-8 w-28 sm:w-32 rounded-full bg-[#0059bb]/25 dark:bg-[#0059bb]/30" />
            <ShimmerBox className="h-8 w-36 sm:w-40 rounded-full" />
            <ShimmerBox className="h-8 w-32 sm:w-36 rounded-full" />
            <ShimmerBox className="h-8 w-36 sm:w-40 rounded-full" />
            <ShimmerBox className="h-8 w-32 sm:w-36 rounded-full" />
          </div>
          <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto">
            <ShimmerBox className="flex-1 lg:w-64 xl:w-72 h-9 rounded-full" />
            <ShimmerCircle className="w-9 h-9 shrink-0" />
          </div>
        </div>

        {/* ─── 3. TOPIC CAROUSEL ROWS SKELETON (5 tiles per row) ─── */}
        <div className="space-y-6 sm:space-y-7 pt-1">
          {Array.from({ length: 2 }).map((_, rowIdx) => (
            <div key={rowIdx} className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ShimmerBox className="h-5 w-20 rounded-full bg-[#0059bb]/20" />
                  <ShimmerText className="h-5 w-48 sm:w-64" />
                </div>
                <div className="flex items-center gap-1.5">
                  <ShimmerText className="h-3.5 w-8" />
                  <ShimmerCircle className="w-8 h-8" />
                  <ShimmerCircle className="w-8 h-8" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5">
                {Array.from({ length: 5 }).map((__, idx) => (
                  <div key={idx} className={`flex flex-col gap-2.5 select-none ${idx > 0 ? "hidden sm:flex" : ""}`}>
                    <ShimmerBox className="aspect-[16/10] w-full rounded-xl" />
                    <div className="space-y-1.5 px-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <ShimmerText className="h-3 w-20" />
                        <ShimmerCircle className="w-3.5 h-3.5" />
                      </div>
                      <ShimmerText className="h-4 w-11/12" />
                      <div className="flex items-center justify-between pt-0.5">
                        <ShimmerText className="h-3 w-24" />
                        <ShimmerText className="h-3 w-12" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

/**
 * 2. SKELETON CHUYÊN SÂU: KỸ NĂNG NGHE (LISTENING WORKSPACE — Unboxed Left Column)
 */
export function ListeningWorkspaceSkeleton() {
  return (
    <div className="space-y-4">
      <div className="pb-3.5 border-b border-slate-200/80 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <ShimmerCircle className="w-10 h-10 bg-[#0059bb]/30" />
            <div className="space-y-1.5">
              <ShimmerText className="h-4 w-44" />
              <ShimmerText className="h-3 w-36 hidden sm:block" />
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <ShimmerBox className="h-7 w-24 rounded-lg" />
            <ShimmerBox className="h-7 w-16 rounded-lg" />
          </div>
        </div>
        <ShimmerBox className="w-full h-1 rounded-full" />
      </div>

      <div className="space-y-2">
        <ShimmerText className="h-5 w-5/6" />
        <ShimmerText className="h-5 w-3/5" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {["A", "B", "C", "D"].map((key) => (
          <div
            key={key}
            className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center gap-3"
          >
            <ShimmerBox className="w-6 h-6 rounded-lg shrink-0" />
            <ShimmerText className="h-4 flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 3. SKELETON CHUYÊN SÂU: KỸ NĂNG ĐỌC (READING WORKSPACE)
 * Mô phỏng: Chia đôi màn hình (6/12 Bài đọc văn bản bên trái + 6/12 Câu hỏi bên phải)
 */
export function ReadingWorkspaceSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
      {/* CỘT TRÁI (6/12): KHUNG ĐOẠN VĂN BẢN ĐỌC HIỂU */}
      <div className="lg:col-span-6 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <ShimmerBox className="w-6 h-6 rounded-lg bg-emerald-500/20" />
            <ShimmerText className="h-4 w-40" />
          </div>
          <ShimmerBox className="h-6 w-20 rounded-md" />
        </div>

        {/* Multi-Passage Tabs (Part 7) */}
        <div className="flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
          <ShimmerBox className="h-7 w-24 rounded-lg bg-emerald-500/20" />
          <ShimmerBox className="h-7 w-24 rounded-lg" />
        </div>

        {/* 3 đoạn văn bản mô phỏng */}
        <div className="space-y-3 pt-1">
          <div className="space-y-1.5">
            <ShimmerText className="h-3.5 w-full" />
            <ShimmerText className="h-3.5 w-11/12" />
            <ShimmerText className="h-3.5 w-4/5" />
          </div>
          <div className="space-y-1.5 pt-2">
            <ShimmerText className="h-3.5 w-full" />
            <ShimmerText className="h-3.5 w-5/6" />
            <ShimmerText className="h-3.5 w-3/4" />
          </div>
        </div>
      </div>

      {/* CỘT PHẢI (6/12): CÂU HỎI & 4 ĐÁP ÁN */}
      <div className="lg:col-span-6 space-y-3">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-2.5">
          <div className="flex items-center gap-2">
            <ShimmerBox className="h-5 w-16 rounded-md bg-emerald-500/20" />
            <ShimmerText className="h-4 w-48" />
          </div>
          <ShimmerText className="h-5 w-full" />
          <ShimmerText className="h-5 w-4/5" />
        </div>

        {/* 4 Thẻ đáp án A - B - C - D */}
        <div className="grid grid-cols-1 gap-2.5">
          {["A", "B", "C", "D"].map((key) => (
            <div
              key={key}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-3"
            >
              <ShimmerBox className="w-8 h-8 rounded-lg shrink-0" />
              <ShimmerText className="h-4 flex-1" />
            </div>
          ))}
        </div>

        {/* Action bar */}
        <div className="flex items-center justify-between pt-2">
          <ShimmerBox className="h-10 w-28 rounded-xl" />
          <ShimmerBox className="h-10 w-24 rounded-xl" />
          <ShimmerBox className="h-10 w-28 rounded-xl bg-[#0059bb]/30" />
        </div>
      </div>
    </div>
  );
}

/**
 * 4. SKELETON CHUYÊN SÂU: KỸ NĂNG NÓI AI (SPEAKING STUDIO WORKSPACE)
 * Mô phỏng: Bộ đếm chuẩn bị 45s, Nút Micro ghi âm to tròn, Sóng âm thanh, Khung phân tích phát âm
 */
export function SpeakingWorkspaceSkeleton() {
  return (
    <div className="space-y-3.5">
      {/* Top Speaking Studio Header with Prep countdown */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <ShimmerBox className="w-6 h-6 rounded-lg bg-amber-500/20" />
            <ShimmerText className="h-4 w-44" />
          </div>
          <ShimmerBox className="h-7 w-28 rounded-lg bg-amber-500/15" />
        </div>

        {/* Speaking Passage / Topic Prompt */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <ShimmerText className="h-4 w-5/6" />
          <ShimmerText className="h-4 w-full" />
          <ShimmerText className="h-4 w-4/5" />
        </div>
      </div>

      {/* Recording Studio Center Stage: Big Mic Circle + Audio Waveform */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center space-y-4 text-center">
        {/* Big Circular Mic Button with Ripple Ring */}
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-amber-400/20 border-2 border-amber-400/40 animate-ping absolute inset-0" />
          <ShimmerCircle className="w-20 h-20 bg-amber-500/30 dark:bg-amber-500/40" />
        </div>

        <div className="space-y-1.5">
          <ShimmerText className="h-5 w-48 mx-auto" />
          <ShimmerText className="h-3.5 w-64 mx-auto opacity-70" />
        </div>

        {/* Animated Soundwave */}
        <div className="flex items-center gap-1 pt-2">
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className="w-1.5 rounded-full bg-amber-500/40 animate-pulse"
              style={{ height: `${12 + (i % 5) * 8}px` }}
            />
          ))}
        </div>
      </div>

      {/* Transcript Box */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-2">
        <ShimmerText className="h-4 w-36" />
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800 space-y-1.5">
          <ShimmerText className="h-3.5 w-full opacity-60" />
          <ShimmerText className="h-3.5 w-3/4 opacity-60" />
        </div>
      </div>
    </div>
  );
}

/**
 * 5. SKELETON CHUYÊN SÂU: KỸ NĂNG VIẾT AI (WRITING STUDIO WORKSPACE)
 * Mô phỏng: Đề bài luận Task 1/2, Bộ đếm số từ (0/150 words), Textarea soạn thảo lớn, Nút Chấm điểm AI
 */
export function WritingWorkspaceSkeleton() {
  return (
    <div className="space-y-3.5">
      {/* Writing Prompt Box with Word Target */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <ShimmerBox className="w-6 h-6 rounded-lg bg-purple-500/20" />
            <ShimmerText className="h-4 w-48" />
          </div>
          <div className="flex items-center gap-2">
            <ShimmerBox className="h-6 w-24 rounded-md bg-purple-500/15" />
            <ShimmerBox className="h-6 w-16 rounded-md" />
          </div>
        </div>

        {/* Essay Prompt Instructions */}
        <div className="space-y-2">
          <ShimmerText className="h-4.5 w-5/6" />
          <ShimmerText className="h-4 w-full" />
          <ShimmerText className="h-4 w-3/4" />
        </div>
      </div>

      {/* Big Essay Editor Textarea Box */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between text-xs pb-1 border-b border-slate-100 dark:border-slate-800">
          <ShimmerText className="h-3.5 w-32" />
          <ShimmerText className="h-3.5 w-24" />
        </div>

        {/* Editor Area with mock writing lines */}
        <div className="min-h-[220px] rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
          <ShimmerText className="h-4 w-full opacity-40" />
          <ShimmerText className="h-4 w-11/12 opacity-40" />
          <ShimmerText className="h-4 w-4/5 opacity-40" />
          <ShimmerText className="h-4 w-full opacity-40" />
          <ShimmerText className="h-4 w-3/4 opacity-40" />
        </div>

        {/* Action button: Chấm điểm AI */}
        <div className="flex items-center justify-between pt-1">
          <ShimmerBox className="h-4 w-48" />
          <ShimmerBox className="h-9 w-36 rounded-xl bg-purple-600/30 dark:bg-purple-600/40" />
        </div>
      </div>
    </div>
  );
}

/**
 * 6. SKELETON CHUYÊN SÂU PHÒNG THI (EXAM WORKSPACE SKELETON MASTER)
 * Tự động chọn đúng dạng khung xương kỹ năng (Listening, Reading, Speaking, Writing)
 * dựa vào tham số `skill` hoặc đề thi được nạp.
 */
export function ExamWorkspaceSkeleton({
  skill = "LISTENING",
  examTitle,
}: {
  skill?: SkillType;
  examTitle?: string;
}) {
  return (
    <div
      className="w-full min-h-[100dvh] lg:h-[100dvh] lg:max-h-[100dvh] flex flex-col lg:flex-row lg:overflow-hidden bg-[#fffefb] dark:bg-slate-950 font-sans select-none"
      aria-label="Đang tải phòng thi làm bài..."
    >
      {/* LEFT COLUMN: 52px TOPBAR + QUESTION WORKSPACE */}
      <section className="flex flex-col flex-1 min-w-0 h-full min-h-0">
        <header className="w-full h-[52px] bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800/80 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <ShimmerBox className="h-7 w-24 sm:w-28 rounded-lg shrink-0" />
            <ShimmerBox className="h-5 w-16 rounded-md shrink-0 bg-[#0059bb]/20" />
            <ShimmerText className="h-4 w-32 sm:w-48 truncate" />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ShimmerBox className="h-7 w-20 rounded-lg hidden lg:block" />
            <ShimmerBox className="h-8 w-24 rounded-xl bg-slate-100 dark:bg-slate-800" />
          </div>
        </header>

        <div className="flex-1 min-h-0 px-3 sm:px-6 lg:px-10 py-4 sm:py-6">
          <div className="max-w-5xl mx-auto">
            {skill === "READING" && <ReadingWorkspaceSkeleton />}
            {skill === "SPEAKING" && <SpeakingWorkspaceSkeleton />}
            {skill === "WRITING" && <WritingWorkspaceSkeleton />}
            {skill === "LISTENING" && <ListeningWorkspaceSkeleton />}
          </div>
        </div>
      </section>

      {/* RIGHT COLUMN: FLUSH FULL-HEIGHT DOCK SKELETON */}
      <aside className="hidden lg:flex lg:flex-col w-[320px] xl:w-[348px] shrink-0 lg:border-l border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 h-full">
        <div className="h-[52px] px-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between shrink-0">
          <ShimmerText className="h-4 w-32 bg-[#0059bb]/20" />
          <ShimmerText className="h-3.5 w-14" />
        </div>

        <div className="flex-1 p-4">
          <div className="grid grid-cols-6 gap-1">
            {Array.from({ length: 30 }).map((_, i) => (
              <ShimmerBox key={i} className="h-8 rounded-md" />
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

/**
 * 7. SKELETON BÁO CÁO KẾT QUẢ THI (/study/exam-prep/result)
 * Tái hiện: Đồng hồ Gauge điểm số, 4 Thẻ chỉ số Bento, Danh sách câu hỏi so sánh đáp án
 */
export function ExamResultSkeleton() {
  return (
    <div
      className="w-full min-h-screen bg-slate-50/70 dark:bg-slate-950 flex flex-col font-sans select-none pb-16 md:pb-8"
      aria-label="Đang tải bảng điểm kết quả bài thi..."
    >
      {/* Header Mobile-only (lg:hidden matching result/page.tsx) */}
      <header className="lg:hidden sticky top-0 z-30 w-full h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0">
        {/* Left: Back button + 3 Report Tabs */}
        <div className="flex items-center gap-2 min-w-0">
          <ShimmerBox className="w-8 h-8 rounded-xl shrink-0" />
          <div className="p-0.5 sm:p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 inline-flex items-center gap-1 shrink-0">
            <ShimmerBox className="h-7 w-20 sm:w-24 rounded-lg bg-white dark:bg-slate-700" />
            <ShimmerBox className="h-7 w-24 sm:w-28 rounded-lg hidden sm:block" />
            <ShimmerBox className="h-7 w-22 sm:w-26 rounded-lg hidden md:block" />
          </div>
        </div>

        {/* Right: Mobile Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <ShimmerCircle className="w-8 h-8 shrink-0" />
        </div>
      </header>

      {/* Main result canvas */}
      <main className="flex-1 w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-4 sm:py-6 space-y-4 sm:space-y-5">
        {/* 1. Unified Micro Hero & Desktop Controls Skeleton */}
        <div className="px-0.5 py-1 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShimmerCircle className="w-5 h-5 bg-[#0059bb]/30 shrink-0" />
            <div className="space-y-1.5 min-w-0">
              <ShimmerText className="h-3 w-44 sm:w-64" />
              <ShimmerText className="h-5 w-60 sm:w-80" />
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <ShimmerBox className="h-9 w-72 rounded-xl" />
            <ShimmerBox className="h-9 w-28 rounded-xl" />
            <ShimmerBox className="h-9 w-24 rounded-xl bg-[#0059bb]/30" />
          </div>
        </div>

        {/* 2. Hero Score Radial Gauge Card */}
        <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-[#0059bb]/25 via-[#004799]/20 to-slate-950 border border-blue-400/20 shadow-md space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 sm:gap-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <ShimmerCircle className="w-[92px] h-[92px] sm:w-24 sm:h-24 bg-[#0059bb]/20 border-4 border-[#0059bb]/40 shrink-0" />
              <div className="space-y-2">
                <ShimmerBox className="h-4 w-36 rounded-md bg-amber-400/30" />
                <ShimmerText className="h-8 w-36 sm:w-48" />
                <ShimmerText className="h-3.5 w-44 sm:w-56 opacity-75" />
              </div>
            </div>

            <div className="flex flex-col gap-2 shrink-0">
              <div className="grid grid-cols-2 gap-2">
                <ShimmerBox className="h-8 w-32 rounded-xl bg-white/10" />
                <ShimmerBox className="h-8 w-32 rounded-xl bg-white/10" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <ShimmerBox className="h-8 w-32 rounded-xl bg-emerald-500/20" />
                <ShimmerBox className="h-8 w-32 rounded-xl bg-amber-500/20" />
              </div>
            </div>
          </div>
        </div>

        {/* 3. 4 Metric Cards Grid (Đúng, Sai, Bỏ qua, Tốc độ) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { accent: "bg-emerald-500/20" },
            { accent: "bg-rose-500/20" },
            { accent: "bg-slate-400/20" },
            { accent: "bg-blue-500/20" },
          ].map((item, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center gap-3"
            >
              <ShimmerBox className={`w-9 h-9 rounded-xl shrink-0 ${item.accent}`} />
              <div className="space-y-1.5 flex-1 min-w-0">
                <ShimmerText className="h-3 w-16" />
                <ShimmerText className="h-5 w-20" />
              </div>
            </div>
          ))}
        </div>

        {/* 4. Part Analysis Breakdown Card (TrendingUp icon + 4 Part breakdown rows) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-3">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <ShimmerBox className="w-5 h-5 rounded-md bg-[#0059bb]/30" />
            <ShimmerText className="h-4 w-48 sm:w-64" />
          </div>

          <div className="space-y-2 pt-1">
            {[1, 2, 3, 4].map((partNum) => (
              <div
                key={partNum}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <ShimmerBox className="h-5 w-14 rounded-md bg-blue-500/20 shrink-0" />
                  <ShimmerText className="h-4 w-32 sm:w-48" />
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <ShimmerBox className="h-2 w-20 sm:w-32 rounded-full" />
                  <ShimmerBox className="h-4 w-10 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/**
 * 8. SKELETON THÍCH ỨNG THEO URL QUERY PARAMS (ADAPTIVE EXAM PREP SKELETON)
 * Tự động phân tích URL hiện tại:
 * - Nếu URL có `?id=1` hoặc `?exam=...`: Tự tra cứu đề thi và render đúng Skeleton Workspace
 *   của kỹ năng tương ứng (Listening, Reading, Speaking, Writing).
 * - Nếu URL không có ID: Render Skeleton của Exam Hub.
 */
export function AdaptiveExamPrepSkeleton() {
  const searchParams = useSearchParams();
  const idParam =
    searchParams?.get("id") ||
    searchParams?.get("exam") ||
    searchParams?.get("examId");

  if (idParam) {
    const num = parseInt(idParam, 10);
    let targetExam =
      !isNaN(num) && num >= 1 && num <= MOCK_EXAM_PAPERS.length
        ? MOCK_EXAM_PAPERS[num - 1]
        : MOCK_EXAM_PAPERS.find((p) => p.id === idParam);

    const primarySkill: SkillType = targetExam?.supportedSkills?.[0] || "LISTENING";
    return <ExamWorkspaceSkeleton skill={primarySkill} examTitle={targetExam?.title} />;
  }

  return <ExamHubSkeleton />;
}

/**
 * Export mặc định: Khung xương thích ứng thông minh
 */
export function ExamPrepSkeleton({
  mode = "HUB",
  skill = "LISTENING",
}: {
  mode?: "HUB" | "WORKSPACE" | "REPORT";
  skill?: SkillType;
}) {
  if (mode === "WORKSPACE") {
    return <ExamWorkspaceSkeleton skill={skill} />;
  }
  if (mode === "REPORT") {
    return <ExamResultSkeleton />;
  }
  return <ExamHubSkeleton />;
}

export default ExamPrepSkeleton;
