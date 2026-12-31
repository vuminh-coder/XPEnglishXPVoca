"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import {
  AppTopHeaderSkeleton,
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/SkeletonLoaders";
import {
  ExamHubHeaderSkeleton,
  ExamFilterToolbarSkeleton,
  ExamCategoryRowsSkeleton,
} from "./skeletons";
import { MOCK_EXAM_PAPERS, SkillType } from "../data/exam-papers";

/**
 * 1. SKELETON EXAM HUB (Mặc định khi truy cập /study/exam-prep không có ?id=...)
 * Tái hiện chính xác 1:1 bố cục: Mobile-only AppTopHeader, Inline header, Filter + Search,
 * và 3 hàng chủ đề 5 cột không đóng khối.
 */
export function ExamHubSkeleton() {
  return (
    <div
      className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-16 md:pb-8"
      aria-label="Đang tải phòng thi thử chuẩn hóa..."
    >
      {/* ─── 0. MOBILE-ONLY TOP HEADER (lg:hidden) ─── */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
        showMobileSearch={true}
        rightDesktopCtaWidth="w-20"
      />

      {/* ─── MAIN CONTAINER ─── */}
      <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 pt-3 sm:pt-4 lg:pt-6">
        <ExamHubHeaderSkeleton />
        <ExamFilterToolbarSkeleton />
        <ExamCategoryRowsSkeleton />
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
      <div className="pb-3.5 border-b border-theme space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <ShimmerCircle className="w-10 h-10 bg-brand/25" />
            <div className="space-y-1.5">
              <ShimmerText className="h-4 w-44" />
              <ShimmerText className="h-3 w-36 hidden sm:block" />
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <ShimmerBox className="h-7 w-24 rounded-full" />
            <ShimmerBox className="h-7 w-16 rounded-full" />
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
            className="px-4 py-3.5 rounded-[20px] bg-surface-input border border-theme flex items-center gap-3"
          >
            <ShimmerBox className="w-4 h-4 rounded-full shrink-0" />
            <ShimmerText className="h-4 flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 3. SKELETON CHUYÊN SÂU: KỸ NĂNG ĐỌC (READING WORKSPACE — Unboxed 6/12 + 6/12 Split)
 */
export function ReadingWorkspaceSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT COLUMN (6/12): UNBOXED HEADER + SINGLE PASSAGE SURFACE */}
      <div className="lg:col-span-6 space-y-3">
        <div className="flex items-center justify-between border-b border-theme pb-2.5">
          <div className="flex items-center gap-2">
            <ShimmerBox className="w-4 h-4 rounded bg-brand/25" />
            <ShimmerText className="h-4 w-40" />
          </div>
          <ShimmerBox className="lg:hidden h-6 w-20 rounded-full" />
        </div>

        <div className="p-4 rounded-[20px] bg-surface-input border border-theme space-y-3">
          <div className="space-y-1.5">
            <ShimmerText className="h-3.5 w-full" />
            <ShimmerText className="h-3.5 w-11/12" />
            <ShimmerText className="h-3.5 w-4/5" />
          </div>
          <div className="space-y-1.5 pt-1">
            <ShimmerText className="h-3.5 w-full" />
            <ShimmerText className="h-3.5 w-5/6" />
            <ShimmerText className="h-3.5 w-3/4" />
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN (6/12): UNBOXED QUESTION PROMPT & 4 OPTIONS */}
      <div className="lg:col-span-6 space-y-3.5">
        <div className="border-b border-theme pb-2.5">
          <ShimmerText className="h-3.5 w-24" />
        </div>

        <div className="space-y-2">
          <ShimmerText className="h-5 w-full" />
          <ShimmerText className="h-5 w-4/5" />
        </div>

        <div className="space-y-2.5 pt-1">
          {["A", "B", "C", "D"].map((key) => (
            <div
              key={key}
              className="px-4 py-3.5 rounded-[20px] bg-surface-input border border-theme flex items-center gap-3"
            >
              <ShimmerBox className="w-4 h-4 rounded-full shrink-0" />
              <ShimmerText className="h-4 flex-1" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 4. SKELETON CHUYÊN SÂU: KỸ NĂNG NÓI AI (SPEAKING STUDIO — Unboxed Header + Prompt + Centered Prep)
 */
export function SpeakingWorkspaceSkeleton() {
  return (
    <div className="space-y-4">
      {/* Unboxed Studio Header Bar */}
      <div className="flex items-center justify-between border-b border-theme pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <ShimmerBox className="w-4 h-4 rounded bg-amber-500/25 shrink-0" />
          <ShimmerText className="h-4 w-56 max-w-full" />
        </div>
        <ShimmerBox className="h-6 w-22 rounded-full bg-amber-500/20 shrink-0" />
      </div>

      {/* Unboxed Task Prompt + Native Guide */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2 flex-1">
            <ShimmerText className="h-4.5 w-5/6" />
            <ShimmerText className="h-4 w-3/4" />
          </div>
          <ShimmerBox className="h-8 w-22 rounded-full shrink-0" />
        </div>
      </div>

      {/* Centered Preparation Countdown Console */}
      <div className="max-w-xl mx-auto w-full p-5 sm:p-6 rounded-[24px] bg-surface border border-theme space-y-4">
        <div className="flex items-center justify-between">
          <ShimmerText className="h-3.5 w-40" />
          <ShimmerBox className="h-5 w-18 rounded-full" />
        </div>

        <div className="flex flex-col items-center justify-center py-2 space-y-2.5">
          <ShimmerCircle className="w-20 h-20 sm:w-24 sm:h-24 bg-amber-500/20" />
          <ShimmerBox className="w-full max-w-xs h-1.5 rounded-full" />
        </div>

        <div className="rounded-[16px] border border-theme bg-canvas-subtle p-3.5 space-y-2">
          <ShimmerText className="h-3.5 w-11/12" />
          <ShimmerText className="h-3.5 w-3/4" />
        </div>

        <div className="flex justify-center pt-1">
          <ShimmerBox className="w-full sm:w-52 h-11 rounded-full bg-amber-500/30" />
        </div>
      </div>
    </div>
  );
}

/**
 * 5. SKELETON CHUYÊN SÂU: KỸ NĂNG VIẾT AI (WRITING STUDIO — 2-Col Unboxed Split)
 */
export function WritingWorkspaceSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT COLUMN (6/12): UNBOXED PROMPT & PASSAGE */}
      <div className="lg:col-span-6 space-y-3.5">
        <div className="flex items-center gap-2 border-b border-theme pb-2.5">
          <ShimmerBox className="w-4 h-4 rounded bg-purple-500/25 shrink-0" />
          <ShimmerText className="h-4 w-52" />
        </div>

        <div className="space-y-2">
          <ShimmerText className="h-4 w-11/12" />
          <ShimmerText className="h-4 w-4/5" />
        </div>

        <div className="p-4 rounded-xl bg-canvas-subtle border border-theme space-y-2">
          <ShimmerText className="h-3.5 w-full" />
          <ShimmerText className="h-3.5 w-5/6" />
          <ShimmerText className="h-3.5 w-3/4" />
        </div>
      </div>

      {/* RIGHT COLUMN (6/12): WORD COUNTER + TEXTAREA EDITOR + EVALUATE CTA */}
      <div className="lg:col-span-6 space-y-3.5">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <ShimmerText className="h-3.5 w-28" />
            <ShimmerText className="h-3 w-20" />
          </div>
          <ShimmerBox className="w-full h-1.5 rounded-full" />
        </div>

        <div className="min-h-[11.25rem] sm:min-h-[13.75rem] rounded-[20px] bg-surface-input border border-theme p-3.5 space-y-3">
          <ShimmerText className="h-4 w-full" />
          <ShimmerText className="h-4 w-11/12" />
          <ShimmerText className="h-4 w-4/5" />
          <ShimmerText className="h-4 w-3/4" />
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <ShimmerText className="hidden sm:block h-3.5 w-44" />
          <ShimmerBox className="h-10 w-44 rounded-full bg-purple-600/30 dark:bg-purple-600/40 ml-auto" />
        </div>
      </div>
    </div>
  );
}

/**
 * 6. SKELETON CHUYÊN SÂU PHÒNG THI (EXAM WORKSPACE SKELETON MASTER)
 */
export function ExamWorkspaceSkeleton({
  skill = "LISTENING",
}: {
  skill?: SkillType;
  examTitle?: string;
}) {
  return (
    <div
      className="w-full min-h-[100dvh] lg:h-[100dvh] lg:max-h-[100dvh] flex flex-col lg:flex-row lg:overflow-hidden bg-canvas font-sans select-none"
      aria-label="Đang tải phòng thi làm bài..."
    >
      <section className="flex flex-col flex-1 min-w-0 h-full min-h-0">
        <header className="w-full h-[3.25rem] bg-navbar/95 border-b border-theme px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <ShimmerBox className="h-7 w-24 sm:w-28 rounded-full shrink-0" />
            <ShimmerBox className="h-5 w-16 rounded-full shrink-0 bg-brand/20" />
            <ShimmerText className="h-4 w-32 sm:w-48 truncate" />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <ShimmerBox className="h-7 w-20 rounded-full hidden lg:block" />
            <div className="h-8 w-24 rounded-full border border-theme bg-surface px-3 flex items-center justify-center">
              <ShimmerText className="h-3 w-14" />
            </div>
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

      <aside className="hidden lg:flex lg:flex-col w-[20rem] xl:w-[21.75rem] shrink-0 lg:border-l border-theme bg-surface h-full">
        <div className="h-[3.25rem] px-4 border-b border-theme flex items-center justify-between shrink-0">
          <ShimmerText className="h-4 w-32 bg-brand/20" />
          <ShimmerText className="h-3.5 w-14" />
        </div>

        <div className="flex-1 p-4">
          <div className="grid grid-cols-6 gap-1">
            {Array.from({ length: 30 }).map((_, i) => (
              <ShimmerBox key={i} className="h-8 rounded-full" />
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

/**
 * 7. SKELETON BÁO CÁO KẾT QUẢ THI (/study/exam-prep/result) — Unboxed Metrics & Hairline Breakdown
 */
export function ExamResultSkeleton() {
  return (
    <div
      className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12"
      aria-label="Đang tải bảng điểm kết quả bài thi..."
    >
      {/* Mobile-only Top Header (lg:hidden) */}
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showBack={true}
        showGamificationStats={false}
        tabWidths={["w-20", "w-22", "w-22"]}
        hideOnSmallIndices={[1]}
        hideOnMediumIndices={[2]}
      />

      <main className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        {/* 1. Micro Hero & Desktop Controls */}
        <div className="px-0.5 py-1 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <ShimmerCircle className="w-5 h-5 bg-brand/25 shrink-0" />
            <div className="space-y-1.5 min-w-0">
              <ShimmerText className="h-3 w-36 sm:w-44" />
              <ShimmerText className="h-5 w-56 sm:w-72" />
            </div>
          </div>
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <ShimmerBox className="h-9 w-72 rounded-full" />
            <ShimmerBox className="h-9 w-28 rounded-full" />
            <ShimmerBox className="h-9 w-20 rounded-full" />
          </div>
        </div>

        {/* 2. Folio Paper Summary Sheet (Flat hairline split matching ResultScoreOverviewTab) */}
        <div className="rounded-2xl bg-surface border border-theme grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--xp-border)]">
          <div className="lg:col-span-8 p-5 sm:p-6 flex items-center gap-5 sm:gap-6">
            <ShimmerCircle className="w-24 h-24 sm:w-[6.5rem] sm:h-[6.5rem] border-4 border-theme shrink-0" />
            <div className="space-y-2 flex-1 min-w-0">
              <ShimmerText className="h-3 w-36" />
              <ShimmerText className="h-8 w-36 sm:w-48" />
              <ShimmerText className="h-3.5 w-48 sm:w-64" />
            </div>
          </div>

          <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-center gap-3.5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <ShimmerText className="h-3 w-16" />
                <ShimmerText className="h-5 w-20" />
              </div>
              <div className="space-y-1.5">
                <ShimmerText className="h-3 w-16" />
                <ShimmerText className="h-5 w-20" />
              </div>
            </div>
            <div className="pt-3 border-t border-theme flex items-center justify-between gap-4">
              <ShimmerText className="h-3.5 w-24" />
              <ShimmerText className="h-3.5 w-24" />
            </div>
          </div>
        </div>

        {/* 3. Unboxed 4 Metrics Row (py-3 border-y border-theme) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-3 border-y border-theme">
          {[
            "bg-emerald-500/20",
            "bg-rose-500/20",
            "bg-slate-400/20",
            "bg-brand/20",
          ].map((accent, i) => (
            <div key={i} className="flex items-center gap-3">
              <ShimmerCircle className={`w-5 h-5 shrink-0 ${accent}`} />
              <div className="space-y-1.5 flex-1 min-w-0">
                <ShimmerText className="h-3 w-20" />
                <ShimmerText className="h-5 w-16" />
              </div>
            </div>
          ))}
        </div>

        {/* 4. Unboxed Hairline Part Analysis Breakdown */}
        <div className="pt-1 space-y-2">
          <div className="flex items-center gap-2 pb-2">
            <ShimmerBox className="w-4 h-4 rounded bg-brand/25 shrink-0" />
            <ShimmerText className="h-4 w-56 sm:w-64" />
          </div>

          <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
            {[1, 2, 3, 4].map((partNum) => (
              <div
                key={partNum}
                className="py-3 grid grid-cols-1 md:grid-cols-12 items-center gap-3"
              >
                <div className="md:col-span-5 flex items-center gap-2.5">
                  <ShimmerBox className="h-5 w-14 rounded-md bg-brand/20 shrink-0" />
                  <ShimmerText className="h-4 w-36 sm:w-48" />
                </div>
                <div className="md:col-span-5 flex items-center gap-3">
                  <ShimmerBox className="h-2 flex-1 rounded-full" />
                  <ShimmerText className="h-4 w-12 shrink-0" />
                </div>
                <div className="md:col-span-2 flex md:justify-end">
                  <ShimmerText className="h-4 w-20" />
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
 */
export function AdaptiveExamPrepSkeleton() {
  const searchParams = useSearchParams();
  const idParam =
    searchParams?.get("id") ||
    searchParams?.get("exam") ||
    searchParams?.get("examId");

  if (idParam) {
    const num = parseInt(idParam, 10);
    const targetExam =
      !isNaN(num) && num >= 1 && num <= MOCK_EXAM_PAPERS.length
        ? MOCK_EXAM_PAPERS[num - 1]
        : MOCK_EXAM_PAPERS.find((p) => p.id === idParam);

    const primarySkill: SkillType = targetExam?.supportedSkills?.[0] || "LISTENING";
    return <ExamWorkspaceSkeleton skill={primarySkill} examTitle={targetExam?.title} />;
  }

  return <ExamHubSkeleton />;
}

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
