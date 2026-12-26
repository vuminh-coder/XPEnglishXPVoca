"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { Wand2, X, BookOpen } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  MOCK_EXAM_PAPERS,
  ExamPaper,
  SkillType,
  AdaptiveExamPrepSkeleton,
} from "@/features/exam-prep";
import {
  calculateExamResult,
  ExamResultSummary,
  UserExamAnswers,
} from "@/features/exam-prep/utils/examScoringEngine";
import { useUserStore } from "@/stores/userStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUiStore } from "@/stores/uiStore";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { StudySuiteNavTabs } from "@/shared/components/layout/nav-tabs/StudySuiteNavTabs";
import {
  EditorialCarouselRow,
  EDITORIAL_GRID_5_CLASS,
} from "@/features/listening/components/EditorialMediaCatalog";

// Extracted Sub-Components
import { ExamConfiguratorBanner } from "@/features/exam-prep/components/hub/ExamConfiguratorBanner";
import { ExamFilterToolbar } from "@/features/exam-prep/components/hub/ExamFilterToolbar";
import { ExamPaperCard } from "@/features/exam-prep/components/hub/ExamPaperCard";
import { ExamWorkspaceTopBar } from "@/features/exam-prep/components/workspace/ExamWorkspaceTopBar";
import { ExamQuestionWorkspace } from "@/features/exam-prep/components/workspace/ExamQuestionWorkspace";
import {
  ExamDesktopAnswerSheet,
  ExamMobileAnswerDrawer,
} from "@/features/exam-prep/components/workspace/ExamAnswerSheet";
import { ExamMobileThumbBar } from "@/features/exam-prep/components/workspace/ExamMobileThumbBar";
import { ExamSubmitConfirmModal } from "@/features/exam-prep/components/shared/ExamSubmitConfirmModal";
import { useExamCatalogStore } from "@/stores/examCatalogStore";
import { afterAbove, topDown } from "@/shared/lib/topDown";
import { ExamCategoryRowsSkeleton } from "@/features/exam-prep/components/skeletons";

