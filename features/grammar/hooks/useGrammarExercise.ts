"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { GrammarExercise, GrammarLevel } from "../types/grammarTypes";
import { useUserStore } from "@/stores/userStore";
import { addSkillPracticeSession } from "@/stores/skillChartStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useGrammarProgressStore } from "@/stores/grammarProgressStore";

interface UseGrammarExerciseProps {
  topicId: string;
  topicLevel: GrammarLevel;
  isActive: boolean;
  onSuccessGenerate?: () => void;
}

export function useGrammarExercise({
  topicId,
  topicLevel,
  isActive,
  onSuccessGenerate,
}: UseGrammarExerciseProps) {
  const { awardXp } = useUserStore();
  const { addToast } = useNotificationStore();
  const { recordQuizResult } = useGrammarProgressStore();

  // Frame 0 Synchronous Cache Probe from Zustand RAM Store
  const initialSession = useMemo(() => {
    if (!topicId) return null;
    return useGrammarProgressStore.getState().getExerciseSession(topicId);
  }, [topicId]);

  const [exercises, setExercises] = useState<GrammarExercise[]>(() => initialSession?.exercises || []);
  const [currentIndex, setCurrentIndex] = useState<number>(() => initialSession?.currentIndex || 0);
  const [answers, setAnswers] = useState<Record<number, string>>(() => initialSession?.answers || {});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<number, boolean>>(() => initialSession?.checkedQuestions || {});
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState<boolean>(() => Boolean(initialSession?.showResults));
  const [submitted, setSubmitted] = useState<boolean>(() => Boolean(initialSession?.submitted));

  // Synchronize exercise state updates to Zustand RAM store
  useEffect(() => {
    if (topicId && exercises.length > 0) {
      useGrammarProgressStore.getState().saveExerciseSession(topicId, {
        exercises,
        currentIndex,
        answers,
        checkedQuestions,
        showResults,
        submitted,
      });
    }
  }, [topicId, exercises, currentIndex, answers, checkedQuestions, showResults, submitted]);

  const generateExercises = useCallback(async () => {
    if (!topicId) return;
    setLoading(true);
    setExercises([]);
    setCurrentIndex(0);
    setAnswers({});
    setCheckedQuestions({});
    setShowResults(false);
    setSubmitted(false);
    useGrammarProgressStore.getState().clearExerciseSession(topicId);

    try {
      const res = await fetch("/api/ai/grammar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topicId, level: topicLevel }),
      });

      if (!res.ok) throw new Error("API error");
      const data = await res.json();

      if (data.exercises && data.exercises.length > 0) {
        setExercises(data.exercises);
        useGrammarProgressStore.getState().saveExerciseSession(topicId, {
          exercises: data.exercises,
          currentIndex: 0,
          answers: {},
          checkedQuestions: {},
          showResults: false,
          submitted: false,
        });
        if (onSuccessGenerate) {
          onSuccessGenerate();
        }
      } else {
        throw new Error("No exercises returned");
      }
    } catch {
      addToast({
        type: "error",
        title: "Lỗi tạo đề",
        message: "Không thể tạo bài tập AI. Vui lòng thử lại sau.",
      });
    } finally {
      setLoading(false);
    }
  }, [topicId, topicLevel, addToast, onSuccessGenerate]);

  const handleSelectOption = useCallback(
    (exerciseId: number, option: string) => {
      if (submitted) return;
      if (answers[exerciseId]) return;
      setAnswers((prev) => ({ ...prev, [exerciseId]: option }));
      setCheckedQuestions((prev) => ({ ...prev, [exerciseId]: true }));
    },
    [submitted, answers]
  );

  const handleSubmitQuiz = useCallback(async () => {
    if (submitted || exercises.length === 0) return;
    setSubmitted(true);
    setShowResults(true);

    let correctCount = 0;
    exercises.forEach((ex) => {
      if (answers[ex.id] === ex.correctAnswer) correctCount++;
    });

    const computedXp = correctCount * 5 + 10;
    const finalScore = exercises.length > 0 ? Math.round((correctCount / exercises.length) * 100) : 0;
    const currentUser = useUserStore.getState().user;
    const isAuthenticatedUser = Boolean(currentUser?.id && currentUser.id !== "local_user");

    // Save to local grammar progress store & mark catalog SWR stale
    recordQuizResult(topicId, correctCount, exercises.length);
    void import("@/stores/grammarCatalogStore")
      .then((m) => m.useGrammarCatalogStore.getState().markGrammarCachesStale(topicId))
      .catch(() => {});

    if (!isAuthenticatedUser) {
      // Guest: update local state once without firing server APIs
      awardXp(computedXp, "writing");
      useUserStore.getState().addPracticeTime(3, "writing");
      addToast({
        type: "xp",
        title: `+${computedXp} XP!`,
        message: `Hoàn thành bài luyện! Đúng ${correctCount}/${exercises.length} câu.`,
      });
      return;
    }

    // Authenticated: Single Source of Truth on /api/ai/grammar/progress (avoids double XP with awardXp)
    try {
      const res = await fetch("/api/ai/grammar/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId,
          level: topicLevel,
          score: finalScore,
          xpEarned: computedXp,
        }),
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        addToast({
          type: "warning",
          title:
            res.status === 429
              ? "Thao tác quá nhanh"
              : "Chưa đồng bộ được điểm thưởng",
          message:
            json?.error ||
            `Đạt ${correctCount}/${exercises.length} câu (${finalScore}%). Không có XP ảo nào được cộng khi máy chủ gián đoạn.`,
        });
        return;
      }

      const serverXp = typeof json.xpEarned === "number" ? json.xpEarned : 0;

      if (json.profile) {
        useUserStore.getState().updateUserStats({
          totalXp: json.profile.totalXp,
          minutesStudied: json.profile.minutesStudied,
          level: json.profile.level,
          ...(typeof json.profile.title === "string" ? { title: json.profile.title } : {}),
          ...(typeof json.profile.coins === "number" ? { coins: json.profile.coins } : {}),
          currentStreak: json.profile.currentStreak,
        });
      }

      if (serverXp > 0) {
        useUserStore.getState().syncStreak(true);
        addSkillPracticeSession(currentUser?.id, "writing", 3, serverXp);
        addToast({
          type: "xp",
          title: `+${serverXp} XP!`,
          message: `Hoàn thành bài luyện! Đúng ${correctCount}/${exercises.length} câu.`,
        });
      } else if (finalScore < 60) {
        addToast({
          type: "info",
          title: "Chưa đạt ngưỡng nhận XP",
          message: `Đúng ${correctCount}/${exercises.length} câu (${finalScore}%). Đạt từ 60% trở lên để mở khóa XP chuyên đề.`,
        });
      } else {
        addToast({
          type: "info",
          title: "Hoàn thành ôn tập chuyên đề",
          message: json.replayQuotaReached
            ? `Đúng ${correctCount}/${exercises.length} câu (${finalScore}%). Bạn đã đạt trần XP ôn lại ngữ pháp hôm nay.`
            : `Đúng ${correctCount}/${exercises.length} câu (${finalScore}%).`,
        });
      }
    } catch (err) {
      console.warn("Failed to sync grammar progress to server:", err);
      addToast({
        type: "warning",
        title: "Mất kết nối máy chủ",
        message: `Đúng ${correctCount}/${exercises.length} câu (${finalScore}%). Không thể đồng bộ XP lúc này.`,
      });
    }
  }, [submitted, exercises, answers, awardXp, topicId, topicLevel, recordQuizResult, addToast]);

  const handleNext = useCallback(() => {
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else if (Object.keys(answers).length >= exercises.length) {
      handleSubmitQuiz();
    }
  }, [currentIndex, exercises.length, answers, handleSubmitQuiz]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleReset = useCallback(() => {
    setExercises([]);
    setCurrentIndex(0);
    setAnswers({});
    setCheckedQuestions({});
    setShowResults(false);
    setSubmitted(false);
    if (topicId) {
      useGrammarProgressStore.getState().clearExerciseSession(topicId);
    }
  }, [topicId]);

  // Keyboard navigation for Practice mode
  useEffect(() => {
    if (!isActive || exercises.length === 0 || submitted) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      const currentEx = exercises[currentIndex];
      if (!currentEx) return;

      const isAnswered = Boolean(answers[currentEx.id]);

      if (e.code === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
        return;
      }

      if (e.code === "ArrowRight") {
        e.preventDefault();
        handleNext();
        return;
      }

      if (!isAnswered) {
        let optIndex = -1;
        if (e.key === "1" || e.key.toUpperCase() === "A") optIndex = 0;
        if (e.key === "2" || e.key.toUpperCase() === "B") optIndex = 1;
        if (e.key === "3" || e.key.toUpperCase() === "C") optIndex = 2;
        if (e.key === "4" || e.key.toUpperCase() === "D") optIndex = 3;

        if (optIndex >= 0 && optIndex < currentEx.options.length) {
          e.preventDefault();
          handleSelectOption(currentEx.id, currentEx.options[optIndex]);
        }
      } else {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          handleNext();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isActive,
    exercises,
    currentIndex,
    answers,
    submitted,
    handlePrev,
    handleNext,
    handleSelectOption,
  ]);

  return {
    exercises,
    currentIndex,
    setCurrentIndex,
    answers,
    checkedQuestions,
    loading,
    showResults,
    submitted,
    generateExercises,
    handleSelectOption,
    handleSubmitQuiz,
    handleNext,
    handlePrev,
    handleReset,
  };
}
