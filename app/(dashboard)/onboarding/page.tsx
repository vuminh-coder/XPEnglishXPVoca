"use client";
import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useUserStore } from "@/stores/userStore";
import { useProfileCatalogStore } from "@/stores/profileCatalogStore";
import { useStudyPlanStore } from "@/stores/studyPlanStore";
import { useDashboardStore } from "@/stores/dashboardStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import {
  ONBOARDING_EXAM_CONFIGS,
  OnboardingExamTarget,
  PlacementLevelCode,
  WEEKLY_HOURS_OPTIONS,
} from "@/features/onboarding/data/placementQuestions";
import {
  ExistingOnboardingPlanSummary,
  OnboardingQuizStage,
} from "@/features/onboarding/components/OnboardingQuizStage";
import { OnboardingGoalStage } from "@/features/onboarding/components/OnboardingGoalStage";
import {
  CompletedOnboardingData,
  OnboardingResultStage,
} from "@/features/onboarding/components/OnboardingResultStage";

type OnboardingStage = "quiz" | "goal" | "result";

function normalizeExam(raw: unknown): OnboardingExamTarget {
  const s = String(raw || "TOEIC").toUpperCase();
  if (s === "IELTS") return "IELTS";
  if (s === "GENERAL") return "GENERAL";
  return "TOEIC";
}

function normalizeLevel(raw: unknown): PlacementLevelCode {
  const s = String(raw || "").toLowerCase();
  if (s.includes("adv") || s.includes("c1") || s.includes("c2")) return "Advanced";
  if (s.includes("beg") || s.includes("a1") || s.includes("a2")) return "Beginner";
  return "Intermediate";
}

function syncUserSettingsGoal(
  exam: OnboardingExamTarget,
  score: number,
  weeklyHours: number,
  userId?: string | null
) {
  if (typeof window === "undefined") return;
  try {
    const uid =
      userId?.trim() ||
      window.localStorage?.getItem("xp_voca_active_userId")?.trim() ||
      "local_user";
    const key = `xp_user_settings_${uid}`;
    const raw =
      localStorage.getItem(key) ??
      (uid === "local_user" ? localStorage.getItem("xp_user_settings") : null);
    const parsed = raw ? JSON.parse(raw) : {};
    const paceMatch = WEEKLY_HOURS_OPTIONS.find((w) => w.value === weeklyHours);
    const updated = {
      dailyGoal: exam === "GENERAL" ? score : parsed.dailyGoal || 10,
      dailyMinutes: paceMatch?.dailyMinutes || parsed.dailyMinutes || 15,
      darkMode: parsed.darkMode ?? false,
      notifyXp: parsed.notifyXp ?? true,
      notifyChallenge: parsed.notifyChallenge ?? true,
      notifyStreak: parsed.notifyStreak ?? true,
      ...parsed,
      ...(exam === "GENERAL" ? { dailyGoal: score } : {}),
      ...(paceMatch ? { dailyMinutes: paceMatch.dailyMinutes } : {}),
    };
    localStorage.setItem(key, JSON.stringify(updated));
  } catch {
    // ignore storage failures
  }
}

