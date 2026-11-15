"use client";

import React, { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Play } from "lucide-react";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ProgressSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { useNotificationStore } from "@/stores/notificationStore";
import {
  useRoadmapManager,
  ZiczacRoadmapPathway,
  getStepPracticeUrl,
  parseInitialUnitNumber,
  ZiczacPathStep,
} from "@/features/roadmap";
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
  const nextActiveStepUrl = getStepPracticeUrl(
    nextActiveStep,
    getStepProgress(nextActiveStep.id),
    completedStepIds.has(nextActiveStep.id)
  );

  const handleLockedStepClick = useCallback(
    (lockedStep: ZiczacPathStep) => {
      addToast({
        type: "warning",
        title: `Chặng ${lockedStep.stepNumber} chưa mở khóa`,
        message: `Hãy hoàn thành Chặng ${nextActiveStep.stepNumber} (Unit ${nextActiveStep.unitNumber}) trước để mở tiếp!`,
      });
    },
    [addToast, nextActiveStep]
  );

  return (
    <PageEntranceWrapper
      className="space-y-4 pb-16 md:pb-8 px-0 relative select-none font-sans"
      suppressHydrationWarning
    >
      {/* 1. MOBILE TOP HEADER (lg:hidden - Hidden on Desktop to keep roadmap canvas distraction-free) */}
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
              title={`Tiếp tục: Chặng ${nextActiveStep.stepNumber} - ${nextActiveStep.title}`}
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>Học tiếp: Chặng {nextActiveStep.stepNumber}</span>
            </Link>
          </div>
        }
      >
        <ProgressSuiteNavTabs />
      </AppTopHeader>

      {/* 2. UNIFIED MAIN CONTAINER (Matching SentenceBuilder & WordLink max-width & margins) */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 space-y-2 sm:space-y-4 pt-0 sm:pt-1">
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
