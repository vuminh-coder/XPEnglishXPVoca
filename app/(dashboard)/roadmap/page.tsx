"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, Compass, Play, Search, Target, X } from "lucide-react";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ProgressSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { useNotificationStore } from "@/stores/notificationStore";
import { useStudyPlanStore } from "@/stores/studyPlanStore";
import { useAuthStore } from "@/stores/authStore";
import { useRoadmapManager } from "@/features/roadmap/hooks/useRoadmapManager";
import { ZiczacRoadmapPathway } from "@/features/roadmap/components/ziczac/ZiczacRoadmapPathway";
import { getStepPracticeUrl } from "@/features/roadmap/components/ziczac/ZiczacStepNode";
import { isAuthenticatedRoadmapUser } from "@/features/roadmap/utils/roadmapSessionSync";
import {
  getHeaderDockOffset,
  parseInitialUnitNumber,
} from "@/features/roadmap/utils/unitScrollSpy";
import { ZiczacPathStep } from "@/features/roadmap/types";
import RoadmapLoading from "./loading";

const SECTION_QUICK_JUMPS = [
  { id: "a1", label: "A1 (U1)", unit: 1 },
  { id: "a1plus", label: "A1+ (U7)", unit: 7 },
  { id: "a2", label: "A2 (U13)", unit: 13 },
  { id: "a2plus", label: "A2+ (U19)", unit: 19 },
] as const;

function RoadmapContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const searchParams = useSearchParams();
  const initialUnitNumber = parseInitialUnitNumber(searchParams?.get("unit") ?? null);

  const {
    ziczacSteps,
    completedStepIds,
    stepSessions,
    selectedStep,
    setSelectedStep,
    getStepProgress,
    nextActiveStep,
    roadmapLoadError,
    overallProgress,
    completedStepsCount,
    totalStepsCount,
  } = useRoadmapManager();

  const user = useAuthStore((s) => s.user);
  const studyPlan = useStudyPlanStore((s) => s.plan);
  const loadStudyPlan = useStudyPlanStore((s) => s.loadPlan);

  useEffect(() => {
    if (isAuthenticatedRoadmapUser(user?.id)) {
      void loadStudyPlan();
    }
  }, [user?.id, loadStudyPlan]);

  const addToast = useNotificationStore((s) => s.addToast);
  const nextActiveStepUrl = nextActiveStep
    ? getStepPracticeUrl(
        nextActiveStep,
        getStepProgress(nextActiveStep.id),
        completedStepIds.has(nextActiveStep.id)
      )
    : "/study/practice";

  const handleLockedStepClick = useCallback(
    (lockedStep: ZiczacPathStep) => {
      addToast({
        type: "warning",
        title: `Chặng ${lockedStep.stepNumber} chưa mở khóa`,
        message: `Hãy hoàn thành Chặng ${nextActiveStep?.stepNumber ?? 1} (Unit ${nextActiveStep?.unitNumber ?? 1}) trước để mở tiếp!`,
      });
    },
    [addToast, nextActiveStep]
  );

  const handleJumpToUnit = useCallback((unitNumber: number) => {
    if (typeof window === "undefined") return;
    setSearchQuery("");
    window.requestAnimationFrame(() => {
      const targetEl = document.getElementById(`unit-${unitNumber}`);
      if (!targetEl) return;
      const offset = getHeaderDockOffset(window.innerWidth);
      const top = targetEl.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  }, []);

  const planGoalText = studyPlan?.targetExam
    ? `${studyPlan.targetExam}${studyPlan.targetScore ? ` ${studyPlan.targetScore}` : ""}${studyPlan.currentLevel ? ` · ${studyPlan.currentLevel}` : ""}`
    : "Chưa thiết lập mục tiêu cá nhân";

  return (
    <PageEntranceWrapper
      className="space-y-4 pb-24 md:pb-8 px-0 relative select-none font-sans"
    >
      {/* 1. MOBILE/TABLET TOP HEADER (lg:hidden - Keep Desktop canvas distraction-free while scrolling) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        hideMobileSearch={false}
        searchProps={{
          value: searchQuery,
          onChange: (val) => setSearchQuery(val),
          placeholder: "Tìm kiếm bài học, chủ đề...",
          onClear: () => setSearchQuery(""),
        }}
        rightDesktopContent={
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href={nextActiveStepUrl}
              className="min-h-[2.75rem] h-11 sm:h-9 px-3.5 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-sm font-bold shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0 font-display"
              title={`Tiếp tục: Chặng ${nextActiveStep?.stepNumber ?? 1} - ${nextActiveStep?.title ?? ""}`}
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>Học tiếp: Chặng {nextActiveStep?.stepNumber ?? 1}</span>
            </Link>
          </div>
        }
      >
        <ProgressSuiteNavTabs />
      </AppTopHeader>

      {/* 2. UNIFIED MAIN CONTAINER */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 space-y-3 sm:space-y-4 pt-2 sm:pt-3 lg:pt-6">
        {/* Editorial Heading + StudyPlan Goal Strip & Quick Level Jumps (RM-06 & RM-07) */}
        <header className="space-y-3 pb-3 border-b border-theme">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
            <div className="space-y-1 min-w-0">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold font-display text-main tracking-tight">
                  Lộ Trình Học 144 Chặng
                </h1>
                <span className="text-xs font-mono font-bold text-brand-text tabular-nums">
                  {completedStepsCount}/{totalStepsCount} chặng · {overallProgress}%
                </span>
              </div>
              <p className="text-xs sm:text-sm text-sub flex items-center gap-1.5 flex-wrap">
                <Target className="w-3.5 h-3.5 text-brand-text shrink-0" />
                <span>Mục tiêu: {planGoalText}</span>
                <span className="text-muted-theme" aria-hidden="true">·</span>
                <Link
                  href="/onboarding"
                  className="font-semibold text-brand-text hover:underline inline-flex items-center gap-1 min-h-[2.75rem] sm:min-h-0"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Đánh giá &amp; chọn mục tiêu</span>
                </Link>
              </p>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Nhảy nhanh theo trình độ">
              {SECTION_QUICK_JUMPS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleJumpToUnit(sec.unit)}
                  className="min-h-[2.75rem] sm:min-h-[2rem] px-3 sm:px-2.5 rounded-lg bg-surface border border-theme hover:border-brand/50 hover:bg-surface-hover text-xs font-semibold text-sub hover:text-main transition-colors cursor-pointer whitespace-nowrap"
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          {roadmapLoadError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-amber-tint border border-amber-accent/35 text-xs font-medium text-amber-text flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{roadmapLoadError}</span>
            </div>
          )}
        </header>

        {/* Desktop-only Inline Search & Primary Continue CTA */}
        <div className="hidden lg:flex items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="roadmap-desktop-search" className="sr-only">
              Tìm kiếm bài học, chủ đề
            </label>
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-theme pointer-events-none" />
            <input
              id="roadmap-desktop-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm bài học, chủ đề..."
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-surface border border-theme text-base sm:text-sm font-medium text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg text-muted-theme hover:text-main hover:bg-surface-hover flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <Link
            href={nextActiveStepUrl}
            className="h-10 px-4 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-sm font-bold shadow-xs flex items-center gap-2 cursor-pointer active:scale-95 transition-all shrink-0 font-display"
            title={`Tiếp tục: Chặng ${nextActiveStep?.stepNumber ?? 1} - ${nextActiveStep?.title ?? ""}`}
          >
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            <span>Học tiếp: Chặng {nextActiveStep?.stepNumber ?? 1}</span>
          </Link>
        </div>

        {/* 3. FULL WIDTH DUOLINGO WINDING PATHWAY */}
        <div className="w-full min-w-0">
          <div className="w-full py-1 sm:py-4">
            <ZiczacRoadmapPathway
              steps={ziczacSteps}
              selectedStepId={selectedStep?.id}
              completedStepIds={completedStepIds}
              stepSessions={stepSessions}
              getStepProgress={getStepProgress}
              onSelectStep={setSelectedStep}
              onLockedStepClick={handleLockedStepClick}
              searchQuery={searchQuery}
              initialUnitNumber={initialUnitNumber}
            />
          </div>
        </div>
      </div>
    </PageEntranceWrapper>
  );
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={<RoadmapLoading />}>
      <RoadmapContent />
    </Suspense>
  );
}
