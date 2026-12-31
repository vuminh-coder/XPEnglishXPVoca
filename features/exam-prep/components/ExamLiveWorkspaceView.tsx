"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { BookOpen, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  ExamPaper,
  SkillType,
  ExamWorkspaceSkeleton,
} from "@/features/exam-prep";
import {
  calculateExamResult,
  ExamResultSummary,
  UserExamAnswers,
} from "@/features/exam-prep/utils/examScoringEngine";
import {
  persistAiExamPaper,
  resolveExamPaperSynchronously,
} from "@/features/exam-prep/utils/examPaperLookup";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUiStore } from "@/stores/uiStore";
import { useExamCatalogStore } from "@/stores/examCatalogStore";
import { ExamWorkspaceTopBar } from "@/features/exam-prep/components/workspace/ExamWorkspaceTopBar";
import { ExamQuestionWorkspace } from "@/features/exam-prep/components/workspace/ExamQuestionWorkspace";
import {
  ExamDesktopAnswerSheet,
  ExamMobileAnswerDrawer,
} from "@/features/exam-prep/components/workspace/ExamAnswerSheet";
import { ExamMobileThumbBar } from "@/features/exam-prep/components/workspace/ExamMobileThumbBar";
import { ExamSubmitConfirmModal } from "@/features/exam-prep/components/shared/ExamSubmitConfirmModal";

