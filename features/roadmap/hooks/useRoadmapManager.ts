"use client";
import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useAuthStore } from "@/stores/authStore";
import {
  RoadmapHttpError,
  useRoadmapCatalogStore,
} from "@/stores/roadmapCatalogStore";
import { ZiczacPathStep, ZiczacStepProgress } from "../types";
import { CURATED_ROADMAP_STEPS } from "../data/curatedRoadmapPathway";
import {
  isAuthenticatedRoadmapUser,
  persistRoadmapProgressToLocal,
  persistRoadmapProgressToServer,
  readRoadmapProgressFromLocal,
} from "../utils/roadmapSessionSync";

function findFirstUnfinishedStep(completedSet: Set<string>): ZiczacPathStep {
  return (
    CURATED_ROADMAP_STEPS.find((s) => !completedSet.has(s.id)) ||
    CURATED_ROADMAP_STEPS[CURATED_ROADMAP_STEPS.length - 1]
  );
}

function mergeProgressData(
  localCompleted: string[],
  localSessions: Record<string, number>,
  serverCompleted: string[],
  serverSessions: Record<string, number>
): {
  completedSet: Set<string>;
  completedArr: string[];
  sessions: Record<string, number>;
} {
  const completedSet = new Set([...localCompleted, ...serverCompleted]);
  const sessions: Record<string, number> = { ...localSessions };
  for (const [k, v] of Object.entries(serverSessions)) {
    if (typeof k === "string" && Number.isFinite(Number(v))) {
      sessions[k] = Math.max(sessions[k] || 0, Number(v));
    }
  }
  return {
    completedSet,
    completedArr: Array.from(completedSet),
    sessions,
  };
}