export default function OnboardingPage() {
  const router = useRouter();
  const { user, updateUserStats } = useUserStore();
  const setPlan = useStudyPlanStore((s) => s.setPlan);
  const resetDashboardState = useDashboardStore((s) => s.resetDashboardState);
  const { addToast } = useNotificationStore();

  const [stage, setStage] = useState<OnboardingStage>("quiz");
  const [goalMode, setGoalMode] = useState<"placement" | "quick_goal">("placement");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const [selectedLevel, setSelectedLevel] = useState<PlacementLevelCode>("Intermediate");
  const [targetExam, setTargetExam] = useState<OnboardingExamTarget>("TOEIC");
  const [targetScore, setTargetScore] = useState<number>(750);
  const [weeklyHours, setWeeklyHours] = useState<number>(5);

  const [existingPlan, setExistingPlan] = useState<ExistingOnboardingPlanSummary | null>(null);
  const [hasCompletedPlacement, setHasCompletedPlacement] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [completedResult, setCompletedResult] = useState<CompletedOnboardingData | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/onboarding/status", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!json?.success || !json.data) return;
        const { existingPlan: planSummary, hasCompletedPlacement: donePlacement } = json.data;
        setHasCompletedPlacement(Boolean(donePlacement));
        if (planSummary) {
          setExistingPlan(planSummary);
          const normExam = normalizeExam(planSummary.targetExam);
          const cfg =
            ONBOARDING_EXAM_CONFIGS.find((c) => c.id === normExam) ||
            ONBOARDING_EXAM_CONFIGS[0];
          setTargetExam(normExam);
          setSelectedLevel(normalizeLevel(planSummary.currentLevel));
          setTargetScore(
            typeof planSummary.targetScore === "number"
              ? planSummary.targetScore
              : cfg.defaultScore
          );
          if (typeof planSummary.weeklyHours === "number") {
            const closest =
              WEEKLY_HOURS_OPTIONS.find((w) => w.value >= planSummary.weeklyHours) ||
              WEEKLY_HOURS_OPTIONS[WEEKLY_HOURS_OPTIONS.length - 1];
            setWeeklyHours(closest.value);
          }
        }
      })
      .catch(() => {
        // Ignore abort / network warm-up misses
      });

    return () => controller.abort();
  }, []);

  const handleSelectAnswer = useCallback((questionId: number, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  }, []);

  const handleExamChange = useCallback((exam: OnboardingExamTarget) => {
    setTargetExam(exam);
    const cfg = ONBOARDING_EXAM_CONFIGS.find((c) => c.id === exam) || ONBOARDING_EXAM_CONFIGS[0];
    setTargetScore(cfg.defaultScore);
  }, []);

  const handleProceedToGoal = useCallback(() => {
    setGoalMode("placement");
    setSubmitError(null);
    setStage("goal");
  }, []);

  const handleSkipToQuickGoal = useCallback(() => {
    setGoalMode("quick_goal");
    setSubmitError(null);
    setStage("goal");
  }, []);

  const handleSubmitOnboarding = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: goalMode,
          answers: goalMode === "placement" ? answers : undefined,
          selectedLevel,
          targetExam,
          targetScore,
          weeklyHours,
        }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json.data) {
        setSubmitError(
          json?.error || "Không thể lưu đánh giá trình độ lúc này. Vui lòng thử lại."
        );
        return;
      }

      const payload = json.data;
      if (payload.studyPlan) {
        setPlan(payload.studyPlan);
      }
      if (payload.profile) {
        updateUserStats({
          totalXp: payload.profile.totalXp,
          level: payload.profile.level,
          title: payload.profile.title,
          coins: payload.profile.coins,
        });
      }

      resetDashboardState();
      useProfileCatalogStore.getState().markProfileOverviewStale(user?.id);
      if (typeof window !== "undefined") {
        localStorage.removeItem(`xp_voca_dashboard_overview_${user?.id || "guest"}`);
      }
      syncUserSettingsGoal(targetExam, targetScore, weeklyHours, user?.id);

      setHasCompletedPlacement(
        Boolean(payload.mode === "placement" || payload.isRetake || hasCompletedPlacement)
      );
      setCompletedResult({
        mode: payload.mode,
        evaluation: payload.evaluation,
        studyPlan: payload.studyPlan,
        xpAwarded: payload.xpAwarded || 0,
        isRetake: Boolean(payload.isRetake),
      });
      setStage("result");

      addToast({
        type: "success",
        title: `Trình độ: ${payload.evaluation.labelVn}`,
        message:
          payload.xpAwarded > 0
            ? `Đã lưu lộ trình 30 ngày • +${payload.xpAwarded} XP.`
            : "Đã cập nhật lộ trình 30 ngày.",
      });
    } catch {
      setSubmitError("Mất kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setGoalMode("placement");
    setSubmitError(null);
    setCompletedResult(null);
    setStage("quiz");
  };

  const stepIndex = stage === "quiz" ? 1 : stage === "goal" ? 2 : 3;

  return (
    <PageEntranceWrapper className="min-h-screen bg-canvas w-full pb-24 sm:pb-12">
      <div className="w-full max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 pt-5 sm:pt-6 space-y-6">
        {/* Top Unboxed Header + 3-Step Hairline Indicator */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-theme">
          <div className="space-y-1.5">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sub hover:text-brand-text transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại Dashboard</span>
            </Link>
            <h1 className="text-xl sm:text-2xl font-display font-black tracking-tight text-main">
              Đánh Giá Năng Lực &amp; Lộ Trình Học
            </h1>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
            <ol
              aria-label="Tiến trình thiết lập lộ trình"
              className="flex items-center gap-4 text-xs font-bold shrink-0"
            >
              {[
                { num: 1, label: "Trình độ" },
                { num: 2, label: "Mục tiêu" },
                { num: 3, label: "Kết quả" },
              ].map((s) => {
                const isActive = s.num === stepIndex;
                const isDone = s.num < stepIndex;
                return (
                  <li
                    key={s.num}
                    className={`inline-flex items-center gap-1.5 pb-1 border-b-2 transition-colors ${
                      isActive
                        ? "border-brand text-brand-text"
                        : isDone
                        ? "border-emerald-500 text-emerald-600 dark:text-emerald-400"
                        : "border-transparent text-muted-theme"
                    }`}
                  >
                    <span className="font-mono">{s.num}.</span>
                    <span>{s.label}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </header>

        {stage === "quiz" && (
          <OnboardingQuizStage
            currentIndex={currentIndex}
            setCurrentIndex={setCurrentIndex}
            answers={answers}
            onSelectAnswer={handleSelectAnswer}
            onProceedToGoal={handleProceedToGoal}
            onSkipToQuickGoal={handleSkipToQuickGoal}
            existingPlan={existingPlan}
            hasCompletedPlacement={hasCompletedPlacement}
          />
        )}

        {stage === "goal" && (
          <OnboardingGoalStage
            mode={goalMode}
            selectedLevel={selectedLevel}
            setSelectedLevel={setSelectedLevel}
            targetExam={targetExam}
            onChangeExam={handleExamChange}
            targetScore={targetScore}
            setTargetScore={setTargetScore}
            weeklyHours={weeklyHours}
            setWeeklyHours={setWeeklyHours}
            isSubmitting={isSubmitting}
            submitError={submitError}
            onBackToQuiz={() => {
              setGoalMode("placement");
              setStage("quiz");
            }}
            onSubmit={handleSubmitOnboarding}
          />
        )}

        {stage === "result" && completedResult && (
          <OnboardingResultStage
            result={completedResult}
            onRetake={handleRetake}
            onGoDashboard={() => router.push("/dashboard")}
          />
        )}
      </div>
    </PageEntranceWrapper>
  );
}