function formatTime(totalSec: number): string {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export interface ExamLiveWorkspaceViewProps {
  examId: string;
  initialPaper?: ExamPaper | null;
  activeSkillsOverride?: SkillType[];
  onQuitToHub?: () => void;
}

export function ExamLiveWorkspaceView({
  examId,
  initialPaper = null,
  activeSkillsOverride,
  onQuitToHub,
}: ExamLiveWorkspaceViewProps) {
  const router = useRouter();
  const { user, awardXp, awardCoins, addPracticeTime } = useUserStore();
  const { addToast } = useNotificationStore();
  const { setSidebarCollapsed, setHideBottomNav } = useUiStore();
  const {
    filters,
    fetchExamDetail,
    startExam,
    quitExamToHub,
    setLastSubmittedResult,
    markExamCachesStale,
  } = useExamCatalogStore();

  const effectiveSkills =
    activeSkillsOverride && activeSkillsOverride.length > 0
      ? activeSkillsOverride
      : filters.activeSkills;

  const [examPaper, setExamPaper] = useState<ExamPaper | null>(
    () => initialPaper || resolveExamPaperSynchronously(examId),
  );
  const [prevSyncKey, setPrevSyncKey] = useState<string>(
    `${examId}::${initialPaper?.id || ""}`,
  );
  const [isLoadingExam, setIsLoadingExam] = useState<boolean>(
    () => !(initialPaper || resolveExamPaperSynchronously(examId)),
  );
  const [examNotFound, setExamNotFound] = useState<boolean>(false);

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<UserExamAnswers>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Record<string, boolean>>({});
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    const syncPaper = initialPaper || resolveExamPaperSynchronously(examId);
    return syncPaper ? syncPaper.timeLimitMinutes * 60 : 0;
  });
  const [timeSpentSeconds, setTimeSpentSeconds] = useState<number>(0);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] = useState<boolean>(false);
  const [showAnswerSheet, setShowAnswerSheet] = useState<boolean>(true);
  const [showMobileWorkspaceSheet, setShowMobileWorkspaceSheet] = useState<boolean>(false);
  const [isSubmittingExam, setIsSubmittingExam] = useState<boolean>(false);

  const initializedExamIdRef = useRef<string | null>(null);
  const autoSubmitRef = useRef<() => void>(() => {});
  const autoSubmittedForExamRef = useRef<string | null>(null);

  // Derived render-time sync when route examId / initialPaper prop changes
  const nextSyncKey = `${examId}::${initialPaper?.id || ""}`;
  if (nextSyncKey !== prevSyncKey) {
    setPrevSyncKey(nextSyncKey);
    const nextSync = initialPaper || resolveExamPaperSynchronously(examId);
    if (nextSync && nextSync.questions?.length > 0) {
      setExamPaper(nextSync);
      setIsLoadingExam(false);
      setExamNotFound(false);
      setCurrentQuestionIndex(0);
      setUserAnswers({});
      setFlaggedQuestions({});
      setSecondsRemaining(nextSync.timeLimitMinutes * 60);
      setTimeSpentSeconds(0);
    } else {
      setExamPaper(null);
      setIsLoadingExam(!examId.startsWith("ai_exam_"));
      setExamNotFound(examId.startsWith("ai_exam_"));
    }
  }

  // Sync Zustand store + persist AI snapshot + fetch DB updates in background
  useEffect(() => {
    let cancelled = false;
    const syncPaper = initialPaper || resolveExamPaperSynchronously(examId);
    if (syncPaper && syncPaper.questions?.length > 0) {
      if (initializedExamIdRef.current !== syncPaper.id) {
        initializedExamIdRef.current = syncPaper.id;
        startExam(syncPaper);
        autoSubmittedForExamRef.current = null;
      }
      if (syncPaper.id.startsWith("ai_exam_")) {
        persistAiExamPaper(syncPaper);
        return;
      }
    }

    if (!examId.startsWith("ai_exam_")) {
      void fetchExamDetail(examId).then((fetched) => {
        if (cancelled) return;
        if (fetched && fetched.questions?.length > 0) {
          setExamPaper(fetched);
          setIsLoadingExam(false);
          setExamNotFound(false);
          if (initializedExamIdRef.current !== fetched.id) {
            initializedExamIdRef.current = fetched.id;
            startExam(fetched);
            setCurrentQuestionIndex(0);
            setUserAnswers({});
            setFlaggedQuestions({});
            setSecondsRemaining(fetched.timeLimitMinutes * 60);
            setTimeSpentSeconds(0);
            autoSubmittedForExamRef.current = null;
          }
        } else if (!syncPaper) {
          setIsLoadingExam(false);
          setExamNotFound(true);
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [examId, initialPaper, fetchExamDetail, startExam]);

  // Collapse main sidebar & hide bottom nav on focus test workspace
  useEffect(() => {
    setSidebarCollapsed(true);
    setHideBottomNav(true);
    return () => {
      setSidebarCollapsed(false);
      setHideBottomNav(false);
    };
  }, [setSidebarCollapsed, setHideBottomNav]);

  const filteredQuestions = useMemo(() => {
    if (!examPaper) return [];
    const matched = examPaper.questions.filter(
      (q) => effectiveSkills.length === 0 || effectiveSkills.includes(q.section),
    );
    return matched.length > 0 ? matched : examPaper.questions;
  }, [examPaper, effectiveSkills]);

  // Countdown Timer
  useEffect(() => {
    if (!examPaper || isLoadingExam || examNotFound) return;
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
      setTimeSpentSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [examPaper, isLoadingExam, examNotFound]);

  useEffect(() => {
    if (
      examPaper &&
      secondsRemaining === 0 &&
      timeSpentSeconds > 0 &&
      autoSubmittedForExamRef.current !== examPaper.id
    ) {
      autoSubmittedForExamRef.current = examPaper.id;
      autoSubmitRef.current();
    }
  }, [examPaper, secondsRemaining, timeSpentSeconds]);

  const handleSelectAnswer = (questionId: string, choice?: string) => {
    setUserAnswers((prev) => {
      if (!choice) {
        const next = { ...prev };
        delete next[questionId];
        return next;
      }
      return {
        ...prev,
        [questionId]: choice as "A" | "B" | "C" | "D",
      };
    });
  };

  // Keyboard shortcuts for MCQ items (A/B/C/D or 1/2/3/4)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!examPaper) return;
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (
        activeTag === "input" ||
        activeTag === "textarea" ||
        (document.activeElement as HTMLElement)?.isContentEditable
      ) {
        return;
      }
      const q = filteredQuestions[currentQuestionIndex];
      if (!q || q.section === "SPEAKING" || q.section === "WRITING") return;
      if (e.key === "1" || e.key.toUpperCase() === "A") handleSelectAnswer(q.id, "A");
      if (e.key === "2" || e.key.toUpperCase() === "B") handleSelectAnswer(q.id, "B");
      if (e.key === "3" || e.key.toUpperCase() === "C") handleSelectAnswer(q.id, "C");
      if (e.key === "4" || e.key.toUpperCase() === "D") handleSelectAnswer(q.id, "D");
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [examPaper, filteredQuestions, currentQuestionIndex]);

  const handleToggleFlag = (questionId: string) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const handleReturnToHub = () => {
    setShowSubmitConfirmModal(false);
    quitExamToHub();
    if (onQuitToHub) {
      onQuitToHub();
      return;
    }
    router.push("/study/exam-prep");
  };

  const handleSubmitExam = async () => {
    if (!examPaper || isSubmittingExam) return;
    setIsSubmittingExam(true);

    const result = calculateExamResult(
      examPaper,
      userAnswers,
      timeSpentSeconds,
      effectiveSkills,
      flaggedQuestions,
    );

    const isRealUser = Boolean(
      user?.id &&
        user.id !== "local_user" &&
        !user.id.startsWith("local_user") &&
        !user.id.startsWith("guest"),
    );
    const uid =
      (isRealUser ? user?.id?.trim() : "") ||
      (typeof window !== "undefined" && typeof window.localStorage?.getItem === "function"
        ? window.localStorage.getItem("xp_voca_active_userId")?.trim()
        : "") ||
      "local_user";

    setLastSubmittedResult(result, examPaper, uid);

    try {
      if (typeof window !== "undefined" && typeof window.sessionStorage?.setItem === "function") {
        if (examPaper.id.startsWith("ai_exam_")) {
          persistAiExamPaper(examPaper);
        }
        window.sessionStorage.setItem(
          `xp_latest_exam_result_${uid}`,
          JSON.stringify({
            ownerUserId: uid,
            result,
            paper: examPaper,
          }),
        );
      }
    } catch (e) {
      console.warn("Session storage save error:", e);
    }

    if (!isRealUser) {
      if (awardXp && result.xpAwarded) awardXp(result.xpAwarded);
      if (awardCoins && result.coinsAwarded) awardCoins(result.coinsAwarded);
      if (addPracticeTime && timeSpentSeconds > 0) {
        const isIeltsSpeaking =
          examPaper.type.includes("IELTS") && examPaper.title.toLowerCase().includes("speaking");
        const isIeltsWriting =
          examPaper.type.includes("IELTS") && examPaper.title.toLowerCase().includes("writing");
        const examSkill = isIeltsSpeaking ? "speaking" : isIeltsWriting ? "writing" : "dictation";
        addPracticeTime(Math.max(1, Math.round(timeSpentSeconds / 60)), examSkill);
      }
    }

    let persistedOk = !isRealUser;
    let finalXpToast = result.xpAwarded;
    let finalCoinsToast = result.coinsAwarded;
    let errorToastMsg: string | null = null;

    if (isRealUser) {
      try {
        const res = await fetch("/api/exams/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            examId: examPaper.id,
            aiExamToken: examPaper.aiExamToken,
            examTitle: examPaper.title,
            examType: examPaper.type,
            totalScore: result.scaledScore,
            maxScore: result.maxScore,
            accuracyPercent: result.accuracyPercent,
            timeSpentSeconds,
            scaledScore: result.scaledScore,
            listeningScore: result.listeningScore,
            readingScore: result.readingScore,
            speakingScore: result.speakingScore,
            writingScore: result.writingScore,
            answers: result.questionResults.map((qr) => ({
              questionId: qr.questionId,
              userChoice: qr.userChoice,
              isCorrect: qr.isCorrect,
              section: qr.section,
            })),
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json?.success) {
          persistedOk = true;
          finalXpToast = typeof json.xpAwarded === "number" ? json.xpAwarded : result.xpAwarded;
          finalCoinsToast =
            typeof json.coinsAwarded === "number" ? json.coinsAwarded : result.coinsAwarded;
          const syncedResult: ExamResultSummary = {
            ...result,
            scaledScore: typeof json.verifiedScore === "number" ? json.verifiedScore : result.scaledScore,
            accuracyPercent:
              typeof json.accuracyPercent === "number" ? json.accuracyPercent : result.accuracyPercent,
            xpAwarded: finalXpToast,
            coinsAwarded: finalCoinsToast,
          };
          setLastSubmittedResult(syncedResult, examPaper, uid);
          try {
            if (typeof window !== "undefined" && typeof window.sessionStorage?.setItem === "function") {
              window.sessionStorage.setItem(
                `xp_latest_exam_result_${uid}`,
                JSON.stringify({
                  ownerUserId: uid,
                  result: syncedResult,
                  paper: examPaper,
                }),
              );
            }
          } catch {}
          if (json?.profile) {
            useUserStore.getState().updateUserStats({
              totalXp: json.profile.totalXp,
              level: json.profile.level,
              title: json.profile.title,
              coins: json.profile.coins,
              minutesStudied: json.profile.minutesStudied,
            });
            useUserStore.getState().syncStreak(true);
          }
        } else {
          errorToastMsg = json?.error || "Không thể lưu điểm thi lên máy chủ lúc này.";
        }
      } catch {
        errorToastMsg = "Lỗi kết nối máy chủ khi nộp bài thi.";
      }
    }

    if (errorToastMsg) {
      addToast({
        type: "warning",
        title: "Chưa lưu được lên máy chủ",
        message: `${errorToastMsg} Điểm xem trước: ${result.scaledScore}/${result.maxScore}.`,
      });
    } else if (persistedOk) {
      addToast({
        type: "success",
        title:
          finalXpToast > 0
            ? `Nộp bài thành công! +${finalXpToast} XP (+${finalCoinsToast} Vàng)`
            : "Nộp bài thành công!",
        message: `Điểm: ${result.scaledScore}/${result.maxScore} • Đang mở trang chấm bài...`,
      });
    }

    setShowSubmitConfirmModal(false);
    setIsSubmittingExam(false);
    markExamCachesStale(examPaper.id);

    // Always route to dedicated grading/result page for this exam
    router.push(`/study/exam-prep/${encodeURIComponent(examPaper.id)}/result`);
  };

  useEffect(() => {
    autoSubmitRef.current = () => {
      addToast({
        type: "warning",
        title: "Hết giờ làm bài!",
        message: "Đang tự động nộp bài và chuyển sang trang chấm điểm...",
      });
      void handleSubmitExam();
    };
  });

  if (isLoadingExam) {
    return <ExamWorkspaceSkeleton />;
  }

  if (examNotFound || !examPaper) {
    return (
      <div className="w-full min-h-screen bg-canvas flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-14 h-14 rounded-2xl bg-brand-tint text-brand-text flex items-center justify-center mb-4">
          <BookOpen className="w-7 h-7" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-main mb-2 font-display">
          Không tìm thấy đề thi yêu cầu
        </h2>
        <p className="text-xs sm:text-sm text-sub max-w-md mb-6 leading-relaxed">
          Mã đề &quot;{examId}&quot; không tồn tại hoặc đã hết hạn phiên đề AI tạm thời. Vui lòng chọn đề thi khác từ thư viện.
        </p>
        <button
          type="button"
          onClick={handleReturnToHub}
          className="px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại phòng luyện thi</span>
        </button>
      </div>
    );
  }

  const currentQ = filteredQuestions[currentQuestionIndex];

  return (
    <div className="w-full min-h-[100dvh] lg:h-[100dvh] lg:max-h-[100dvh] flex flex-col lg:overflow-hidden bg-canvas animate-section-reveal font-sans select-none">
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 lg:overflow-hidden">
        <section className="flex flex-col flex-1 min-w-0 h-full min-h-0 bg-canvas relative lg:overflow-hidden">
          <ExamWorkspaceTopBar
            selectedExam={examPaper}
            secondsRemaining={secondsRemaining}
            formatTime={formatTime}
            showAnswerSheet={showAnswerSheet}
            setShowAnswerSheet={setShowAnswerSheet}
            onRequestSubmitConfirm={() => setShowSubmitConfirmModal(true)}
          />

          <div className="flex-1 min-h-0 lg:overflow-y-auto px-3 sm:px-6 lg:px-10 py-4 sm:py-6 pb-24 lg:pb-8">
            {currentQ && (
              <ExamQuestionWorkspace
                examType={examPaper.type.includes("IELTS") ? "IELTS" : "TOEIC"}
                question={currentQ}
                currentQuestionIndex={currentQuestionIndex}
                totalQuestions={filteredQuestions.length}
                answeredCount={Object.keys(userAnswers).length}
                userChoice={userAnswers[currentQ.id]}
                onSelectAnswer={(choice) => handleSelectAnswer(currentQ.id, choice)}
                isFlagged={!!flaggedQuestions[currentQ.id]}
                onToggleFlag={() => handleToggleFlag(currentQ.id)}
                onPrevQuestion={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                onNextQuestion={() =>
                  setCurrentQuestionIndex((prev) =>
                    Math.min(filteredQuestions.length - 1, prev + 1),
                  )
                }
                onRequestSubmit={() => setShowSubmitConfirmModal(true)}
              />
            )}
          </div>
        </section>

        {showAnswerSheet && (
          <ExamDesktopAnswerSheet
            questions={filteredQuestions}
            currentQuestionIndex={currentQuestionIndex}
            onSelectQuestion={(idx) => setCurrentQuestionIndex(idx)}
            userAnswers={userAnswers}
            flaggedQuestions={flaggedQuestions}
          />
        )}
      </div>

      <ExamMobileAnswerDrawer
        isOpen={showMobileWorkspaceSheet}
        onClose={() => setShowMobileWorkspaceSheet(false)}
        questions={filteredQuestions}
        currentQuestionIndex={currentQuestionIndex}
        onSelectQuestion={(idx) => setCurrentQuestionIndex(idx)}
        userAnswers={userAnswers}
        flaggedQuestions={flaggedQuestions}
      />

      {currentQ && (
        <ExamMobileThumbBar
          currentQuestionIndex={currentQuestionIndex}
          totalQuestions={filteredQuestions.length}
          isFlagged={!!flaggedQuestions[currentQ.id]}
          onToggleFlag={() => handleToggleFlag(currentQ.id)}
          onPrevQuestion={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
          onNextQuestion={() =>
            setCurrentQuestionIndex((prev) =>
              Math.min(filteredQuestions.length - 1, prev + 1),
            )
          }
          onOpenSheet={() => setShowMobileWorkspaceSheet(true)}
          onRequestSubmit={() => setShowSubmitConfirmModal(true)}
          answeredCount={Object.keys(userAnswers).length}
        />
      )}

      <ExamSubmitConfirmModal
        isOpen={showSubmitConfirmModal}
        onClose={() => setShowSubmitConfirmModal(false)}
        onQuit={handleReturnToHub}
        onSubmit={handleSubmitExam}
        isSubmitting={isSubmittingExam}
        answeredCount={Object.keys(userAnswers).length}
        totalCount={filteredQuestions.length}
        flaggedCount={Object.values(flaggedQuestions).filter(Boolean).length}
      />
    </div>
  );
}