export function useRoadmapManager() {
  // Atomic selectors keep return memo identity stable across unrelated XP/toast updates (P1)
  const userId = useAuthStore((s) => s.user?.id);
  const hasCheckedSession = useAuthStore((s) => s.hasCheckedSession);
  const isCheckingSession = useAuthStore((s) => s.isCheckingSession);

  const isAuthenticatedUser = isAuthenticatedRoadmapUser(userId);
  const isAuthPending =
    Boolean(isCheckingSession) && !Boolean(hasCheckedSession) && !isAuthenticatedUser;

  const [ziczacSteps] = useState<ZiczacPathStep[]>(CURATED_ROADMAP_STEPS);

  const stepByIdMap = useMemo(() => {
    const map = new Map<string, ZiczacPathStep>();
    for (const step of ziczacSteps) {
      map.set(step.id, step);
    }
    return map;
  }, [ziczacSteps]);

  const scopeKey = `${isAuthenticatedUser ? userId : "guest"}:${isAuthPending}`;
  const [prevScopeKey, setPrevScopeKey] = useState(scopeKey);

  // Instant restore from Zustand only after client has hydrated (SSR safe -> R2)
  const [completedStepIds, setCompletedStepIds] = useState<Set<string>>(() => {
    const store = useRoadmapCatalogStore.getState();
    if (store.hasClientHydrated && !isAuthPending && isAuthenticatedUser) {
      const snap = store.getCachedRoadmapSnapshot(userId);
      if (snap) {
        const local = readRoadmapProgressFromLocal(userId);
        return mergeProgressData(
          local.completedStepIds,
          local.stepSessions,
          snap.data.completedStepIds,
          snap.data.stepSessions
        ).completedSet;
      }
    }
    return new Set();
  });

  const [stepSessions, setStepSessions] = useState<Record<string, number>>(() => {
    const store = useRoadmapCatalogStore.getState();
    if (store.hasClientHydrated && !isAuthPending && isAuthenticatedUser) {
      const snap = store.getCachedRoadmapSnapshot(userId);
      if (snap) {
        const local = readRoadmapProgressFromLocal(userId);
        return mergeProgressData(
          local.completedStepIds,
          local.stepSessions,
          snap.data.completedStepIds,
          snap.data.stepSessions
        ).sessions;
      }
    }
    return {};
  });

  const [selectedStep, setSelectedStep] = useState<ZiczacPathStep>(() => {
    const store = useRoadmapCatalogStore.getState();
    if (store.hasClientHydrated && !isAuthPending && isAuthenticatedUser) {
      const snap = store.getCachedRoadmapSnapshot(userId);
      if (snap) {
        const local = readRoadmapProgressFromLocal(userId);
        const merged = mergeProgressData(
          local.completedStepIds,
          local.stepSessions,
          snap.data.completedStepIds,
          snap.data.stepSessions
        );
        return findFirstUnfinishedStep(merged.completedSet);
      }
    }
    return CURATED_ROADMAP_STEPS[0];
  });

  const [roadmapLoadError, setRoadmapLoadError] = useState<string | null>(null);
  const [isLoadingProgress, setIsLoadingProgress] = useState<boolean>(() => {
    const store = useRoadmapCatalogStore.getState();
    if (isAuthPending) return false;
    if (store.hasClientHydrated && isAuthenticatedUser) {
      return !store.getCachedRoadmapSnapshot(userId);
    }
    return isAuthenticatedUser;
  });
  const [retryNonce, setRetryNonce] = useState(0);

  if (scopeKey !== prevScopeKey) {
    setPrevScopeKey(scopeKey);
    setRoadmapLoadError(null);
    const store = useRoadmapCatalogStore.getState();
    const snap =
      store.hasClientHydrated && !isAuthPending && isAuthenticatedUser
        ? store.getCachedRoadmapSnapshot(userId)
        : null;

    if (snap && isAuthenticatedUser && !isAuthPending) {
      const local = readRoadmapProgressFromLocal(userId);
      const merged = mergeProgressData(
        local.completedStepIds,
        local.stepSessions,
        snap.data.completedStepIds,
        snap.data.stepSessions
      );
      setCompletedStepIds(merged.completedSet);
      setStepSessions(merged.sessions);
      setSelectedStep(findFirstUnfinishedStep(merged.completedSet));
      setIsLoadingProgress(false);
    } else if (!isAuthPending && isAuthenticatedUser) {
      const local = readRoadmapProgressFromLocal(userId);
      const localSet = new Set(local.completedStepIds);
      setCompletedStepIds(localSet);
      setStepSessions(local.stepSessions);
      setSelectedStep(findFirstUnfinishedStep(localSet));
      setIsLoadingProgress(localSet.size === 0);
    } else {
      setCompletedStepIds(new Set());
      setStepSessions({});
      setSelectedStep(CURATED_ROADMAP_STEPS[0]);
      setIsLoadingProgress(false);
    }
  }

  const abortRef = useRef<AbortController | null>(null);
  const reqGenRef = useRef(0);

  const refetchRoadmap = useCallback(() => {
    setRoadmapLoadError(null);
    setRetryNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const store = useRoadmapCatalogStore.getState();
    store.hydrateRoadmapSessionCache();
    store.markClientHydrated();

    if (isAuthPending) {
      abortRef.current?.abort();
      setRoadmapLoadError(null);
      setCompletedStepIds(new Set());
      setStepSessions({});
      setSelectedStep(CURATED_ROADMAP_STEPS[0]);
      setIsLoadingProgress(false);
      return;
    }

    const reloadSessionsFromStorage = () => {
      try {
        const state = useAuthStore.getState();
        const liveUid = state.user?.id;
        const liveAuth = isAuthenticatedRoadmapUser(liveUid);
        const livePending =
          Boolean(state.isCheckingSession) &&
          !Boolean(state.hasCheckedSession) &&
          !liveAuth;
        if (livePending) return;

        const { completedStepIds: localCompleted, stepSessions: localSessions } =
          readRoadmapProgressFromLocal(liveUid);

        setStepSessions(localSessions);
        const safeSet = new Set(localCompleted);
        setCompletedStepIds(safeSet);
        setSelectedStep(findFirstUnfinishedStep(safeSet));
      } catch {}
    };

    setRoadmapLoadError(null);
    reloadSessionsFromStorage();
    window.addEventListener("storage", reloadSessionsFromStorage);
    window.addEventListener("roadmap_step_advanced", reloadSessionsFromStorage);

    if (!isAuthenticatedRoadmapUser(userId)) {
      abortRef.current?.abort();
      setIsLoadingProgress(false);
      return () => {
        window.removeEventListener("storage", reloadSessionsFromStorage);
        window.removeEventListener("roadmap_step_advanced", reloadSessionsFromStorage);
      };
    }

    const localInitial = readRoadmapProgressFromLocal(userId);
    const snap = store.getCachedRoadmapSnapshot(userId);
    if (snap) {
      const merged = mergeProgressData(
        localInitial.completedStepIds,
        localInitial.stepSessions,
        snap.data.completedStepIds,
        snap.data.stepSessions
      );
      setCompletedStepIds(merged.completedSet);
      setStepSessions(merged.sessions);
      setSelectedStep(findFirstUnfinishedStep(merged.completedSet));
      persistRoadmapProgressToLocal(userId, merged.completedArr, merged.sessions);
      setIsLoadingProgress(false);

      if (snap.isFresh && retryNonce === 0) {
        const hasLocalAdditions =
          localInitial.completedStepIds.some(
            (id) => !snap.data.completedStepIds.includes(id)
          ) ||
          Object.entries(localInitial.stepSessions).some(
            ([k, v]) => v > (snap.data.stepSessions[k] || 0)
          );
        if (hasLocalAdditions) {
          void persistRoadmapProgressToServer({
            userId,
            completedStepIds: merged.completedArr,
            stepSessions: merged.sessions,
          });
        }
        return () => {
          window.removeEventListener("storage", reloadSessionsFromStorage);
          window.removeEventListener("roadmap_step_advanced", reloadSessionsFromStorage);
        };
      }
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const currentGen = ++reqGenRef.current;

    if (!snap) {
      setIsLoadingProgress(true);
    }

    void (async () => {
      try {
        const result = await store.fetchRoadmapProgress({
          userId,
          forceRefresh: Boolean(snap?.isStale) || retryNonce > 0,
          signal: controller.signal,
        });

        if (controller.signal.aborted || reqGenRef.current !== currentGen) return;

        setRoadmapLoadError(null);
        const latestLocal = readRoadmapProgressFromLocal(userId);
        const merged = mergeProgressData(
          latestLocal.completedStepIds,
          latestLocal.stepSessions,
          result.data.completedStepIds,
          result.data.stepSessions
        );

        setCompletedStepIds(merged.completedSet);
        setStepSessions(merged.sessions);
        setSelectedStep(findFirstUnfinishedStep(merged.completedSet));
        persistRoadmapProgressToLocal(userId, merged.completedArr, merged.sessions);

        const hasLocalAdditions =
          latestLocal.completedStepIds.some(
            (id) => !result.data.completedStepIds.includes(id)
          ) ||
          Object.entries(latestLocal.stepSessions).some(
            ([k, v]) => v > (result.data.stepSessions[k] || 0)
          );
        if (hasLocalAdditions) {
          void persistRoadmapProgressToServer({
            userId,
            completedStepIds: merged.completedArr,
            stepSessions: merged.sessions,
          });
        }
      } catch (err) {
        if (
          (err as { name?: string })?.name === "AbortError" ||
          controller.signal.aborted ||
          reqGenRef.current !== currentGen
        ) {
          return;
        }
        if (!snap && err instanceof RoadmapHttpError && (err.status === 503 || err.status >= 500)) {
          setRoadmapLoadError(err.message);
        }
      } finally {
        if (!controller.signal.aborted && reqGenRef.current === currentGen) {
          setIsLoadingProgress(false);
        }
      }
    })();

    return () => {
      controller.abort();
      window.removeEventListener("storage", reloadSessionsFromStorage);
      window.removeEventListener("roadmap_step_advanced", reloadSessionsFromStorage);
    };
  }, [userId, isAuthPending, retryNonce]);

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

  const totalStepsCount = ziczacSteps.length;
  const completedStepsCount = completedStepIds.size;
  const overallProgress =
    totalStepsCount > 0 ? Math.round((completedStepsCount / totalStepsCount) * 100) : 0;

  const nextActiveStep = useMemo(() => {
    if (!ziczacSteps || ziczacSteps.length === 0) return undefined;
    return (
      ziczacSteps.find((s) => !completedStepIds.has(s.id)) ||
      ziczacSteps[ziczacSteps.length - 1]
    );
  }, [ziczacSteps, completedStepIds]);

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
      isAuthPending,
      refetchRoadmap,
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
      isAuthPending,
      refetchRoadmap,
      overallProgress,
      totalStepsCount,
      completedStepsCount,
    ]
  );
}
