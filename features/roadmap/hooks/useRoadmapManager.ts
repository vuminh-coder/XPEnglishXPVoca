"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useAuthStore } from "@/stores/authStore";
import { ZiczacPathStep, ZiczacStepProgress } from "../types";
import { CURATED_ROADMAP_STEPS } from "../data/curatedRoadmapPathway";
import {
  isAuthenticatedRoadmapUser,
  persistRoadmapProgressToLocal,
  persistRoadmapProgressToServer,
  readRoadmapProgressFromLocal,
} from "../utils/roadmapSessionSync";

export function useRoadmapManager() {
  // Atomic selector prevents re-renders on unrelated user fields (XP, coins, avatar, etc.)
  const userId = useAuthStore((s) => s.user?.id);

  // 1. Curated Ziczac Roadmap Pathway Management
  const [ziczacSteps] = useState<ZiczacPathStep[]>(CURATED_ROADMAP_STEPS);

  const stepByIdMap = useMemo(() => {
    const map = new Map<string, ZiczacPathStep>();
    for (const step of ziczacSteps) {
      map.set(step.id, step);
    }
    return map;
  }, [ziczacSteps]);

  // Completed steps IDs set (R2: Identical empty initial snapshot on SSR and Client to prevent hydration mismatch)
  const [completedStepIds, setCompletedStepIds] = useState<Set<string>>(() => new Set());

  // Multi-session progress state per step (R2: Identical empty initial snapshot on SSR and Client)
  const [stepSessions, setStepSessions] = useState<Record<string, number>>(() => ({}));

  // Selected Step for Inspector Companion (R2: Identical initial step on SSR and Client)
  const [selectedStep, setSelectedStep] = useState<ZiczacPathStep>(
    () => CURATED_ROADMAP_STEPS[0]
  );

  // Explicit DB error status for fail-closed 503 surface & initial sync indicator
  const [roadmapLoadError, setRoadmapLoadError] = useState<string | null>(null);
  const [isLoadingProgress, setIsLoadingProgress] = useState(false);

  // Listen for storage (cross-tab), account changes, or same-tab game completion events
  useEffect(() => {
    const reloadSessionsFromStorage = () => {
      try {
        const currentUserId = useAuthStore.getState().user?.id;
        const { completedStepIds: localCompleted, stepSessions: localSessions } =
          readRoadmapProgressFromLocal(currentUserId);

        setStepSessions(localSessions);
        const safeSet = new Set(localCompleted);
        setCompletedStepIds(safeSet);

        const firstUnfinished =
          CURATED_ROADMAP_STEPS.find((s) => !safeSet.has(s.id)) ||
          CURATED_ROADMAP_STEPS[CURATED_ROADMAP_STEPS.length - 1];
        if (firstUnfinished) {
          setSelectedStep(firstUnfinished);
        }
      } catch {}
    };

    setRoadmapLoadError(null);
    reloadSessionsFromStorage();
    window.addEventListener("storage", reloadSessionsFromStorage);
    window.addEventListener("roadmap_step_advanced", reloadSessionsFromStorage);

    // Sync & merge multi-device Roadmap progress from PostgreSQL Neon when authenticated
    let isCancelled = false;
    if (isAuthenticatedRoadmapUser(userId)) {
      setIsLoadingProgress(true);
      void (async () => {
        try {
          const res = await fetch("/api/roadmap/progress");
          if (isCancelled) return;
          if (!res.ok) {
            const errJson = await res.json().catch(() => null);
            if (res.status === 503 || res.status >= 500) {
              setRoadmapLoadError(
                errJson?.error ||
                  "Máy chủ Lộ trình đang tạm gián đoạn (503). Tiến độ hiển thị từ bộ nhớ cục bộ gần nhất."
              );
            }
            return;
          }
          const payload = await res.json();
          if (isCancelled || !payload?.success || !payload?.data) return;
          setRoadmapLoadError(null);
          const serverCompleted: string[] = Array.isArray(payload.data.completedStepIds)
            ? payload.data.completedStepIds.filter(
                (id: unknown): id is string => typeof id === "string"
              )
            : [];
          const serverSessions: Record<string, number> =
            payload.data.stepSessions &&
            typeof payload.data.stepSessions === "object" &&
            !Array.isArray(payload.data.stepSessions)
              ? payload.data.stepSessions
              : {};

          // R1: STRICTLY READ ONLY FROM SCOPED KEYS, NO FALLBACK TO GUEST KEYS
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
          setCompletedStepIds(mergedCompletedSet);
          setStepSessions(mergedSessions);
          persistRoadmapProgressToLocal(userId, mergedCompletedArr, mergedSessions);

          // If local browser holds steps/sessions not yet saved on Neon DB, upload the union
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
        } catch {
          // Silent fallback to local cache when offline
        } finally {
          if (!isCancelled) {
            setIsLoadingProgress(false);
          }
        }
      })();
    } else {
      setIsLoadingProgress(false);
    }

    return () => {
      isCancelled = true;
      window.removeEventListener("storage", reloadSessionsFromStorage);
      window.removeEventListener("roadmap_step_advanced", reloadSessionsFromStorage);
    };
  }, [userId]);

  // Compute step session progress in O(1)
  const getStepProgress = useCallback(
    (stepId: string): ZiczacStepProgress => {
      const step = stepByIdMap.get(stepId);
      const totalSessions = step?.totalSessions || (step?.isCheckpoint ? 1 : 3);
      const isCompleted = completedStepIds.has(stepId);
      const completedSessions = isCompleted
        ? totalSessions
        : Math.min(stepSessions[stepId] || 0, totalSessions);
      const progressPercent =
        totalSessions > 0
          ? Math.min(100, Math.round((completedSessions / totalSessions) * 100))
          : 0;

      const wordsPerSession = step?.dailyTargetWords || 20;
      const totalWords = step?.totalTargetWords;
      const wordsLearned = totalWords
        ? Math.min(totalWords, completedSessions * wordsPerSession)
        : undefined;

      return {
        stepId,
        completedSessions,
        totalSessions,
        progressPercent,
        isCompleted,
        wordsLearned,
        totalWords,
      };
    },
    [stepByIdMap, completedStepIds, stepSessions]
  );

  // Computed metrics for Ziczac Pathway
  const totalStepsCount = ziczacSteps.length;
  const completedStepsCount = completedStepIds.size;
  const overallProgress =
    totalStepsCount > 0 ? Math.round((completedStepsCount / totalStepsCount) * 100) : 0;

  // Next active step (R4: Safe type guard against empty steps)
  const nextActiveStep = useMemo(() => {
    if (!ziczacSteps || ziczacSteps.length === 0) return undefined;
    return (
      ziczacSteps.find((s) => !completedStepIds.has(s.id)) ||
      ziczacSteps[ziczacSteps.length - 1]
    );
  }, [ziczacSteps, completedStepIds]);

  // Steps remaining until next milestone checkpoint
  const nextCheckpointStep = useMemo(() => {
    if (!ziczacSteps || ziczacSteps.length === 0) return undefined;
    return ziczacSteps.find((s) => s.isCheckpoint && !completedStepIds.has(s.id));
  }, [ziczacSteps, completedStepIds]);

  const stepsUntilNextCheckpoint = useMemo(() => {
    if (!nextCheckpointStep || !ziczacSteps || ziczacSteps.length === 0) return 0;
    return ziczacSteps.filter(
      (s) => s.stepNumber <= nextCheckpointStep.stepNumber && !completedStepIds.has(s.id)
    ).length;
  }, [ziczacSteps, completedStepIds, nextCheckpointStep]);

  return useMemo(
    () => ({
      userId,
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
      overallProgress,
      totalStepsCount,
      completedStepsCount,
    }),
    [
      userId,
      ziczacSteps,
      completedStepIds,
      stepSessions,
      selectedStep,
      getStepProgress,
      nextActiveStep,
      nextCheckpointStep,
      stepsUntilNextCheckpoint,
      roadmapLoadError,
      isLoadingProgress,
      overallProgress,
      totalStepsCount,
      completedStepsCount,
    ]
  );
}
