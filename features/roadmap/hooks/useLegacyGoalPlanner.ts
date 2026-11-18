"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useStudyPlanStore } from "@/stores/studyPlanStore";
import { generateGoalSpecificRoadmap } from "../data/roadmapGenerators";
import {
  RoadmapTask,
  TargetCategory,
  TargetExam,
  TargetRoadmapPhase,
} from "../types";

/**
 * Isolated legacy goal-based planner state & handlers (opt-in only).
 * Kept separate from Ziczac pathway state so active `/roadmap` users do not
 * bear legacy state updates or unnecessary store subscriptions.
 */
export function useLegacyGoalPlanner(includeLegacyPlan: boolean) {
  const plan = useStudyPlanStore((s) => s.plan);
  const isLoading = useStudyPlanStore((s) => s.isLoading);
  const generatePlan = useStudyPlanStore((s) => s.generatePlan);
  const loadPlan = useStudyPlanStore((s) => s.loadPlan);

  const [targetCategory, setTargetCategory] = useState<TargetCategory>("EXAM");
  const [targetExam, setTargetExam] = useState<TargetExam>("TOEIC");
  const [targetScore, setTargetScore] = useState<string>("750");
  const [currentLevel, setCurrentLevel] = useState<string>("A2 Elementary");
  const [weeklyHours, setWeeklyHours] = useState<number>(5);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);

  const [manualPhases, setManualPhases] = useState<TargetRoadmapPhase[] | null>(null);
  const [selectedTask, setSelectedTask] = useState<RoadmapTask | null>(null);

  const hasMountedRef = useRef(false);
  useEffect(() => {
    if (!includeLegacyPlan || hasMountedRef.current) return;
    hasMountedRef.current = true;
    loadPlan();
  }, [includeLegacyPlan, loadPlan]);

  const syncedPlanPhases = useMemo(() => {
    if (!includeLegacyPlan || !plan?.targetExam) return null;
    return generateGoalSpecificRoadmap(
      plan.targetExam,
      String(plan.targetScore || "750"),
      targetCategory
    );
  }, [includeLegacyPlan, plan, targetCategory]);

  const defaultLegacyPhases = useMemo(
    () => (includeLegacyPlan ? generateGoalSpecificRoadmap("TOEIC", "750", "EXAM") : []),
    [includeLegacyPlan]
  );

  const phases = manualPhases ?? syncedPlanPhases ?? defaultLegacyPhases;
  const effectiveSelectedTask = selectedTask ?? phases[0]?.tasks[0] ?? null;

  const handleGenerate = useCallback(
    (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      const targetDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      const numericScore = parseFloat(targetScore) || 750;

      generatePlan({
        targetExam,
        targetScore: numericScore,
        targetDate,
        currentLevel,
        weeklyHours,
      });

      const newPhases = generateGoalSpecificRoadmap(
        targetExam,
        targetScore,
        targetCategory
      );
      setManualPhases(newPhases);
      if (newPhases[0]?.tasks[0]) {
        setSelectedTask(newPhases[0].tasks[0]);
      }

      setIsFormOpen(false);
      useAuthStore.getState().awardXp(15);
      useNotificationStore.getState().addToast({
        type: "success",
        title: "Khởi Tạo Lộ Trình AI",
        message: `Đã khởi tạo lộ trình học AI cho ${targetExam} Target ${targetScore} thành công! (+15 XP)`,
      });
    },
    [targetExam, targetScore, targetCategory, currentLevel, weeklyHours, generatePlan]
  );

  const handleToggleTaskCompleted = useCallback(
    (taskId: string) => {
      const targetTask = phases.flatMap((p) => p.tasks).find((t) => t.id === taskId);
      const isNowCompleted = targetTask ? !targetTask.isCompleted : false;
      const xpAwarded = targetTask?.xpReward ?? 25;

      setManualPhases((prev) => {
        const source = prev ?? syncedPlanPhases ?? defaultLegacyPhases;
        return source.map((phase) => ({
          ...phase,
          tasks: phase.tasks.map((t) =>
            t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
          ),
        }));
      });

      if (isNowCompleted && targetTask) {
        useAuthStore.getState().awardXp(xpAwarded);
        useNotificationStore.getState().addToast({
          type: "success",
          title: `🎉 +${xpAwarded} XP BÀI HỌC HOÀN THÀNH!`,
          message: `Đã hoàn thành bài học "Ngày ${targetTask.dayNum}: ${targetTask.title}".`,
        });
      }

      useStudyPlanStore.getState().toggleTask(taskId, isNowCompleted);
    },
    [phases, syncedPlanPhases, defaultLegacyPhases]
  );

  const currentActiveExam = plan?.targetExam || targetExam;
  const currentActiveScore = String(plan?.targetScore || targetScore);

  return useMemo(
    () => ({
      plan,
      isLoading,
      targetCategory,
      setTargetCategory,
      targetExam,
      setTargetExam,
      targetScore,
      setTargetScore,
      currentLevel,
      setCurrentLevel,
      weeklyHours,
      setWeeklyHours,
      isFormOpen,
      setIsFormOpen,
      phases,
      selectedTask: effectiveSelectedTask,
      setSelectedTask,
      handleGenerate,
      handleToggleTaskCompleted,
      currentActiveExam,
      currentActiveScore,
    }),
    [
      plan,
      isLoading,
      targetCategory,
      targetExam,
      targetScore,
      currentLevel,
      weeklyHours,
      isFormOpen,
      phases,
      effectiveSelectedTask,
      handleGenerate,
      handleToggleTaskCompleted,
      currentActiveExam,
      currentActiveScore,
    ]
  );
}