function ExamPrepContent() {
  const { user, awardXp, awardCoins, addPracticeTime } = useUserStore();
  const { addToast } = useNotificationStore();
  const { setSidebarCollapsed, setHideBottomNav } = useUiStore();
  const searchParams = useSearchParams();
  const router = useRouter();

  // SWR In-Memory Store & Persistent Catalog State
  const {
    examPapers,
    isExamPapersLoading,
    selectedExam,
    activeMode,
    filters,
    fetchExamPapers,
    fetchExamDetail,
    startExam,
    quitExamToHub,
    setLastSubmittedResult,
    setFilterType,
    setSearchQuery,
    setConfigMode,
    toggleSkill,
    setAiTopic,
    setAiTargetScore,
    setAiQuestionCount,
  } = useExamCatalogStore();

  const {
    filterType,
    searchQuery,
    configMode,
    activeSkills,
    aiTopic,
    aiTargetScore,
    aiQuestionCount,
  } = filters;

  // Live Workspace Local Run State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<UserExamAnswers>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<
    Record<string, boolean>
  >({});
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [timeSpentSeconds, setTimeSpentSeconds] = useState<number>(0);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] =
    useState<boolean>(false);
  const [showAnswerSheet, setShowAnswerSheet] = useState<boolean>(true);
  const [showMobileWorkspaceSheet, setShowMobileWorkspaceSheet] =
    useState<boolean>(false);

  // AI Generation & Submit Locks
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [isSubmittingExam, setIsSubmittingExam] = useState<boolean>(false);
  const autoSubmitRef = useRef<() => void>(() => {});
  const autoSubmittedForExamRef = useRef<string | null>(null);

  // Strict top-down SWR revalidation: if ?id= is active, prioritize exam detail strictly before catalog refresh
  useEffect(() => {
    const idParam = searchParams?.get("id") || searchParams?.get("examId");
    if (idParam) return;
    void fetchExamPapers();
  }, [fetchExamPapers, searchParams]);

  const showHubRows = topDown([isExamPapersLoading && examPapers.length === 0]);

  // Submit Exam and Persist Results
  const handleSubmitExam = async () => {
    if (!selectedExam || isSubmittingExam) return;
    setIsSubmittingExam(true);

    const result = calculateExamResult(
      selectedExam,
      userAnswers,
      timeSpentSeconds,
    );

    const isRealUser = Boolean(
      user?.id &&
        user.id !== "local_user" &&
        !user.id.startsWith("local_user") &&
        !user.id.startsWith("guest")
    );
    const uid =
      (isRealUser ? user?.id?.trim() : "") ||
      (typeof window !== "undefined"
        ? window.localStorage?.getItem("xp_voca_active_userId")?.trim()
        : "") ||
      "local_user";

    setLastSubmittedResult(result, selectedExam, uid);
    setShowSubmitConfirmModal(false);

    // Save to user-scoped SessionStorage for Result Page
    try {
      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          `xp_latest_exam_result_${uid}`,
          JSON.stringify({
            ownerUserId: uid,
            result,
            paper: selectedExam,
          }),
        );
      }
    } catch (e) {
      console.warn("Session storage save error:", e);
    }

    // Award XP & Coins locally only for Guest sessions; authenticated sessions sync authoritatively from /api/exams/attempts
    if (!isRealUser) {
      if (awardXp && result.xpAwarded) {
        awardXp(result.xpAwarded);
      }
      if (awardCoins && result.coinsAwarded) {
        awardCoins(result.coinsAwarded);
      }
      if (addPracticeTime && timeSpentSeconds > 0) {
        const isIeltsSpeaking =
          selectedExam.type.includes("IELTS") &&
          selectedExam.title.toLowerCase().includes("speaking");
        const isIeltsWriting =
          selectedExam.type.includes("IELTS") &&
          selectedExam.title.toLowerCase().includes("writing");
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
            examId: selectedExam.id,
            aiExamToken: selectedExam.aiExamToken,
            examTitle: selectedExam.title,
            examType: selectedExam.type,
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
          setLastSubmittedResult(syncedResult, selectedExam, uid);
          try {
            if (typeof window !== "undefined") {
              sessionStorage.setItem(
                `xp_latest_exam_result_${uid}`,
                JSON.stringify({
                  ownerUserId: uid,
                  result: syncedResult,
                  paper: selectedExam,
                })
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
          errorToastMsg =
            json?.error || "Không thể lưu điểm thi lên máy chủ lúc này.";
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
        message: `Điểm số: ${result.scaledScore}/${result.maxScore}. Đang chuyển đến bảng phân tích...`,
      });
    }

    setIsSubmittingExam(false);

    // Navigate to dedicated result dashboard
    const examIndex = MOCK_EXAM_PAPERS.findIndex((p) => p.id === selectedExam.id);
    const idParam = examIndex >= 0 ? (examIndex + 1).toString() : selectedExam.id;
    router.push(`/study/exam-prep/result?id=${encodeURIComponent(idParam)}`);
  };

  // Auto Submit when Time Expires
  const handleAutoSubmitExam = () => {
    addToast({
      type: "warning",
      title: "Hết giờ làm bài!",
      message: "Hệ thống đang tự động nộp bài và tính điểm chính thức...",
    });
    void handleSubmitExam();
  };

  useEffect(() => {
    autoSubmitRef.current = handleAutoSubmitExam;
  });

  // Select Option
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

  // Countdown Timer (interval keyed strictly to activeMode without per-second teardown)
  useEffect(() => {
    if (activeMode !== "WORKSPACE") return;
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => (prev <= 1 ? 0 : prev - 1));
      setTimeSpentSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeMode]);

  useEffect(() => {
    if (
      activeMode === "WORKSPACE" &&
      selectedExam &&
      secondsRemaining === 0 &&
      timeSpentSeconds > 0 &&
      autoSubmittedForExamRef.current !== selectedExam.id
    ) {
      autoSubmittedForExamRef.current = selectedExam.id;
      autoSubmitRef.current();
    }
  }, [activeMode, selectedExam, secondsRemaining, timeSpentSeconds]);

  // Automatically manage sidebar collapse and hide mobile bottom nav in Focus Exam Workspace
  useEffect(() => {
    const isWorkspace = activeMode === "WORKSPACE";
    setSidebarCollapsed(isWorkspace);
    setHideBottomNav(isWorkspace);
    return () => {
      setSidebarCollapsed(false);
      setHideBottomNav(false);
    };
  }, [activeMode, setSidebarCollapsed, setHideBottomNav]);

  // Active Questions filtered by selected skills (Fallback to all questions if matching)
  const filteredQuestions = useMemo(
    () =>
      selectedExam
        ? selectedExam.questions.filter(
            (q) => activeSkills.length === 0 || activeSkills.includes(q.section),
          )
        : [],
    [selectedExam, activeSkills],
  );

  // Keyboard Shortcuts for Options in Workspace
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeMode === "WORKSPACE" && selectedExam) {
        const currentQ = filteredQuestions[currentQuestionIndex];
        if (
          !currentQ ||
          currentQ.section === "SPEAKING" ||
          currentQ.section === "WRITING"
        )
          return;

        if (e.key === "1" || e.key.toUpperCase() === "A")
          handleSelectAnswer(currentQ.id, "A");
        if (e.key === "2" || e.key.toUpperCase() === "B")
          handleSelectAnswer(currentQ.id, "B");
        if (e.key === "3" || e.key.toUpperCase() === "C")
          handleSelectAnswer(currentQ.id, "C");
        if (e.key === "4" || e.key.toUpperCase() === "D")
          handleSelectAnswer(currentQ.id, "D");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeMode,
    selectedExam,
    currentQuestionIndex,
    filteredQuestions,
  ]);

  // Toggle Skill Selection
  const handleToggleSkill = (skill: SkillType) => {
    toggleSkill(skill);
  };

  // Start Exam
  const handleStartExam = (paper: ExamPaper) => {
    autoSubmittedForExamRef.current = null;
    startExam(paper);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setFlaggedQuestions({});
    setSecondsRemaining(paper.timeLimitMinutes * 60);
    setTimeSpentSeconds(0);
  };

  useEffect(() => {
    const idParam = searchParams?.get("id") || searchParams?.get("examId");
    if (!idParam) return;
    const numericIdx = Number.parseInt(idParam, 10);
    const expectedId =
      !Number.isNaN(numericIdx) &&
      numericIdx >= 1 &&
      numericIdx <= MOCK_EXAM_PAPERS.length
        ? MOCK_EXAM_PAPERS[numericIdx - 1].id
        : idParam;

    if (!selectedExam || selectedExam.id !== expectedId) {
      void afterAbove(
        fetchExamDetail(idParam).then((paper) => {
          if (paper) {
            handleStartExam(paper);
          }
        }),
        () => fetchExamPapers()
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, selectedExam, fetchExamDetail]);

  // Toggle Flag Question
  const handleToggleFlag = (questionId: string) => {
    setFlaggedQuestions((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  // Return to Hub
  const handleReturnToHub = () => {
    quitExamToHub();
    setShowSubmitConfirmModal(false);
  };



  // Generate AI Exam
  const handleGenerateAiExam = async () => {
    setIsAiGenerating(true);
    try {
      const res = await fetch("/api/ai/exam-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: aiTopic,
          targetScore: aiTargetScore,
          questionCount: aiQuestionCount,
          examType: "TOEIC",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        throw new Error("Vui lòng đăng nhập để sử dụng Gemini AI tạo đề thi.");
      }
      if (res.ok && data.success && data.data?.questions) {
        const signedExamId =
          typeof data.data.examId === "string" && data.data.examId.startsWith("ai_exam_")
            ? data.data.examId
            : `ai_exam_${Date.now()}`;
        const newPaper: ExamPaper = {
          id: signedExamId,
          aiExamToken: typeof data.data.aiExamToken === "string" ? data.data.aiExamToken : undefined,
          title: data.data.title || `AI Generated Test - ${aiTopic}`,
          type: "TOEIC_MINI",
          level: "Intermediate",
          timeLimitMinutes: Math.ceil(aiQuestionCount * 0.8),
          totalQuestions: data.data.questions.length,
          maxScore: 990,
          description: `Đề thi ngẫu nhiên AI tạo theo chủ đề ${aiTopic} • Mục tiêu ${aiTargetScore}.`,
          categoryBadge: "AI Generated",
          tags: ["AI", aiTopic, "Custom"],
          supportedSkills: activeSkills,
          questions: data.data.questions,
        };
        handleStartExam(newPaper);
      } else {
        throw new Error(data.error || "Tạo đề thi thất bại");
      }
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Lỗi tạo đề AI",
        message: err.message || "Vui lòng thử lại sau.",
      });
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Filtered Exam List (Dynamically filtered by activeSkills matrix)
  const filteredExams = examPapers.filter((exam) => {
    const matchesType =
      filterType === "ALL" ||
      exam.type === filterType ||
      (filterType === "TOEIC_LR" &&
        (exam.type === "TOEIC_LR" || exam.type === "TOEIC_MINI")) ||
      (filterType === "IELTS_FULL" && exam.type.startsWith("IELTS")) ||
      (filterType === "TOEIC_SPEAKING_WRITING" &&
        (exam.type === "TOEIC_SPEAKING_WRITING" || exam.type.includes("SW"))) ||
      (filterType === "TOEIC_FULL" && exam.type === "TOEIC_FULL");

    const matchesSearch =
      searchQuery.trim() === "" ||
      exam.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exam.tags.some((t) =>
        t.toLowerCase().includes(searchQuery.toLowerCase()),
      );

    return matchesType && matchesSearch;
  });

  // Categorized topic carousels when viewing ALL without active search query
  const isDefaultCarouselMode = filterType === "ALL" && searchQuery.trim() === "";
  const topicSections = [
    {
      id: "toeic-lr",
      badge: "TOEIC L&R",
      badgeClass: "bg-brand-tint text-brand-text border-brand-subtle",
      title: "ETS TOEIC Nghe & Đọc",
      papers: examPapers.filter(
        (e) =>
          e.type === "TOEIC_FULL" ||
          e.type === "TOEIC_LR" ||
          e.type === "TOEIC_MINI" ||
          (!e.type.startsWith("IELTS") && e.type !== "TOEIC_SPEAKING_WRITING")
      ),
    },
    {
      id: "ielts-academic",
      badge: "IELTS",
      badgeClass: "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200/70 dark:border-indigo-800/40",
      title: "IELTS Academic & General Full Test",
      papers: examPapers.filter(
        (e) => e.type.startsWith("IELTS") && e.type !== "IELTS_SPEAKING" && e.type !== "IELTS_WRITING"
      ),
    },
    {
      id: "speaking-writing",
      badge: "SPEAKING & WRITING",
      badgeClass: "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200/70 dark:border-purple-800/40",
      title: "Luyện Nói & Viết AI Chuẩn Quốc Tế",
      papers: examPapers.filter(
        (e) =>
          e.type === "TOEIC_SPEAKING_WRITING" ||
          e.type === "IELTS_SPEAKING" ||
          e.type === "IELTS_WRITING"
      ),
    },
  ];

  // Time formatter
  const formatTime = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const currentQ = filteredQuestions[currentQuestionIndex];

  return (
    <PageEntranceWrapper
      className={`min-h-screen bg-canvas px-0 relative select-none font-sans ${
        activeMode === "WORKSPACE" ? "pb-0" : "space-y-3.5 pb-16 md:pb-6"
      }`}
    >
      {/* ========================================================================= */}
      {/* MODE 1: EXAM HUB / TEST PICKER LIST */}
      {/* ========================================================================= */}
      {activeMode === "HUB" && (
        <div>
          {/* 0. MOBILE-ONLY TOP HEADER (Hidden on Desktop >= 1024px per Catalog/Studio Rule) */}
          <AppTopHeader
            className="lg:hidden"
            showGamificationStats={false}
            hideMobileSearch={true}
            rightMobileContent={
              <button
                type="button"
                onClick={() => setConfigMode(configMode === "AI_GEN" ? "PRESET" : "AI_GEN")}
                className={`h-8 px-3 rounded-full text-xs flex items-center gap-1 cursor-pointer transition-all shrink-0 ${
                  configMode === "AI_GEN"
                    ? "bg-surface-input text-main border border-theme font-semibold"
                    : "bg-brand hover:bg-brand-hover font-semibold text-[var(--color-primary-contrast)]"
                }`}
                title={configMode === "AI_GEN" ? "Đóng studio tạo đề AI" : "Mở studio biên soạn đề AI"}
              >
                {configMode === "AI_GEN" ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    <span>Đóng</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Tạo AI</span>
                  </>
                )}
              </button>
            }
          >
            <StudySuiteNavTabs showPracticeTab={true} />
          </AppTopHeader>

          {/* MAIN CONTAINER */}
          <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 pt-3 sm:pt-4 lg:pt-6">
            {/* INLINE STUDIO HEADER (Replaces Desktop AppTopHeader for spacious distraction-free canvas) */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
                <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
                  Thi thử đề chuẩn
                </h1>
                <span className="text-xs font-medium text-sub tabular-nums">
                  {examPapers.length} bộ đề TOEIC & IELTS
                </span>
              </div>

              <button
                type="button"
                onClick={() => setConfigMode(configMode === "AI_GEN" ? "PRESET" : "AI_GEN")}
                className={`hidden lg:flex h-9 px-4 rounded-full text-xs sm:text-[0.8125rem] items-center gap-1.5 cursor-pointer transition-all shrink-0 font-semibold active:scale-95 ${
                  configMode === "AI_GEN"
                    ? "bg-surface-input hover:bg-surface text-main border border-theme"
                    : "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)]"
                }`}
                title={configMode === "AI_GEN" ? "Đóng studio tạo đề AI" : "Mở studio biên soạn đề AI"}
              >
                {configMode === "AI_GEN" ? (
                  <>
                    <X className="w-3.5 h-3.5" />
                    <span>Đóng Tạo Đề</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Tạo Đề Mới AI</span>
                  </>
                )}
              </button>
            </div>
            {/* 1. HERO BENTO BANNER & CONFIGURATOR STUDIO */}
            <ExamConfiguratorBanner
              configMode={configMode}
              setConfigMode={setConfigMode}
              activeSkills={activeSkills}
              onToggleSkill={handleToggleSkill}
              aiTopic={aiTopic}
              setAiTopic={setAiTopic}
              aiTargetScore={aiTargetScore}
              setAiTargetScore={setAiTargetScore}
              aiQuestionCount={aiQuestionCount}
              setAiQuestionCount={setAiQuestionCount}
              isAiGenerating={isAiGenerating}
              onGenerateAiExam={handleGenerateAiExam}
            />

            {/* 2. SEARCH & FILTER BAR */}
            <ExamFilterToolbar
              filterType={filterType}
              setFilterType={setFilterType}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              totalCount={examPapers.length}
              filteredCount={filteredExams.length}
              onRefresh={fetchExamPapers}
            />

            {/* 3. TOPIC CAROUSELS (Default 5-per-row swipeable) vs FILTERED GRID */}
            {!showHubRows(0) ? (
              <ExamCategoryRowsSkeleton />
            ) : filteredExams.length === 0 ? (
              <div className="py-16 text-center text-sub text-xs px-4">
                <BookOpen className="w-10 h-10 mx-auto text-muted-theme/50 mb-3" />
                <p className="font-bold text-sm sm:text-base text-main">
                  Không tìm thấy bộ đề thi nào phù hợp
                </p>
                <p className="mt-1 text-sub">
                  Hãy thử đổi từ khóa tìm kiếm, chọn lại kỹ năng hoặc đặt lại danh mục đề thi.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setFilterType("ALL");
                    setSearchQuery("");
                  }}
                  className="mt-4 px-5 py-2.5 rounded-full bg-brand hover:bg-brand-hover active:scale-95 text-[var(--color-primary-contrast)] text-xs font-semibold cursor-pointer transition-all"
                >
                  Xem tất cả đề thi
                </button>
              </div>
            ) : isDefaultCarouselMode ? (
              <div key="exam-carousels" className="space-y-6 sm:space-y-7 pt-1 animate-section-reveal">
                {topicSections.map((section) => (
                  <EditorialCarouselRow
                    key={section.id}
                    ariaLabelPrefix={section.title}
                    items={section.papers}
                    headerLeft={
                      <>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[0.6875rem] font-bold font-sans uppercase tracking-wide border shrink-0 ${section.badgeClass}`}
                        >
                          {section.badge}
                        </span>
                        <h2 className="text-[0.9375rem] sm:text-lg font-extrabold text-main font-display truncate">
                          {section.title}
                        </h2>
                      </>
                    }
                    renderItem={(exam) => (
                      <ExamPaperCard exam={exam} onStartExam={handleStartExam} />
                    )}
                  />
                ))}
              </div>
            ) : (
              <div key={`exam-filtered-${filterType}`} className={`${EDITORIAL_GRID_5_CLASS} pt-1 animate-section-reveal`}>
                {filteredExams.map((exam) => (
                  <ExamPaperCard
                    key={exam.id}
                    exam={exam}
                    onStartExam={handleStartExam}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: LIVE TEST WORKSPACE (BORDERLESS STUDIO + SLIM RIGHT DOCK LIKE /study/reading/[id]) */}
      {/* ========================================================================= */}
      {activeMode === "WORKSPACE" && selectedExam && (
        <div className="w-full min-h-[100dvh] lg:h-[100dvh] lg:max-h-[100dvh] flex flex-col lg:overflow-hidden bg-canvas animate-section-reveal">
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 lg:overflow-hidden">
            {/* LEFT PANEL: STICKY 52PX TOPBAR + SCROLLABLE QUESTION STUDIO */}
            <section className="flex flex-col flex-1 min-w-0 h-full min-h-0 bg-canvas relative lg:overflow-hidden">
              <ExamWorkspaceTopBar
                selectedExam={selectedExam}
                secondsRemaining={secondsRemaining}
                formatTime={formatTime}
                showAnswerSheet={showAnswerSheet}
                setShowAnswerSheet={setShowAnswerSheet}
                onRequestSubmitConfirm={() => setShowSubmitConfirmModal(true)}
              />

              <div className="flex-1 min-h-0 lg:overflow-y-auto px-3 sm:px-6 lg:px-10 py-4 sm:py-6 pb-24 lg:pb-8">
                {currentQ && (
                  <ExamQuestionWorkspace
                    examType={selectedExam.type.includes("IELTS") ? "IELTS" : "TOEIC"}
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

            {/* RIGHT PANEL: FULL-HEIGHT FLUSH SLIM ANSWER DOCK (1 COLUMN LIKE /study/reading/[id]) */}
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

          {/* 📱 MOBILE BOTTOM SHEET ANSWER DRAWER (< 1024px) */}
          <ExamMobileAnswerDrawer
            isOpen={showMobileWorkspaceSheet}
            onClose={() => setShowMobileWorkspaceSheet(false)}
            questions={filteredQuestions}
            currentQuestionIndex={currentQuestionIndex}
            onSelectQuestion={(idx) => setCurrentQuestionIndex(idx)}
            userAnswers={userAnswers}
            flaggedQuestions={flaggedQuestions}
          />

          {/* 📱 MOBILE PINNED TO BOTTOM THUMB-ZONE NAVIGATION BAR */}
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
        </div>
      )}

      {/* SUBMIT & EXIT CONFIRMATION MODAL */}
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
    </PageEntranceWrapper>
  );
}

export default function ExamPrepPage() {
  return (
    <React.Suspense fallback={<AdaptiveExamPrepSkeleton />}>
      <ExamPrepContent />
    </React.Suspense>
  );
}
