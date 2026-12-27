import { CURATED_ROADMAP_STEPS } from "../data/curatedRoadmapPathway";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useRoadmapCatalogStore } from "@/stores/roadmapCatalogStore";

export const STORAGE_KEY_COMPLETED_STEPS = "xp_ziczac_completed_steps";
export const STORAGE_KEY_STEP_SESSIONS = "xp_ziczac_step_sessions";

export function isAuthenticatedRoadmapUser(userId?: string | null): userId is string {
  return Boolean(
    userId &&
      userId !== "local_user" &&
      userId !== "guest_user" &&
      !userId.startsWith("guest")
  );
}

export function getScopedCompletedStepsKey(userId?: string | null): string {
  return isAuthenticatedRoadmapUser(userId)
    ? `${STORAGE_KEY_COMPLETED_STEPS}_${userId}`
    : STORAGE_KEY_COMPLETED_STEPS;
}

export function getScopedStepSessionsKey(userId?: string | null): string {
  return isAuthenticatedRoadmapUser(userId)
    ? `${STORAGE_KEY_STEP_SESSIONS}_${userId}`
    : STORAGE_KEY_STEP_SESSIONS;
}

export interface SyncStepSessionParams {
  themeId?: string;
  unitNumber?: number;
  lessonId?: string;
  skillType:
    | "MATCH"
    | "SENTENCE"
    | "VOCAB"
    | "LISTENING"
    | "STORY"
    | "SPEAKING"
    | "CHECKPOINT";
  completedPart: number;
  totalParts?: number;
  checkpointScore?: number;
  checkpointPassed?: boolean;
}

export interface SyncStepSessionResult {
  stepId?: string;
  completedSessions: number;
  totalSessions: number;
  isCompleted: boolean;
}

/**
 * Safely reads scoped Roadmap progress from localStorage for the given user.
 * Authenticated users read strictly from user-scoped keys with zero fallback to guest keys.
 */
export function readRoadmapProgressFromLocal(userId?: string | null): {
  completedStepIds: string[];
  stepSessions: Record<string, number>;
} {
  if (typeof window === "undefined") {
    return { completedStepIds: [], stepSessions: {} };
  }

  const isAuth = isAuthenticatedRoadmapUser(userId);
  const completedKey = isAuth
    ? getScopedCompletedStepsKey(userId)
    : STORAGE_KEY_COMPLETED_STEPS;
  const sessionsKey = isAuth
    ? getScopedStepSessionsKey(userId)
    : STORAGE_KEY_STEP_SESSIONS;

  let completedStepIds: string[] = [];
  const stepSessions: Record<string, number> = {};

  try {
    const rawCompleted = localStorage.getItem(completedKey);
    if (rawCompleted) {
      const parsed = JSON.parse(rawCompleted);
      if (Array.isArray(parsed)) {
        completedStepIds = parsed.filter((id): id is string => typeof id === "string");
      }
    }
  } catch {}

  try {
    const rawSessions = localStorage.getItem(sessionsKey);
    if (rawSessions) {
      const parsed = JSON.parse(rawSessions);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        for (const [k, v] of Object.entries(parsed)) {
          if (typeof k === "string" && Number.isFinite(Number(v))) {
            stepSessions[k] = Number(v);
          }
        }
      }
    }
  } catch {}

  return { completedStepIds, stepSessions };
}

export function persistRoadmapProgressToLocal(
  userId: string | null | undefined,
  completedStepIds: string[],
  stepSessions: Record<string, number>
): void {
  if (typeof window === "undefined") return;
  const isAuth = isAuthenticatedRoadmapUser(userId);
  const targetCompletedKey = isAuth
    ? getScopedCompletedStepsKey(userId)
    : STORAGE_KEY_COMPLETED_STEPS;
  const targetSessionsKey = isAuth
    ? getScopedStepSessionsKey(userId)
    : STORAGE_KEY_STEP_SESSIONS;

  try {
    const safeCompleted = Array.isArray(completedStepIds)
      ? completedStepIds.filter((id): id is string => typeof id === "string")
      : [];
    const rawCompleted = JSON.stringify(safeCompleted);
    localStorage.setItem(targetCompletedKey, rawCompleted);

    const safeSessions =
      stepSessions && typeof stepSessions === "object" && !Array.isArray(stepSessions)
        ? stepSessions
        : {};
    const rawSessions = JSON.stringify(safeSessions);
    localStorage.setItem(targetSessionsKey, rawSessions);
  } catch {
    // Storage quota handled gracefully
  }
}

