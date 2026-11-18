"use client";

import React, { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Play, Search, X } from "lucide-react";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ProgressSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { useNotificationStore } from "@/stores/notificationStore";
import { useRoadmapManager } from "@/features/roadmap/hooks/useRoadmapManager";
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
    handleToggleStepCompleted,
    handleAdvanceStepSession,
    getStepProgress,
    nextActiveStep,
  } = useRoadmapManager();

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

  return (
    <PageEntranceWrapper
      className="space-y-4 pb-16 md:pb-8 px-0 relative select-none font-sans"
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
              className="h-9 px-3.5 rounded-xl bg-[#0059bb] hover:bg-[#004899] text-white text-xs sm:text-sm font-bold shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all shrink-0 font-display"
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

      {/* 2. UNIFIED MAIN CONTAINER (Matching SentenceBuilder & WordLink max-width & margins) */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 space-y-2 sm:space-y-4 pt-0 sm:pt-1 lg:pt-5">
        {/* Desktop-only Inline Search & Primary Continue CTA (No AppTopHeader chrome on Desktop) */}
        <div className="hidden lg:flex items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="roadmap-desktop-search" className="sr-only">
              Tìm kiếm bài học, chủ đề
            </label>
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input
              id="roadmap-desktop-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm bài học, chủ đề..."
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] focus:ring-2 focus:ring-[#0059bb]/15 transition-all shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <Link
            href={nextActiveStepUrl}
            className="h-10 px-4 rounded-xl bg-[#0059bb] hover:bg-[#004899] text-white text-sm font-bold shadow-xs flex items-center gap-2 cursor-pointer active:scale-95 transition-all shrink-0 font-display"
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
              onAdvanceSession={handleAdvanceStepSession}
              onSelectStep={setSelectedStep}
              onToggleComplete={handleToggleStepCompleted}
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
