"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Brain,
  RotateCcw,
} from "lucide-react";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUserStore } from "@/stores/userStore";
import { useUiStore } from "@/stores/uiStore";
import {
  AppTopHeader,
  HeaderPillContainer,
  HeaderPillItem,
} from "@/shared/components/layout/AppTopHeader";
import {
  MOCK_EXAM_PAPERS,
  ExamPaper,
  ExamQuestion,
} from "@/features/exam-prep";
import {
  calculateExamResult,
  ExamResultSummary,
} from "@/features/exam-prep/utils/examScoringEngine";
import { useExamCatalogStore } from "@/stores/examCatalogStore";
import ExamResultLoading from "./loading";
import { ResultMicroHeroBar } from "@/features/exam-prep/components/result/ResultMicroHeroBar";
import { ResultScoreOverviewTab } from "@/features/exam-prep/components/result/ResultScoreOverviewTab";
import { ResultQuestionReviewTab } from "@/features/exam-prep/components/result/ResultQuestionReviewTab";
import { ResultAiDiagnosticTab } from "@/features/exam-prep/components/result/ResultAiDiagnosticTab";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

function ExamResultContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToast } = useNotificationStore();

  const [examResult, setExamResult] = useState<ExamResultSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedExam, setSelectedExam] = useState<ExamPaper | null>(null);

  // Ensure bottom nav is always visible on mobile for result page
  useEffect(() => {
    useUiStore.getState().setHideBottomNav(false);
    useUiStore.getState().setSidebarCollapsed(false);
  }, []);

  // Tab State: OVERVIEW | REVIEW | DIAGNOSTIC
  const [reportTab, setReportTab] = useState<"OVERVIEW" | "REVIEW" | "DIAGNOSTIC">("OVERVIEW");
  const [reviewFilter, setReviewFilter] = useState<"ALL" | "CORRECT" | "INCORRECT" | "SKIPPED" | "FLAGGED">("ALL");
  const [reviewPartFilter, setReviewPartFilter] = useState<number | "ALL">("ALL");
  const [selectedReviewQIndex, setSelectedReviewQIndex] = useState<number>(0);
  const [showReviewTranscript, setShowReviewTranscript] = useState<boolean>(false);
  const [copiedTranscript, setCopiedTranscript] = useState<boolean>(false);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const reviewAudioRef = useRef<HTMLAudioElement | null>(null);

  // AI Explanation State
  const [aiExplainMap, setAiExplainMap] = useState<Record<string, { loading: boolean; data?: any; error?: string }>>({});
  const [overallAiAdvice, setOverallAiAdvice] = useState<{ loading: boolean; content?: string; potentialScore?: string; topFocus?: string } | null>(null);

  const handleGetOverallAiAdvice = async () => {
    if (!examResult) return;
    setOverallAiAdvice({ loading: true });

    try {
      const weakPartsList = examResult.weaknesses.map((w) => `${w.partTitle} (Độ đúng: ${w.accuracyPercent}%)`).join(", ");
      const prompt = `Bạn là Chuyên gia Luyện thi Trưởng (Senior IELTS/TOEIC AI Coach). 
Dưới đây là kết quả thi thử của học viên trong đề ${examResult.examTitle}:
- Điểm quy đổi: ${examResult.scaledScore} / ${examResult.maxScore} (Độ chính xác: ${examResult.accuracyPercent}%)
- Số câu đúng: ${examResult.correctCount}/${examResult.totalQuestions} (Sai: ${examResult.incorrectCount}, Bỏ qua: ${examResult.skippedCount})
- Tốc độ làm bài trung bình: ${examResult.avgTimePerQuestion}s / câu
- Các phần yếu nhất: ${weakPartsList || "Chưa xác định"}

Hãy đưa ra đánh giá chẩn đoán chuyên sâu:
1. Nhận xét tổng quan về phong độ và tư duy làm bài hiện tại.
2. 3 lỗi tư duy hoặc bẫy đề thi nguy hiểm nhất mà học viên đang vấp phải.
3. Chiến lược bứt phá +200 điểm trong 14 ngày tới (kèm thời lượng biểu phân bổ mỗi ngày).
Văn phong truyền cảm hứng, ngắn gọn, súc tích, định dạng markdown chuẩn.`;

      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [{ role: "user", content: prompt }] }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Vui lòng đăng nhập để sử dụng AI Coach phân tích chiến lược.");
        }
        throw new Error("Không thể kết nối AI Tutor");
      }
      const data = await response.json();
      setOverallAiAdvice({
        loading: false,
        content: data.reply || data.content || "Đã phân tích xong lộ trình cá nhân hóa.",
        topFocus: examResult.weaknesses[0]?.partTitle || "Nghe hiểu & Bẫy thì tiếp diễn",
      });
    } catch (err: any) {
      setOverallAiAdvice({
        loading: false,
        content:
          err instanceof Error && err.message
            ? err.message
            : "Hiện tại hệ thống AI Coach đang bận, vui lòng thử lại sau vài giây.",
      });
    }
  };

  useEffect(() => {
    const idParam = searchParams.get("id") || searchParams.get("exam") || "1";
    const num = parseInt(idParam, 10);
    const mockExam = !isNaN(num) && num >= 1 && num <= MOCK_EXAM_PAPERS.length
      ? MOCK_EXAM_PAPERS[num - 1]
      : MOCK_EXAM_PAPERS.find((p: ExamPaper) => p.id === idParam) || MOCK_EXAM_PAPERS[0];

    // Frame 0 synchronous probe + SWR detail fetch
    setSelectedExam(mockExam);
    useExamCatalogStore.getState().fetchExamDetail(idParam).then((resolvedPaper) => {
      if (resolvedPaper) {
        setSelectedExam(resolvedPaper);
      }
    });

    const activeStoreUid = useUserStore.getState().user?.id?.trim() || "";
    const resolvedUid =
      activeStoreUid ||
      (typeof window !== "undefined"
        ? window.localStorage?.getItem("xp_voca_active_userId")?.trim() || "local_user"
        : "local_user");

    // 1. Check in-memory store ONLY when examId & ownerUserId match
    const examStoreState = useExamCatalogStore.getState();
    const storeResult = examStoreState.lastSubmittedResult;
    const storePaper = examStoreState.lastSubmittedPaper;
    const storeOwner = examStoreState.lastSubmittedUserId;
    if (
      storeResult &&
      storeResult.examId === mockExam.id &&
      (!storeOwner || storeOwner === resolvedUid)
    ) {
      setExamResult(storeResult);
      if (storePaper && storePaper.id === mockExam.id) setSelectedExam(storePaper);
      setLoading(false);
      return;
    }

    // 2. Check sessionStorage (strictly scoped by active uid & requested examId)
    try {
      const scopedResultKey = `xp_latest_exam_result_${resolvedUid}`;
      const isGuestSession =
        !resolvedUid ||
        resolvedUid === "local_user" ||
        resolvedUid === "guest" ||
        resolvedUid.startsWith("local_user") ||
        resolvedUid.startsWith("guest");
      const stored =
        sessionStorage.getItem(scopedResultKey) ??
        (isGuestSession ? sessionStorage.getItem("xp_latest_exam_result") : null);
      if (stored) {
        const parsed = JSON.parse(stored);
        const parsedOwner = typeof parsed?.ownerUserId === "string" ? parsed.ownerUserId : null;
        const actualResult = parsed?.result || parsed;
        const actualPaper = parsed?.paper || null;
        const matchesOwner = !parsedOwner || parsedOwner === resolvedUid;
        const matchesExam = actualResult?.examId === mockExam.id;
        if (
          matchesOwner &&
          matchesExam &&
          actualResult &&
          (actualResult.examId || actualResult.scaledScore !== undefined)
        ) {
          setExamResult(actualResult);
          if (actualPaper) setSelectedExam(actualPaper);
          setLoading(false);
          return;
        }
      }
    } catch {}

    // 3. Fetch latest verified attempt from PostgreSQL instead of fabricating fake answers
    let cancelled = false;
    const baseEmptyResult = calculateExamResult(
      mockExam,
      {},
      0,
      mockExam.supportedSkills.length > 0 ? mockExam.supportedSkills : ["LISTENING", "READING"],
      {}
    );

    fetch(`/api/exams/attempts?examId=${encodeURIComponent(mockExam.id)}&limit=1`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const latest = Array.isArray(data?.attempts) ? data.attempts[0] : null;
        if (latest) {
          const totalQ = mockExam.questions.length || latest.maxScore || 0;
          const pct = typeof latest.percentage === "number" ? latest.percentage : 0;
          const estCorrect = totalQ > 0 ? Math.round((pct / 100) * totalQ) : 0;
          setExamResult({
            ...baseEmptyResult,
            scaledScore: typeof latest.totalScore === "number" ? latest.totalScore : baseEmptyResult.scaledScore,
            maxScore: typeof latest.maxScore === "number" ? latest.maxScore : baseEmptyResult.maxScore,
            accuracyPercent: pct,
            correctCount: estCorrect,
            incorrectCount: Math.max(0, totalQ - estCorrect),
            skippedCount: 0,
            xpAwarded: 0,
            coinsAwarded: 0,
            timeSpentSeconds: typeof latest.timeSpent === "number" ? latest.timeSpent : 0,
          });
        } else {
          setExamResult(baseEmptyResult);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setExamResult(baseEmptyResult);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  // Keyboard navigation in review mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (reportTab === "REVIEW" && examResult) {
        if (e.key === "ArrowLeft") {
          setSelectedReviewQIndex((prev) => Math.max(0, prev - 1));
        } else if (e.key === "ArrowRight") {
          setSelectedReviewQIndex((prev) =>
            Math.min(examResult.questionResults.length - 1, prev + 1)
          );
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedReviewQIndex, reportTab, examResult]);

  // Handle Play/Pause Audio in Review Mode
  const handlePlayReviewAudio = (url: string, qId: string) => {
    if (playingAudioId === qId && reviewAudioRef.current) {
      if (!reviewAudioRef.current.paused) {
        reviewAudioRef.current.pause();
        setPlayingAudioId(null);
        return;
      }
    }

    if (reviewAudioRef.current) {
      reviewAudioRef.current.pause();
      reviewAudioRef.current = null;
    }

    let targetAudioUrl = url;
    if (url.includes("soundhelix.com") || url.includes("placeholder") || !url.startsWith("http")) {
      const q = examResult?.questionResults?.find((item) => item.question.id === qId)?.question;
      const textToSpeak =
        q?.passageText?.replace(/\[Audio Transcript.*?\]/gi, "").trim() ||
        q?.questionText ||
        "This is the listening audio for the exam question.";
      targetAudioUrl = `/api/tts?text=${encodeURIComponent(textToSpeak.slice(0, 350))}&accent=en-US`;
    }

    const audio = new Audio(targetAudioUrl);
    reviewAudioRef.current = audio;
    setPlayingAudioId(qId);

    audio.play().catch(() => setPlayingAudioId(null));
    audio.onended = () => setPlayingAudioId(null);
    audio.onerror = () => setPlayingAudioId(null);
  };

  // Stop audio on change or unmount
  useEffect(() => {
    if (reviewAudioRef.current) {
      reviewAudioRef.current.pause();
      reviewAudioRef.current = null;
    }
    setPlayingAudioId(null);
  }, [selectedReviewQIndex, reportTab]);

  if (loading || !examResult) {
    return <ExamResultLoading />;
  }

  const handleReturnToHub = () => {
    router.push("/study/exam-prep");
  };

  const handleStartExam = (exam: ExamPaper) => {
    router.push(`/study/exam-prep?id=${exam.id}`);
  };

  const handleCopyTranscript = () => {
    const currentQRes =
      examResult.questionResults[selectedReviewQIndex] ||
      examResult.questionResults[0];
    const textToCopy =
      currentQRes?.question?.passageText ||
      (currentQRes?.question as any)?.transcript;
    if (!textToCopy) return;

    navigator.clipboard.writeText(textToCopy);
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 2000);
    addToast({
      type: "success",
      title: "Đã sao chép phụ đề âm thanh!",
      message: "Nội dung văn bản đã được lưu vào bộ nhớ tạm.",
    });
  };

  const handleRequestAiExplanation = async (question: ExamQuestion, userChoice?: string) => {
    if (!examResult) return;
    const questionId = question.id;
    const currentQRes = examResult.questionResults.find(
      (qr) => qr.questionId === questionId
    );
    if (!currentQRes) return;

    setAiExplainMap((prev) => ({
      ...prev,
      [questionId]: { loading: true },
    }));

    try {
      const response = await fetch("/api/ai/exam-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionText: question.questionText,
          options: question.options,
          correctAnswer: question.correctAnswer,
          userAnswer: userChoice || "",
          passageText: question.passageText || "",
          transcriptText: "",
          explanation: question.explanation || currentQRes.explanation,
          examType: selectedExam?.type || "TOEIC",
        }),
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => null);
        throw new Error(
          response.status === 401
            ? "Vui lòng đăng nhập để sử dụng phân tích AI chi tiết."
            : errPayload?.error || "Không thể kết nối AI Tutor"
        );
      }

      const payload = await response.json();
      const detail = payload?.data || payload;
      setAiExplainMap((prev) => ({
        ...prev,
        [questionId]: {
          loading: false,
          data: {
            coreReason:
              detail?.coreReason ||
              detail?.reply ||
              question.explanation ||
              "Đã phân tích xong lời giải.",
            trapAnalysis:
              detail?.trapAnalysis ||
              "Chú ý phân biệt các từ đồng âm, collocation và thì động từ gây nhầm lẫn.",
            grammarTip:
              detail?.grammarTip ||
              "Ghi nhớ cấu trúc ngữ pháp trọng tâm và dấu hiệu nhận biết trong ngữ cảnh câu.",
            keyVocabulary: Array.isArray(detail?.keyVocabulary)
              ? detail.keyVocabulary
              : undefined,
          },
        },
      }));
    } catch (err: any) {
      setAiExplainMap((prev) => ({
        ...prev,
        [questionId]: {
          loading: false,
          error: err.message || "Lỗi khi lấy lời giải từ AI Tutor.",
        },
      }));
    }
  };

  return (
    <div className="w-full min-h-screen bg-canvas flex flex-col font-sans select-none pb-24 md:pb-12">
      {/* 0. MOBILE-ONLY TOP HEADER (Hidden on Desktop >= 1024px) */}
      <AppTopHeader
        className="lg:hidden"
        onBack={handleReturnToHub}
        mobileSubNav={
          <div className="flex items-center gap-1 w-full">
            {[
              { id: "OVERVIEW" as const, label: "1. Điểm Số", Icon: BarChart3, color: "text-brand-text" },
              { id: "REVIEW" as const, label: "2. Lời Giải", Icon: BookOpen, color: "text-emerald-text" },
              { id: "DIAGNOSTIC" as const, label: "3. Lộ Trình AI", Icon: Brain, color: "text-ai-accent" },
            ].map(({ id, label, Icon, color }) => {
              const active = reportTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setReportTab(id)}
                  className={`flex-1 min-h-[2.75rem] sm:min-h-[2.25rem] px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-surface text-main shadow-2xs border border-theme"
                      : "text-sub hover:text-main"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${color}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        }
      >
        <HeaderPillContainer>
          <HeaderPillItem
            active={reportTab === "OVERVIEW"}
            onClick={() => setReportTab("OVERVIEW")}
            layoutId="examResultActiveTabMobile"
            icon={<BarChart3 className="w-3.5 h-3.5 text-brand-text" />}
            label="1. Điểm Số"
          />
          <HeaderPillItem
            active={reportTab === "REVIEW"}
            onClick={() => setReportTab("REVIEW")}
            layoutId="examResultActiveTabMobile"
            icon={<BookOpen className="w-3.5 h-3.5 text-emerald-text" />}
            label="2. Lời Giải"
          />
          <HeaderPillItem
            active={reportTab === "DIAGNOSTIC"}
            onClick={() => setReportTab("DIAGNOSTIC")}
            layoutId="examResultActiveTabMobile"
            icon={<Brain className="w-3.5 h-3.5 text-ai-accent" />}
            label="3. Lộ Trình AI"
          />
        </HeaderPillContainer>
      </AppTopHeader>

      {/* MAIN DASHBOARD CANVAS WITH FLUID DASHBOARD WIDTH */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-4 sm:py-6 pb-24 sm:pb-8 space-y-4 sm:space-y-5 flex-1">
        {/* 1. UNIFIED INLINE STUDIO HERO HEADER (Replaces Desktop AppTopHeader) */}
        <ResultMicroHeroBar
          examTitle={examResult.examTitle}
          onReturnToHub={handleReturnToHub}
          selectedExam={selectedExam}
          onRetakeExam={handleStartExam}
          reportTab={reportTab}
          setReportTab={setReportTab}
        />

        {/* TAB 1: BENTO SCORE & PERFORMANCE DASHBOARD */}
        {reportTab === "OVERVIEW" && (
          <ResultScoreOverviewTab
            examResult={examResult}
            formatTime={formatTime}
            onNavigateToReview={(partNumber?: number) => {
              setReportTab("REVIEW");
              if (partNumber !== undefined) {
                setReviewPartFilter(partNumber);
              }
            }}
          />
        )}

        {/* TAB 2: ORIGINAL MASTER-DETAIL BENTO REVIEW STUDIO */}
        {reportTab === "REVIEW" && (
          <ResultQuestionReviewTab
            examResult={examResult}
            selectedReviewQIndex={selectedReviewQIndex}
            setSelectedReviewQIndex={setSelectedReviewQIndex}
            reviewFilter={reviewFilter}
            setReviewFilter={setReviewFilter}
            reviewPartFilter={reviewPartFilter}
            setReviewPartFilter={setReviewPartFilter}
            showReviewTranscript={showReviewTranscript}
            setShowReviewTranscript={setShowReviewTranscript}
            playingAudioId={playingAudioId}
            onPlayReviewAudio={handlePlayReviewAudio}
            onCopyTranscript={handleCopyTranscript}
            copiedTranscript={copiedTranscript}
            aiExplainMap={aiExplainMap}
            onRequestAiExplanation={handleRequestAiExplanation}
          />
        )}

        {/* TAB 3: AI COGNITIVE DIAGNOSTIC & ACTION ROADMAP PRO STUDIO */}
        {reportTab === "DIAGNOSTIC" && (
          <ResultAiDiagnosticTab
            examResult={examResult}
            overallAiAdvice={overallAiAdvice}
            onGetOverallAiAdvice={handleGetOverallAiAdvice}
            onNavigateToReview={() => setReportTab("REVIEW")}
            onNavigateToReviewPart={(partNumber: number) => {
              setReportTab("REVIEW");
              setReviewPartFilter(partNumber);
            }}
          />
        )}

        {/* Bottom Action Footer */}
        <div className="flex items-center justify-between gap-2.5 sm:gap-3 pt-3 border-t border-theme w-full">
          <button
            type="button"
            onClick={handleReturnToHub}
            className="w-[48%] sm:w-auto min-h-[2.75rem] sm:min-h-0 px-3.5 py-2 rounded-xl bg-surface-hover border border-theme text-main text-xs font-bold hover:bg-surface cursor-pointer shadow-2xs text-center truncate font-sans transition-colors"
          >
            <span className="sm:hidden">← Danh Sách Đề</span>
            <span className="hidden sm:inline">← Quay Lại Danh Sách Đề</span>
          </button>

          {selectedExam && (
            <button
              type="button"
              onClick={() => handleStartExam(selectedExam)}
              className="w-[48%] sm:w-auto min-h-[2.75rem] sm:min-h-0 px-3.5 py-2 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer font-display text-center truncate transition-colors"
            >
              <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={1.8} />
              <span className="sm:hidden">Thi Lại Đề Này</span>
              <span className="hidden sm:inline">Thi Lại Bài Này</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExamResultPage() {
  return (
    <Suspense fallback={<ExamResultLoading />}>
      <ExamResultContent />
    </Suspense>
  );
}