export async function persistRoadmapProgressToServer(params: {
  userId?: string | null;
  completedStepIds?: string[];
  stepSessions?: Record<string, number>;
  checkpointScores?: Record<string, number>;
}): Promise<{ xpAwarded: number; coinsAwarded: number } | null> {
  if (typeof window === "undefined" || !isAuthenticatedRoadmapUser(params.userId)) {
    return null;
  }
  try {
    const res = await fetch("/api/roadmap/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        completedStepIds: params.completedStepIds,
        stepSessions: params.stepSessions,
        checkpointScores: params.checkpointScores,
        mode: "merge",
      }),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) {
      return null;
    }

    useRoadmapCatalogStore.getState().markRoadmapProgressStale(params.userId);

    if (json.profile && typeof json.profile === "object") {
      useAuthStore.getState().updateUserStats({
        totalXp: json.profile.totalXp,
        level: json.profile.level,
        title: json.profile.title,
        coins: json.profile.coins,
      });
    }

    const xpAwarded = Number(json.milestoneReward?.xpAwarded || 0);
    const coinsAwarded = Number(json.milestoneReward?.coinsAwarded || 0);
    if (xpAwarded > 0 || coinsAwarded > 0) {
      const units = Array.isArray(json.milestoneReward?.checkpoints)
        ? json.milestoneReward.checkpoints
            .map((c: { unitNumber?: number }) => `Unit ${c.unitNumber}`)
            .join(", ")
        : "Cột mốc";
      useNotificationStore.getState().addToast({
        type: "success",
        title: `🏆 Thưởng Cột Mốc ${units}!`,
        message: `Nhận +${xpAwarded} XP & +${coinsAwarded} Xu từ máy chủ khi chinh phục bài thi tổng hợp.`,
      });
      return { xpAwarded, coinsAwarded };
    }
    return null;
  } catch (err) {
    console.warn("[RoadmapSync] Background DB sync notice:", err);
    return null;
  }
}

/**
 * Checks whether completing a practice lesson should synchronize into the Roadmap:
 * allowed when opened with explicit Roadmap URL context (`unitNumber`/`themeId`)
 * OR when the targeted lesson matches the learner's currently unlocked `CURRENT` step.
 */
export function isRoadmapContextOrCurrentStep(params: {
  themeId?: string;
  unitNumber?: number;
  lessonId?: string;
  skillType: SyncStepSessionParams["skillType"];
}): boolean {
  if (typeof window === "undefined") return false;
  if (params.unitNumber || (params.themeId && params.themeId.trim().length > 0)) {
    return true;
  }

  const userId = useAuthStore.getState().user?.id;
  const initialLocalProgress = readRoadmapProgressFromLocal(userId);
  const completedSet = new Set(initialLocalProgress.completedStepIds);
  const currentStep = CURATED_ROADMAP_STEPS.find((s) => !completedSet.has(s.id));
  if (!currentStep || currentStep.skillType !== params.skillType) {
    return false;
  }
  if (!params.lessonId) return false;
  return (
    currentStep.practicePath.includes(`id=${params.lessonId}`) ||
    currentStep.practicePath.includes(`/${params.lessonId}?`) ||
    currentStep.practicePath.endsWith(`/${params.lessonId}`)
  );
}

/**
 * Automatically synchronizes game and lesson completion progress with the Roadmap S-Curve step sessions.
 * Allows Part 1 completion in WordLink, SentenceBuilder, Practice, Dictation, Shadowing, or Reading
 * to advance the step session in localStorage, which dynamically updates getStepPracticeUrl on the roadmap.
 */
