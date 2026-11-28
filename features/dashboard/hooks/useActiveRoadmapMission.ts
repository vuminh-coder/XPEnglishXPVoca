"use client";

import { useMemo } from "react";
import { CURATED_ROADMAP_STEPS } from "@/features/roadmap/data/curatedRoadmapPathway";
import { readRoadmapProgressFromLocal } from "@/features/roadmap/utils/roadmapSessionSync";
import type { ActiveRoadmapMissionInfo } from "@/features/dashboard/components/DashboardMissionDeck";

export function useActiveRoadmapMission(
  userId: string | undefined,
  isMounted: boolean,
  chartDataVersion: number,
  currentTask: string | null
) {
  const activeRoadmapMission = useMemo<ActiveRoadmapMissionInfo | null>(() => {
    void chartDataVersion;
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
    const currentPart =
      totalParts > 1 && doneSessions >= 1
        ? Math.min(totalParts, doneSessions + 1)
        : 1;

    const practiceUrl =
      currentPart > 1
        ? activeStep.practicePath.replace("part=1", `part=${currentPart}`)
        : activeStep.practicePath;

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
  }, [isMounted, userId, chartDataVersion]);

  const effectiveCustomTask = useMemo(() => {
    if (
      !currentTask ||
      currentTask === "Luyện nghe chép Dictation 10 phút & ôn tập từ vựng"
    ) {
      return null;
    }
    return currentTask;
  }, [currentTask]);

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
