"use client";

import { useEffect, useMemo, useState } from "react";
import { CURATED_ROADMAP_STEPS } from "@/features/roadmap/data/curatedRoadmapPathway";
import { getStepPracticeUrl } from "@/features/roadmap/utils/roadmapNavigation";
import {
  isAuthenticatedRoadmapUser,
  persistRoadmapProgressToLocal,
  persistRoadmapProgressToServer,
  readRoadmapProgressFromLocal,
} from "@/features/roadmap/utils/roadmapSessionSync";
import { useRoadmapCatalogStore } from "@/stores/roadmapCatalogStore";
import type { ActiveRoadmapMissionInfo } from "@/features/dashboard/components/DashboardMissionDeck";

const DEFAULT_DASHBOARD_OVERVIEW_TASKS = new Set([
  "Luyện nghe chép Dictation 10 phút & ôn tập từ vựng",
  "Luyện nghe chép Dictation 10 phút & nâng cao vốn từ",
]);

export function useActiveRoadmapMission(
  userId: string | undefined,
  isMounted: boolean,
  chartDataVersion: number,
  currentTask: string | null,
  enabled = true
) {
  const [progressVersion, setProgressVersion] = useState(0);

  // Sync Dashboard Mission progress with both same-browser events and PostgreSQL Neon RoadmapProgress
  useEffect(() => {
    if (!isMounted || !enabled || typeof window === "undefined") return;

    const handleProgressChanged = () => {
      setProgressVersion((v) => v + 1);
    };

    window.addEventListener("storage", handleProgressChanged);
    window.addEventListener("roadmap_step_advanced", handleProgressChanged);

    let isCancelled = false;
    const controller = new AbortController();

    if (isAuthenticatedRoadmapUser(userId)) {
      const store = useRoadmapCatalogStore.getState();
      store.hydrateRoadmapSessionCache();
      store.markClientHydrated();

      const applyServerData = (data: {
        completedStepIds: string[];
        stepSessions: Record<string, number>;
      }) => {
        if (isCancelled || controller.signal.aborted) return;
        const serverCompleted = Array.isArray(data.completedStepIds)
          ? data.completedStepIds.filter((id): id is string => typeof id === "string")
          : [];
        const serverSessions =
          data.stepSessions &&
          typeof data.stepSessions === "object" &&
          !Array.isArray(data.stepSessions)
            ? data.stepSessions
            : {};

        const { completedStepIds: localCompleted, stepSessions: localSessions } =
          readRoadmapProgressFromLocal(userId);

        const mergedCompletedSet = new Set([...localCompleted, ...serverCompleted]);
        const mergedSessions: Record<string, number> = { ...localSessions };
        for (const [k, v] of Object.entries(serverSessions)) {
          if (typeof k === "string" && Number.isFinite(Number(v))) {
            mergedSessions[k] = Math.max(mergedSessions[k] || 0, Number(v));
          }
        }

        const mergedCompletedArr = Array.from(mergedCompletedSet);
        persistRoadmapProgressToLocal(userId, mergedCompletedArr, mergedSessions);
        setProgressVersion((v) => v + 1);

        const hasLocalAdditions =
          localCompleted.some((id) => !serverCompleted.includes(id)) ||
          Object.entries(localSessions).some(([k, v]) => v > (serverSessions[k] || 0));
        if (hasLocalAdditions) {
          void persistRoadmapProgressToServer({
            userId,
            completedStepIds: mergedCompletedArr,
            stepSessions: mergedSessions,
          });
        }
      };

      const snap = store.getCachedRoadmapSnapshot(userId);
      if (snap) {
        applyServerData(snap.data);
      }

      if (!snap || snap.isStale) {
        void store
          .fetchRoadmapProgress({
            userId,
            forceRefresh: Boolean(snap?.isStale),
            signal: controller.signal,
          })
          .then((result) => applyServerData(result.data))
          .catch(() => {});
      }
    }

    return () => {
      isCancelled = true;
      controller.abort();
      window.removeEventListener("storage", handleProgressChanged);
      window.removeEventListener("roadmap_step_advanced", handleProgressChanged);
    };
  }, [isMounted, enabled, userId]);

  const activeRoadmapMission = useMemo<ActiveRoadmapMissionInfo | null>(() => {
    void chartDataVersion;
    void progressVersion;
    const defaultStep = CURATED_ROADMAP_STEPS[0];
    if (!defaultStep) return null;

    if (!isMounted || typeof window === "undefined") {
      return {
        unitNumber: defaultStep.unitNumber,
        stageInUnit: 1,
        title: defaultStep.title,
        description: defaultStep.description,
        xpReward: defaultStep.xpReward,
        durationMinutes: defaultStep.durationMinutes,
        currentPart: 1,
        totalParts: defaultStep.totalSessions || 1,
        practiceUrl: defaultStep.practicePath,
      };
    }

    const { completedStepIds, stepSessions } = readRoadmapProgressFromLocal(userId);
    const completedSet = new Set(completedStepIds);

    const activeStep =
      CURATED_ROADMAP_STEPS.find((s) => !completedSet.has(s.id)) || defaultStep;
    const totalParts = activeStep.totalSessions || 1;
    const doneSessions = stepSessions[activeStep.id] || 0;
    const isStepCompleted = completedSet.has(activeStep.id);
    const currentPart =
      totalParts > 1 && doneSessions >= 1
        ? Math.min(totalParts, doneSessions + 1)
        : 1;

    const progressPercent =
      totalParts > 0 ? Math.min(100, Math.round((doneSessions / totalParts) * 100)) : 0;
    const practiceUrl = getStepPracticeUrl(
      activeStep,
      {
        stepId: activeStep.id,
        completedSessions: doneSessions,
        totalSessions: totalParts,
        progressPercent,
        isCompleted: isStepCompleted,
      },
      isStepCompleted
    );

    const stageInUnit = ((activeStep.stepNumber - 1) % 6) + 1;

    return {
      unitNumber: activeStep.unitNumber,
      stageInUnit,
      title: activeStep.title,
      description: activeStep.description,
      xpReward: activeStep.xpReward,
      durationMinutes: activeStep.durationMinutes,
      currentPart,
      totalParts,
      practiceUrl,
    };
  }, [isMounted, userId, chartDataVersion, progressVersion]);

  const effectiveCustomTask = useMemo(() => {
    // Keep the Roadmap Mission Deck coherent: when an active Roadmap unit/stage exists,
    // never override its title/route with generic placeholders or legacy StudyPlan strings.
    if (activeRoadmapMission) {
      return null;
    }
    if (!currentTask || DEFAULT_DASHBOARD_OVERVIEW_TASKS.has(currentTask.trim())) {
      return null;
    }
    return currentTask;
  }, [currentTask, activeRoadmapMission]);

  const studyPlanTargetUrl = useMemo(() => {
    if (!effectiveCustomTask) {
      return activeRoadmapMission?.practiceUrl || "/study/practice";
    }
    const t = effectiveCustomTask.toLowerCase();
    if (t.includes("nghe") || t.includes("dictation") || t.includes("listening")) {
      return "/study/listening-speaking?mode=dictation";
    }
    if (t.includes("shadowing") || t.includes("nhại âm")) {
      return "/study/listening-speaking?mode=shadowing";
    }
    if (
      t.includes("hội thoại") ||
      t.includes("nói") ||
      t.includes("speaking") ||
      t.includes("phát âm")
    ) {
      return "/ai/conversation";
    }
    if (
      t.includes("đề") ||
      t.includes("exam") ||
      t.includes("toeic") ||
      t.includes("ielts")
    ) {
      return "/study/exam-prep";
    }
    return "/study/practice";
  }, [effectiveCustomTask, activeRoadmapMission]);

  return {
    activeRoadmapMission,
    effectiveCustomTask,
    studyPlanTargetUrl,
  };
}