export function syncRoadmapSessionProgress({
  themeId,
  unitNumber,
  lessonId,
  skillType,
  completedPart,
  totalParts = 2,
  checkpointScore,
  checkpointPassed,
}: SyncStepSessionParams): SyncStepSessionResult {
  if (typeof window === "undefined") {
    return { completedSessions: completedPart, totalSessions: totalParts, isCompleted: false };
  }

  const userId = useAuthStore.getState().user?.id;
  const initialLocalProgress = readRoadmapProgressFromLocal(userId);

  // Find step in CURATED_ROADMAP_STEPS: prefer exact lessonId match before generic unitNumber/themeId fallback
  const matchesSkill = (s: (typeof CURATED_ROADMAP_STEPS)[number]) => s.skillType === skillType;
  const matchesLessonId = (s: (typeof CURATED_ROADMAP_STEPS)[number]) =>
    Boolean(
      lessonId &&
        (s.practicePath.includes(`id=${lessonId}`) ||
          s.practicePath.includes(`/${lessonId}?`) ||
          s.practicePath.endsWith(`/${lessonId}`))
    );

  let step =
    (lessonId
      ? CURATED_ROADMAP_STEPS.find(
          (s) =>
            matchesSkill(s) &&
            matchesLessonId(s) &&
            (!unitNumber || s.unitNumber === unitNumber)
        )
      : undefined) ||
    CURATED_ROADMAP_STEPS.find((s) => {
      if (!matchesSkill(s)) return false;
      if (unitNumber && s.unitNumber === unitNumber) {
        return true;
      }
      if (themeId && s.practicePath.includes(`theme=${themeId}`)) {
        return true;
      }
      return matchesLessonId(s);
    });

  // Fallback for direct navigation without URL params: find the first incomplete step matching skillType
  if (!step && !unitNumber && !themeId && !lessonId) {
    const completedSet = new Set(initialLocalProgress.completedStepIds);
    step =
      CURATED_ROADMAP_STEPS.find(
        (s) => s.skillType === skillType && !completedSet.has(s.id)
      ) || CURATED_ROADMAP_STEPS.find((s) => s.skillType === skillType);
  }

  if (!step) {
    return { completedSessions: completedPart, totalSessions: totalParts, isCompleted: false };
  }

  const stepId = step.id;
  const targetTotal = step.totalSessions || totalParts || 1;

  try {
    const sessions: Record<string, number> = { ...initialLocalProgress.stepSessions };
    const completedSteps: string[] = [...initialLocalProgress.completedStepIds];

    // Do not advance/mark CHECKPOINT completed when user failed below pass threshold
    if (skillType === "CHECKPOINT" && checkpointPassed === false) {
      if (typeof checkpointScore === "number") {
        void persistRoadmapProgressToServer({
          userId,
          checkpointScores: { [stepId]: Math.round(checkpointScore) },
        });
      }
      return {
        stepId,
        completedSessions: sessions[stepId] || 0,
        totalSessions: targetTotal,
        isCompleted: completedSteps.includes(stepId),
      };
    }

    // 1. Update step sessions
    const currentSessions = sessions[stepId] || 0;
    const newSessions = Math.min(targetTotal, Math.max(currentSessions, completedPart));
    sessions[stepId] = newSessions;

    // 2. Check if all sessions are completed
    let isCompleted = completedSteps.includes(stepId);
    if (newSessions >= targetTotal) {
      isCompleted = true;
      if (!completedSteps.includes(stepId)) {
        completedSteps.push(stepId);
      }
    }

    persistRoadmapProgressToLocal(userId, completedSteps, sessions);
    useRoadmapCatalogStore.getState().markRoadmapProgressStale(userId);

    // Non-blocking background sync to Neon DB when authenticated
    void persistRoadmapProgressToServer({
      userId,
      completedStepIds: completedSteps,
      stepSessions: { [stepId]: newSessions },
      checkpointScores:
        typeof checkpointScore === "number"
          ? { [stepId]: Math.round(checkpointScore) }
          : undefined,
    });

    // 3. Dispatch custom event so same-tab reactive listeners update once (leaving storage event for cross-tab sync)
    window.dispatchEvent(
      new CustomEvent("roadmap_step_advanced", {
        detail: { stepId, completedSessions: newSessions, totalSessions: targetTotal, isCompleted },
      })
    );

    return { stepId, completedSessions: newSessions, totalSessions: targetTotal, isCompleted };
  } catch (err) {
    console.warn("Failed to sync roadmap session progress", err);
    return { stepId, completedSessions: completedPart, totalSessions: targetTotal, isCompleted: false };
  }
}
