"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Play, RefreshCw, Search, X } from "lucide-react";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ProgressSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { topDown } from "@/shared/lib/topDown";
import { useNotificationStore } from "@/stores/notificationStore";
import { useRoadmapManager } from "@/features/roadmap/hooks/useRoadmapManager";
import { RoadmapPathwaySkeleton } from "@/features/roadmap/components/skeletons";
import { ZiczacRoadmapPathway } from "@/features/roadmap/components/ziczac/ZiczacRoadmapPathway";
import { getStepPracticeUrl } from "@/features/roadmap/components/ziczac/ZiczacStepNode";
import { parseInitialUnitNumber } from "@/features/roadmap/utils/unitScrollSpy";
import { ZiczacPathStep } from "@/features/roadmap/types";
import RoadmapLoading from "./loading";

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
    isLoadingProgress,
    isAuthPending,
    refetchRoadmap,
  } = useRoadmapManager();

  const canShowSection = topDown([
    isAuthPending ||
      (isLoadingProgress && completedStepIds.size === 0 && !searchQuery.trim()),
  ]);
  const showPathwayContent = canShowSection(0);

  const addToast = useNotificationStore((s) => s.addToast);

  useEffect(() => {
    if (roadmapLoadError) {
      addToast({
        type: "warning",
        title: "Chưa đồng bộ được lộ trình",
        message: roadmapLoadError,
      });
    }
  }, [roadmapLoadError, addToast]);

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
        message: `Hoàn thành Chặng ${nextActiveStep?.stepNumber ?? 1} (Unit ${nextActiveStep?.unitNumber ?? 1}) trước.`,
      });
    },
    [addToast, nextActiveStep]
  );

  return (
    <PageEntranceWrapper
      className="space-y-4 pb-24 md:pb-8 px-0 relative select-none font-sans"
    >
      {/* 1. MOBILE/TABLET TOP HEADER (lg:hidden - Keep Desktop canvas distraction-free while scrolling) */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        hideMobileSearch={true}
      >
        <ProgressSuiteNavTabs />
      </AppTopHeader>

      {/* 2. UNIFIED MAIN CONTAINER (Aligned proportions between banner, pathway & desktop owl margin) */}
      <div className="w-full max-w-2xl lg:max-w-3xl mx-auto px-4 sm:px-6 space-y-2.5 sm:space-y-3.5 pt-1 lg:pt-4">
        {/* Unified Messenger-Pill Search & Primary Continue CTA (Responsive Mobile -> Desktop) */}
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div className="relative flex-1 min-w-0 max-w-sm sm:max-w-md">
            <label htmlFor="roadmap-desktop-search" className="sr-only">
              Tìm kiếm bài học, chủ đề
            </label>
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-theme pointer-events-none" />
            <input
              id="roadmap-desktop-search"
              type="text"
              inputMode="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm chủ đề, Unit..."
              className="w-full h-10 pl-10 pr-9 rounded-full bg-surface-input border border-theme text-base sm:text-sm font-medium text-main placeholder:text-muted-theme focus:bg-surface focus:outline-none focus:border-brand transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full text-muted-theme hover:text-main hover:bg-surface-hover flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <Link
            href={nextActiveStepUrl}
            className="h-10 px-3.5 sm:px-5 rounded-full bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 cursor-pointer active:scale-95 transition-all shrink-0 font-display whitespace-nowrap tabular-nums"
            title={`Tiếp tục: Chặng ${nextActiveStep?.stepNumber ?? 1} - ${nextActiveStep?.title ?? ""}`}
          >
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
            {showPathwayContent ? (
              <>
                <span className="sm:hidden">Chặng {nextActiveStep?.stepNumber ?? 1}</span>
                <span className="hidden sm:inline">Học tiếp: Chặng {nextActiveStep?.stepNumber ?? 1}</span>
              </>
            ) : (
              <span className="h-3.5 w-14 sm:w-28 rounded bg-white/30 inline-block animate-pulse motion-reduce:animate-none" />
            )}
          </Link>
        </div>

        {/* 3. FULL WIDTH DUOLINGO WINDING PATHWAY */}
        <div className="w-full min-w-0 space-y-3">
          {showPathwayContent && roadmapLoadError && (
            <div
              role="alert"
              className="rounded-2xl border border-amber-accent/40 bg-amber-tint px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 animate-section-reveal"
            >
              <div className="space-y-0.5 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-main">
                  Chưa đồng bộ được lộ trình từ máy chủ
                </p>
                <p className="text-xs text-sub">{roadmapLoadError}</p>
              </div>
              <button
                type="button"
                onClick={refetchRoadmap}
                className="h-9 px-4 rounded-full bg-surface border border-theme hover:border-brand/40 text-xs font-semibold text-main inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-center transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            </div>
          )}

          {showPathwayContent ? (
            <div className="w-full py-0.5 sm:py-2">
              <ZiczacRoadmapPathway
                steps={ziczacSteps}
                selectedStepId={selectedStep?.id}
                completedStepIds={completedStepIds}
                stepSessions={stepSessions}
                getStepProgress={getStepProgress}
                onSelectStep={setSelectedStep}
                onLockedStepClick={handleLockedStepClick}
                searchQuery={searchQuery}
                onClearSearch={() => setSearchQuery("")}
                initialUnitNumber={initialUnitNumber}
              />
            </div>
          ) : (
            <div className="w-full py-0.5 sm:py-2">
              <RoadmapPathwaySkeleton startUnitNumber={initialUnitNumber} />
            </div>
          )}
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
