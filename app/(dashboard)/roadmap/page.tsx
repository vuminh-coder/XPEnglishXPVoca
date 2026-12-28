"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RefreshCw, Search, X } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ProgressSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { topDown } from "@/shared/lib/topDown";
import { useNotificationStore } from "@/stores/notificationStore";
import { useRoadmapManager } from "@/features/roadmap/hooks/useRoadmapManager";
import { RoadmapFrame } from "@/features/roadmap/components/RoadmapFrame";
import { RoadmapHeroStrip } from "@/features/roadmap/components/RoadmapHeroStrip";
import { RoadmapFocusDeck } from "@/features/roadmap/components/RoadmapFocusDeck";
import {
  RoadmapMilestoneInsight,
  RoadmapSelectedStepInsight,
} from "@/features/roadmap/components/RoadmapSideInsights";
import { RoadmapPathwaySkeleton } from "@/features/roadmap/components/skeletons";
import { ZiczacRoadmapPathway } from "@/features/roadmap/components/ziczac/ZiczacRoadmapPathway";
import { getStepPracticeUrl } from "@/features/roadmap/components/ziczac/ZiczacStepNode";
import { parseInitialUnitNumber } from "@/features/roadmap/utils/unitScrollSpy";
import { ZiczacPathStep } from "@/features/roadmap/types";
import RoadmapLoading from "./loading";

function RoadmapContent() {
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleUnitNumber, setVisibleUnitNumber] = useState<number | null>(null);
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
    nextCheckpointStep,
    stepsUntilNextCheckpoint,
    roadmapLoadError,
    isLoadingProgress,
    isAuthPending,
    refetchRoadmap,
    overallProgress,
    totalStepsCount,
    completedStepsCount,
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

  const isAllCompleted =
    totalStepsCount > 0 && completedStepsCount >= totalStepsCount;

  const nextActiveStepUrl = nextActiveStep
    ? getStepPracticeUrl(
        nextActiveStep,
        getStepProgress(nextActiveStep.id),
        completedStepIds.has(nextActiveStep.id)
      )
    : "/study/practice";

  const nextStepProgress = nextActiveStep
    ? getStepProgress(nextActiveStep.id)
    : undefined;

  const activeUnitNumber =
    visibleUnitNumber ?? nextActiveStep?.unitNumber ?? 1;

  const { checkpointUnitDone, checkpointUnitTotal, isCheckpointUnlocked } =
    useMemo(() => {
      if (!nextCheckpointStep) {
        return {
          checkpointUnitDone: 6,
          checkpointUnitTotal: 6,
          isCheckpointUnlocked: true,
        };
      }
      const unitSteps = ziczacSteps.filter(
        (s) => s.unitNumber === nextCheckpointStep.unitNumber
      );
      const done = unitSteps.filter((s) => completedStepIds.has(s.id)).length;
      const nonCheckpointsRemaining = unitSteps.some(
        (s) => !s.isCheckpoint && !completedStepIds.has(s.id)
      );
      return {
        checkpointUnitDone: done,
        checkpointUnitTotal: Math.max(1, unitSteps.length),
        isCheckpointUnlocked: !nonCheckpointsRemaining,
      };
    }, [nextCheckpointStep, ziczacSteps, completedStepIds]);

  const isSelectedCompleted = completedStepIds.has(selectedStep.id);
  const isSelectedLocked =
    !isSelectedCompleted &&
    nextActiveStep !== undefined &&
    selectedStep.stepNumber > nextActiveStep.stepNumber;

  const matchingUnitsCount = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return 24;
    const matchedUnits = new Set<number>();
    for (const s of ziczacSteps) {
      if (
        s.unitTitle.toLowerCase().includes(q) ||
        s.title.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q) ||
        s.skillType.toLowerCase().includes(q)
      ) {
        matchedUnits.add(s.unitNumber);
      }
    }
    return matchedUnits.size;
  }, [searchQuery, ziczacSteps]);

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
    <RoadmapFrame
      header={
        <AppTopHeader
          className="lg:hidden"
          showGamificationStats={false}
          hideMobileSearch={true}
        >
          <ProgressSuiteNavTabs />
        </AppTopHeader>
      }
      heroStrip={
        <RoadmapHeroStrip
          completedStepsCount={completedStepsCount}
          totalStepsCount={totalStepsCount}
          overallProgress={overallProgress}
          activeUnitNumber={activeUnitNumber}
          nextStepNumber={nextActiveStep?.stepNumber ?? 1}
          nextCheckpointUnitNumber={nextCheckpointStep?.unitNumber}
          stepsUntilNextCheckpoint={stepsUntilNextCheckpoint}
        />
      }
      focusCard={
        <RoadmapFocusDeck
          nextActiveStep={nextActiveStep}
          nextActiveStepUrl={nextActiveStepUrl}
          stepProgress={nextStepProgress}
          isAllCompleted={isAllCompleted}
        />
      }
      milestonePanel={
        <RoadmapMilestoneInsight
          nextCheckpointStep={nextCheckpointStep}
          stepsUntilNextCheckpoint={stepsUntilNextCheckpoint}
          unitCompletedCount={checkpointUnitDone}
          unitTotalCount={checkpointUnitTotal}
          isCheckpointUnlocked={isCheckpointUnlocked}
        />
      }
      detailPanel={
        <RoadmapSelectedStepInsight
          step={selectedStep}
          stepProgress={getStepProgress(selectedStep.id)}
          isCompleted={isSelectedCompleted}
          isLocked={isSelectedLocked}
        />
      }
      toolbar={
        <div className="flex items-center justify-between gap-3">
          <div className="relative flex-1 min-w-0 sm:max-w-md">
            <label htmlFor="roadmap-desktop-search" className="sr-only">
              Tìm kiếm bài học, chủ đề
            </label>
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-theme pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="roadmap-desktop-search"
              type="text"
              inputMode="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm bài học, chủ đề..."
              className="w-full h-10 pl-10 pr-10 rounded-full bg-surface-input border border-theme text-base sm:text-sm font-medium text-main placeholder:text-muted-theme focus:bg-surface focus:outline-none focus:border-brand transition-colors"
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

          <span className="hidden sm:inline text-xs font-medium text-sub tabular-nums shrink-0">
            {searchQuery.trim()
              ? `${matchingUnitsCount} chuyên đề phù hợp`
              : `24 chuyên đề · ${totalStepsCount} chặng`}
          </span>
        </div>
      }
      errorAlert={
        showPathwayContent && roadmapLoadError ? (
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
        ) : undefined
      }
      pathway={
        showPathwayContent ? (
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
            onActiveUnitChange={setVisibleUnitNumber}
          />
        ) : (
          <RoadmapPathwaySkeleton />
        )
      }
    />
  );
}

export default function RoadmapPage() {
  return (
    <Suspense fallback={<RoadmapLoading />}>
      <RoadmapContent />
    </Suspense>
  );
}
