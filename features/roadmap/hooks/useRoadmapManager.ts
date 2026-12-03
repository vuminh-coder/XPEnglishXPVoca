"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { ZiczacPathStep, ZiczacStepProgress } from "../types";
import { CURATED_ROADMAP_STEPS } from "../data/curatedRoadmapPathway";
import {
  isAuthenticatedRoadmapUser,
  persistRoadmapProgressToLocal,
  persistRoadmapProgressToServer,
  readRoadmapProgressFromLocal,
} from "../utils/roadmapSessionSync";
import { useLegacyGoalPlanner } from "./useLegacyGoalPlanner";

export function useRoadmapManager(options: { includeLegacyPlan?: boolean } = {}) {
  const { includeLegacyPlan = false } = options;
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

        if (localCompleted.length > 0) {
          const firstUnfinished = CURATED_ROADMAP_STEPS.find((s) => !safeSet.has(s.id));
          if (firstUnfinished) {
            setSelectedStep((prev) =>
              prev.id === CURATED_ROADMAP_STEPS[0]?.id ? firstUnfinished : prev
            );
          }
        }
      } catch {}
    };

    reloadSessionsFromStorage();
    window.addEventListener("storage", reloadSessionsFromStorage);
    window.addEventListener("roadmap_step_advanced", reloadSessionsFromStorage);

    // Sync & merge multi-device Roadmap progress from PostgreSQL Neon when authenticated
    let isCancelled = false;
    if (isAuthenticatedRoadmapUser(userId)) {
      fetch("/api/roadmap/progress")
        .then((res) => (res.ok ? res.json() : null))
        .then((payload) => {
          if (isCancelled || !payload?.success || !payload?.data) return;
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
              mode: "merge",
            });
          }
        })
        .catch(() => {});
    }

    return () => {
      isCancelled = true;
      window.removeEventListener("storage", reloadSessionsFromStorage);
      window.removeEventListener("roadmap_step_advanced", reloadSessionsFromStorage);
    };
  }, [userId]);

  // Track steps already rewarded in this client session/localStorage to block toggle-off/on XP farming
  const hasStepClaimedReward = useCallback((stepId: string, uid?: string | null) => {
    if (typeof window === "undefined") return false;
    try {
      const key = `xp_ziczac_rewarded_steps_${uid || "guest"}`;
      const arr: string[] = JSON.parse(localStorage.getItem(key) || "[]");
      return arr.includes(stepId);
    } catch {
      return false;
    }
  }, []);

  const markStepClaimedReward = useCallback((stepId: string, uid?: string | null) => {
    if (typeof window === "undefined") return;
    try {
      const key = `xp_ziczac_rewarded_steps_${uid || "guest"}`;
      const set = new Set<string>(JSON.parse(localStorage.getItem(key) || "[]"));
      set.add(stepId);
      localStorage.setItem(key, JSON.stringify(Array.from(set)));
    } catch {}
  }, []);

  // Toggle Ziczac step completed
  const handleToggleStepCompleted = useCallback(
    (stepId: string) => {
      const step = stepByIdMap.get(stepId);
      const willBeCompleted = !completedStepIds.has(stepId);
      const total = step?.totalSessions || (step?.isCheckpoint ? 1 : 3);
      const currentUserId = useAuthStore.getState().user?.id;
      const alreadyRewarded = hasStepClaimedReward(stepId, currentUserId);

      const nextCompleted = new Set(completedStepIds);
      if (willBeCompleted) {
        nextCompleted.add(stepId);
      } else {
        nextCompleted.delete(stepId);
      }

      const nextSessions = {
        ...stepSessions,
        [stepId]: willBeCompleted ? total : 0,
      };

      setCompletedStepIds(nextCompleted);
      setStepSessions(nextSessions);

      const nextCompletedArr = Array.from(nextCompleted);
      persistRoadmapProgressToLocal(currentUserId, nextCompletedArr, nextSessions);
      void persistRoadmapProgressToServer({
        userId: currentUserId,
        completedStepIds: nextCompletedArr,
        stepSessions: nextSessions,
        mode: "replace",
      });

      if (willBeCompleted) {
        const xp = step ? step.xpReward : 25;
        if (!alreadyRewarded) {
          markStepClaimedReward(stepId, currentUserId);
          useAuthStore.getState().awardXp(xp);
        }
        useNotificationStore.getState().addToast({
          type: "success",
          title: alreadyRewarded
            ? `✅ ${step?.isCheckpoint ? "CỘT MỐC TỔNG HỢP" : "BÀI HỌC"} ĐÃ HOÀN THÀNH!`
            : `🎉 +${xp} XP ${step?.isCheckpoint ? "CỘT MỐC TỔNG HỢP" : "BÀI HỌC"} HOÀN THÀNH!`,
          message: `Đã hoàn thành ${step ? step.title : "chặng học"}.`,
        });
      } else {
        useNotificationStore.getState().addToast({
          type: "info",
          title: "Cập Nhật Trạng Thái",
          message: `Đã chuyển chặng ${step?.stepNumber} về trạng thái chưa hoàn thành.`,
        });
      }
    },
    [stepByIdMap, completedStepIds, stepSessions, hasStepClaimedReward, markStepClaimedReward]
  );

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

  // Advance a single session within a step (e.g. Session 1 -> 2 -> 3)
  const handleAdvanceStepSession = useCallback(
    (stepId: string) => {
      const step = stepByIdMap.get(stepId);
      const totalSessions = step?.totalSessions || (step?.isCheckpoint ? 1 : 3);
      const current = stepSessions[stepId] || 0;
      const nextSession = current + 1;
      const currentUserId = useAuthStore.getState().user?.id;

      // Award session XP (+15 XP)
      useAuthStore.getState().awardXp(15);

      const updatedSessions = {
        ...stepSessions,
        [stepId]: nextSession >= totalSessions ? totalSessions : nextSession,
      };
      setStepSessions(updatedSessions);
      persistRoadmapProgressToLocal(currentUserId, Array.from(completedStepIds), updatedSessions);
      void persistRoadmapProgressToServer({
        userId: currentUserId,
        stepSessions: { [stepId]: updatedSessions[stepId] },
        mode: "merge",
      });

      if (nextSession >= totalSessions) {
        if (!completedStepIds.has(stepId)) {
          handleToggleStepCompleted(stepId);
        }
      } else {
        useNotificationStore.getState().addToast({
          type: "success",
          title: `🌟 +15 XP VÒNG ${nextSession}/${totalSessions} HOÀN THÀNH!`,
          message: `Đã hoàn thành phiên học. Tiếp tục để mở khóa chặng tiếp theo!`,
        });
      }
    },
    [stepByIdMap, stepSessions, completedStepIds, handleToggleStepCompleted]
  );

  // 2. Backward compatibility with legacy phase structure (opt-in only)
  const legacyPlanner = useLegacyGoalPlanner(includeLegacyPlan);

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
      ...legacyPlanner,
      // Ziczac Pathway
      ziczacSteps,
      completedStepIds,
      stepSessions,
      selectedStep,
      setSelectedStep,
      handleToggleStepCompleted,
      handleAdvanceStepSession,
      getStepProgress,
      nextActiveStep,
      nextCheckpointStep,
      stepsUntilNextCheckpoint,
      // Shared Metrics
      overallProgress,
      totalStepsCount,
      completedStepsCount,
    }),
    [
      userId,
      legacyPlanner,
      ziczacSteps,
      completedStepIds,
      stepSessions,
      selectedStep,
      handleToggleStepCompleted,
      handleAdvanceStepSession,
      getStepProgress,
      nextActiveStep,
      nextCheckpointStep,
      stepsUntilNextCheckpoint,
      overallProgress,
      totalStepsCount,
      completedStepsCount,
    ]
  );
}
