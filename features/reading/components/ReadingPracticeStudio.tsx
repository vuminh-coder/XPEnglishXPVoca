"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Volume2,
  Volume1,
  VolumeX,
  GraduationCap,
  FileText,
  RotateCcw,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Search,
  Copy,
} from "lucide-react";
import { useUserStore } from "@/stores/userStore";
import { useReadingCatalogStore } from "@/stores/readingCatalogStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { useUiStore } from "@/stores/uiStore";
import { useSaveVocabularyWord } from "@/shared/hooks/useSaveVocabularyWord";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { isAuthenticatedStorageUser } from "@/shared/utils/storageKeys";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";
import { speakLessonText, stopTTS } from "@/shared/utils/ttsEngine";
import { lookupWordDeep, DeepWordDefinition } from "@/features/vocabulary/data/deepDictionary";
import {
  isRoadmapContextOrCurrentStep,
  syncRoadmapSessionProgress,
} from "@/features/roadmap/utils/roadmapSessionSync";
import {
  ReadingPassage,
  READING_PASSAGES_DATA,
} from "@/features/reading/data/readingMockData";
import { formatReadingCategoryVi } from "./ReadingCatalogView";

/**
 * Extracts the real sentence from the reading passage containing the target word,
 * eliminating generic "Usage example of..." placeholders.
 */
function extractContextSentenceFromPassage(passageText: string, word: string): string {
  if (!passageText || !word) return "";
  const cleanTarget = word.trim().toLowerCase();
  const bodyLines = passageText
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !/^subject:/i.test(line) &&
        !/^(dear|hi|hello|best regards|sincerely|warm regards)\b/i.test(line)
    );

  const sentences = bodyLines
    .flatMap((line) => line.split(/(?<=[.!?])\s+/))
    .map((s) => s.trim())
    .filter((s) => s.length > 12);

  const regex = new RegExp(`\\b${cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[a-z]*\\b`, "i");
  const matched = sentences.find((s) => regex.test(s));
  return matched || sentences[0] || "";
}

function sanitizeDeepDefinition(
  def: DeepWordDefinition,
  passageText: string
): DeepWordDefinition {
  const placeholderViRegex =
    /nghĩa từ vựng trong ngữ cảnh|nghĩa của từ|bấm (biểu tượng )?loa để nghe|nghe phát âm chuẩn|lưu vào sổ tay|gốc từ\s*["']|dạng biến thể/i;

  const isGenericDetail = !def.detailMeaning || placeholderViRegex.test(def.detailMeaning);

  const isGenericExample =
    !def.example ||
    def.example.includes("Usage example of") ||
    def.example.includes("Usage in reading passage context") ||
    placeholderViRegex.test(def.example);

  const realSynonyms = (def.synonyms || []).filter(
    (s) => s && s.toLowerCase() !== "word" && s.toLowerCase() !== "vocabulary"
  );

  const contextSentence = extractContextSentenceFromPassage(passageText, def.word);
  const containsWordInPassage =
    Boolean(contextSentence) &&
    new RegExp(`\\b${def.word.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}[a-z]*\\b`, "i").test(
      contextSentence
    );

  return {
    ...def,
    detailMeaning: isGenericDetail ? "" : def.detailMeaning,
    example:
      containsWordInPassage || isGenericExample
        ? contextSentence || ""
        : def.example,
    synonyms: realSynonyms,
  };
}

export interface ReadingPracticeStudioProps {
  passage: ReadingPassage;
  allPassages?: ReadingPassage[];
  onBack?: () => void;
  roadmapReturnUrl?: string;
  roadmapUnitNumber?: number;
}

export function ReadingPracticeStudio({
  passage,
  allPassages = READING_PASSAGES_DATA,
  onBack,
  roadmapReturnUrl,
  roadmapUnitNumber,
}: ReadingPracticeStudioProps) {
  const router = useRouter();
  const { addToast } = useNotificationStore();
  const user = useUserStore((s) => s.user);
  const { saveWordToNotebook, isWordSaved, isSavingWord } = useSaveVocabularyWord();
  const dictAbortRef = useRef<AbortController | null>(null);
  const ipaTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Full-width Studio Mode: collapse sidebar on entry and restore previous state on leave
  useEffect(() => {
    const uiStore = useUiStore.getState();
    const prevCollapsed = uiStore.sidebarCollapsed;
    uiStore.setSidebarCollapsed(true);
    uiStore.setHideBottomNav(true);
    return () => {
      dictAbortRef.current?.abort();
      if (ipaTimerRef.current) {
        clearTimeout(ipaTimerRef.current);
      }
      useUiStore.getState().setSidebarCollapsed(prevCollapsed);
      useUiStore.getState().setHideBottomNav(false);
      stopTTS();
    };
  }, []);

  // Back Navigation Handler
  const handleBack = useCallback(() => {
    stopTTS();
    if (onBack) {
      onBack();
    } else {
      router.push(roadmapReturnUrl || "/study/reading");
    }
  }, [onBack, router, roadmapReturnUrl]);

  // Next Passage Resolution
  const currentIndex = allPassages.findIndex((p) => p.id === passage.id);
  const nextPassage =
    currentIndex >= 0 && currentIndex + 1 < allPassages.length ? allPassages[currentIndex + 1] : null;

  // Reading Studio States
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [mobileViewTab, setMobileViewTab] = useState<"passage" | "questions" | "dictionary">("passage");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverFeedback, setServerFeedback] = useState<{
    xpEarned?: number;
    accuracy?: number;
    persisted?: boolean;
    isPassed?: boolean;
  } | null>(null);
  const [isPlayingPassageAudio, setIsPlayingPassageAudio] = useState(false);

  const { elapsedSeconds, resetTimer } = useStudyTimeTracker("reading", {
    activeCondition: !isSubmitted,
    syncStoreOnFlush: false,
  });

  const [showBilingual, setShowBilingual] = useState(false);
  const [fontSizeLevel, setFontSizeLevel] = useState<"sm" | "base" | "lg">("base");
  const buildDefaultDeepWord = (targetPassage: ReadingPassage): DeepWordDefinition => {
    const firstVocab = targetPassage.vocabularies?.[0];
    if (firstVocab) {
      const deep = lookupWordDeep(firstVocab.word);
      return sanitizeDeepDefinition(
        {
          ...deep,
          word: firstVocab.word,
          ipa: firstVocab.ipa || deep.ipa,
          pos: firstVocab.pos || deep.pos,
          meaning: firstVocab.meaning || deep.meaning,
        },
        targetPassage.passage
      );
    }
    return sanitizeDeepDefinition(lookupWordDeep("reading"), targetPassage.passage);
  };

  const [selectedDeepWord, setSelectedDeepWord] = useState<DeepWordDefinition | null>(() =>
    buildDefaultDeepWord(passage)
  );
  const [dictSearchQuery, setDictSearchQuery] = useState(
    () => passage.vocabularies?.[0]?.word || ""
  );
  const [isSearchingDict, setIsSearchingDict] = useState(false);
  const [copiedIpa, setCopiedIpa] = useState(false);
  const [activeRightTab, setActiveRightTab] = useState<"questions" | "dictionary">("questions");
  const [trackedPassageId, setTrackedPassageId] = useState(passage.id);

  // Reset full quiz/audio/dictionary state synchronously during render when passage prop changes
  if (trackedPassageId !== passage.id) {
    setTrackedPassageId(passage.id);
    setAnswers({});
    setIsSubmitted(false);
    setServerFeedback(null);
    setIsPlayingPassageAudio(false);
    setCopiedIpa(false);
    setCurrentQuestionIndex(0);
    setMobileViewTab("passage");
    setActiveRightTab("questions");
    setSelectedDeepWord(buildDefaultDeepWord(passage));
    setDictSearchQuery(passage.vocabularies?.[0]?.word || "");
  }

  // External side-effect cleanup (abort in-flight dictionary fetch, stop TTS, reset study timer)
  useEffect(() => {
    dictAbortRef.current?.abort();
    stopTTS();
    resetTimer();
    return () => {
      dictAbortRef.current?.abort();
      stopTTS();
    };
  }, [passage.id, resetTimer]);

  // Level Badge Mapping
  const getLevelLabel = (level?: string): string => {
    const map: Record<string, string> = {
      Easy: "A1-A2",
      Beginner: "A1",
      A1: "A1",
      A2: "A2",
      Intermediate: "B1-B2",
      B1: "B1",
      B2: "B2",
      Hard: "C1-C2",
      Advanced: "C1",
      C1: "C1",
      C2: "C2",
    };
    return map[level || ""] || level || "A1";
  };

  // Deep Word Lookup Engine (Curated + Deep Lexicon + Context Sentence + Async Online Enricher)
  const handleWordClick = useCallback(
    async (rawWord: string) => {
      const cleanWord = rawWord.replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "").trim().toLowerCase();
      if (!cleanWord) return;

      speakLessonText(cleanWord, { rate: 1.0 });

      setActiveRightTab("dictionary");
      setMobileViewTab("dictionary");
      setDictSearchQuery(cleanWord);
      setIsSearchingDict(true);

      const matchedCurated = passage.vocabularies?.find(
        (v) => v.word.toLowerCase() === cleanWord
      );

      const deepDef = lookupWordDeep(cleanWord);

      const merged = sanitizeDeepDefinition(
        {
          word: matchedCurated?.word || deepDef.word || cleanWord,
          ipa: matchedCurated?.ipa || deepDef.ipa || `/${cleanWord}/`,
          pos: matchedCurated?.pos || deepDef.pos || "Từ vựng",
          meaning: matchedCurated?.meaning || deepDef.meaning,
          detailMeaning: deepDef.detailMeaning,
          rootWord: deepDef.rootWord,
          collocations: deepDef.collocations,
          example: deepDef.example,
          synonyms: deepDef.synonyms,
        },
        passage.passage
      );

      setSelectedDeepWord(merged);
      setIsSearchingDict(false);

      dictAbortRef.current?.abort();
      const controller = new AbortController();
      dictAbortRef.current = controller;
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      try {
        const res = await fetch(
          `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`,
          { signal: controller.signal }
        );
        if (res.ok && !controller.signal.aborted) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            const entry = data[0];
            const onlineIpa = entry.phonetic || entry.phonetics?.find((p: any) => p.text)?.text;
            const firstMeaning = entry.meanings?.[0];
            const onlinePos = firstMeaning?.partOfSpeech;
            const onlineDef = firstMeaning?.definitions?.[0]?.definition;
            const onlineExample = firstMeaning?.definitions?.[0]?.example;
            const onlineSynonyms =
              firstMeaning?.synonyms ||
              entry.meanings?.flatMap((m: any) => m.synonyms || []).slice(0, 5);

            setSelectedDeepWord((prev) => {
              if (!prev || prev.word.toLowerCase() !== cleanWord) return prev;
              return sanitizeDeepDefinition(
                {
                  ...prev,
                  ipa: prev.ipa && prev.ipa !== `/${cleanWord}/` ? prev.ipa : onlineIpa || prev.ipa,
                  pos:
                    prev.pos && prev.pos !== "Từ vựng"
                      ? prev.pos
                      : onlinePos || prev.pos,
                  detailMeaning: prev.detailMeaning || onlineDef || "",
                  example: prev.example || onlineExample || "",
                  synonyms:
                    prev.synonyms && prev.synonyms.length > 0
                      ? prev.synonyms
                      : onlineSynonyms?.length
                      ? onlineSynonyms.slice(0, 5)
                      : [],
                },
                passage.passage
              );
            });
          }
        }
      } catch {
        // Ignore abort / offline dictionary enrichment failures silently
      } finally {
        clearTimeout(timeoutId);
      }
    },
    [passage.vocabularies, passage.passage]
  );

  // Save Word to Personal Notebook via unified SM-2 hook (with API rollback & zero client XP spam)
  const handleSaveToNotebook = useCallback(
    async (item: DeepWordDefinition) => {
      await saveWordToNotebook({
        word: item.word,
        phonetic: item.ipa,
        pos: item.pos,
        definitionVn: item.meaning,
        detailMeaning: item.detailMeaning,
        example: item.example,
        context: passage.title,
      });
    },
    [saveWordToNotebook, passage.title]
  );

  const handleCopyIpa = (ipaText?: string) => {
    if (!ipaText || typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(ipaText);
    setCopiedIpa(true);
    if (ipaTimerRef.current) {
      clearTimeout(ipaTimerRef.current);
    }
    ipaTimerRef.current = setTimeout(() => setCopiedIpa(false), 1500);
  };

  // Quiz Selection Handler
  const handleSelectOption = (questionId: string, optionIndex: number) => {
    if (isSubmitted) return;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));

    if (currentQuestionIndex < passage.questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestionIndex((prev) => Math.min(prev + 1, passage.questions.length - 1));
      }, 360);
    }
  };

  // Quiz Score Calculation
  const quizScore = useMemo(() => {
    if (!passage.questions || passage.questions.length === 0)
      return { correct: 0, total: 0, percent: 0 };
    let correct = 0;
    passage.questions.forEach((q) => {
      if (answers[q.id] === q.correct) correct++;
    });
    return {
      correct,
      total: passage.questions.length,
      percent: Math.round((correct / passage.questions.length) * 100),
    };
  }, [answers, passage.questions]);

  // Submit Quiz Handler (fail-closed: never awards client XP or advances Roadmap on DB/network errors)
  const handleSubmitQuiz = async () => {
    if (isSubmitting) return;

    if (Object.keys(answers).length < passage.questions.length) {
      const firstUnansweredIndex = passage.questions.findIndex((q) => answers[q.id] === undefined);
      if (firstUnansweredIndex !== -1) {
        setCurrentQuestionIndex(firstUnansweredIndex);
        setActiveRightTab("questions");
        setMobileViewTab("questions");
      }
      addToast({
        type: "warning",
        title: "Chưa hoàn thành câu hỏi",
        message: `Bạn đã trả lời ${Object.keys(answers).length}/${passage.questions.length} câu. Vui lòng hoàn thành câu ${firstUnansweredIndex + 1} trước khi nộp.`,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/reading/${encodeURIComponent(passage.id)}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          timeSpentSeconds: Math.max(5, elapsedSeconds),
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.success || !data?.summary) {
        addToast({
          type: "error",
          title:
            response.status === 503
              ? "Máy chủ tạm thời gián đoạn"
              : response.status === 429
              ? "Bạn nộp bài quá nhanh"
              : "Không thể chấm điểm bài đọc",
          message:
            (data && typeof data.error === "string" && data.error) ||
            "Hệ thống không ghi nhận được bài nộp lúc này. Vui lòng thử lại sau.",
        });
        return;
      }

      const persisted = Boolean(data.isPersisted || data.persisted);
      const passed = Boolean(data.summary.isPassed);

      setIsSubmitted(true);
      setServerFeedback({
        xpEarned: data.summary.xpEarned,
        accuracy: data.summary.accuracy,
        persisted,
        isPassed: passed,
      });

      if (persisted && data.profile) {
        const userStore = useUserStore.getState();
        const currentUser = userStore.user;
        const xpDelta = Math.max(
          0,
          Number(data.profile.totalXp ?? 0) - Number(currentUser?.totalXp ?? 0)
        );
        const coinsDelta =
          Number(data.profile.coins ?? 0) - Number(currentUser?.coins ?? 0);
        const minutesDelta = Math.max(
          0,
          Number(data.profile.minutesStudied ?? 0) - Number(currentUser?.minutesStudied ?? 0)
        );

        userStore.applyLocalReward({
          xp: xpDelta,
          coins: coinsDelta,
          minutes: minutesDelta,
          syncLocalStreak: true,
        });
        userStore.updateUserStats({
          totalXp: data.profile.totalXp,
          level: data.profile.level,
          title: data.profile.title,
          coins: data.profile.coins,
          minutesStudied: data.profile.minutesStudied,
        });
      }

      if (passed && (persisted || !isAuthenticatedStorageUser(user?.id))) {
        useReadingCatalogStore.getState().markPassageCompleted(passage.id);
      }

      if (passed) {
        try {
          const params =
            typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
          const themeId = params?.get("theme") || params?.get("themeId") || undefined;
          const unitParam = params?.get("unit");
          const parsedUnit = unitParam ? parseInt(unitParam, 10) : roadmapUnitNumber;
          const unitNumber =
            typeof parsedUnit === "number" && Number.isFinite(parsedUnit) ? parsedUnit : undefined;

          if (
            isRoadmapContextOrCurrentStep({
              themeId,
              unitNumber,
              lessonId: passage.id,
              skillType: "STORY",
            })
          ) {
            syncRoadmapSessionProgress({
              themeId,
              unitNumber,
              lessonId: passage.id,
              skillType: "STORY",
              completedPart: 1,
              totalParts: 1,
            });
          }
        } catch {}
      }
    } catch {
      addToast({
        type: "error",
        title: "Lỗi kết nối máy chủ",
        message: "Không thể kết nối máy chủ chấm điểm bài đọc. Tiến độ chưa được ghi nhận.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset Quiz
  const handleResetQuiz = () => {
    setAnswers({});
    setIsSubmitted(false);
    setServerFeedback(null);
    setCurrentQuestionIndex(0);
    addToast({
      type: "info",
      title: "Làm lại bài đọc",
      message: "Tiến độ câu trả lời đã được đặt lại.",
    });
  };

  // Toggle Read Passage Audio
  const handleTogglePassageAudio = () => {
    if (isPlayingPassageAudio) {
      stopTTS();
      setIsPlayingPassageAudio(false);
    } else {
      setIsPlayingPassageAudio(true);
      speakLessonText(passage.passage, {
        onEnd: () => setIsPlayingPassageAudio(false),
      });
    }
  };

  // Parse paragraphs and translation
  const paragraphs = useMemo(() => {
    return passage.passage.split("\n\n").filter(Boolean);
  }, [passage.passage]);

  const translationParagraphs = useMemo(() => {
    return (passage.translation || "").split("\n\n").filter(Boolean);
  }, [passage.translation]);

  return (
    <div className="w-full h-[100dvh] min-h-[100dvh] max-h-[100dvh] flex flex-col overflow-hidden bg-canvas font-sans select-none">
      {/* 1A. MOBILE APPTOPHEADER (Visible on Mobile/Tablet < 1024px, Hidden on Desktop lg:hidden) */}
      <AppTopHeader
        className="lg:hidden"
        onBack={handleBack}
        showGamificationStats={false}
        hideMobileSearch={true}
        rightExtraActions={
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleTogglePassageAudio}
              className={`h-11 min-w-11 lg:h-8 lg:min-w-0 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 ${
                isPlayingPassageAudio
                  ? "bg-brand text-[var(--color-primary-contrast)] border-brand"
                  : "bg-surface border-theme text-main hover:bg-surface-hover"
              }`}
              title={isPlayingPassageAudio ? "Dừng đọc audio" : "Nghe toàn bộ bài đọc qua audio"}
            >
              {isPlayingPassageAudio ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-brand-text stroke-[2.2]" />
              )}
              <span className="hidden sm:inline">{isPlayingPassageAudio ? "Dừng nghe" : "Nghe bài"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowBilingual((prev) => !prev)}
              className={`h-11 min-w-11 lg:h-8 lg:min-w-0 px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 ${
                showBilingual
                  ? "bg-brand-tint border-brand-subtle text-brand-text font-extrabold"
                  : "bg-surface border-theme text-main hover:bg-surface-hover"
              }`}
              title="Bật/Tắt chế độ xem song ngữ"
            >
              {showBilingual ? (
                <EyeOff className="w-3.5 h-3.5" />
              ) : (
                <Eye className="w-3.5 h-3.5 text-brand-text stroke-[2.2]" />
              )}
              <span className="hidden sm:inline">{showBilingual ? "Ẩn dịch" : "Song ngữ"}</span>
            </button>
          </div>
        }
      >
        <span className="text-xs sm:text-sm font-bold text-main truncate max-w-full sm:max-w-[17.5rem] font-display">
          {passage.title}
        </span>
      </AppTopHeader>

      {/* 1.5. MOBILE VIEWPORT SEGMENTED CAPSULE (< 1024px) */}
      <div className="block lg:hidden shrink-0 px-3 sm:px-4 pt-2.5 pb-2 z-10">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-canvas-subtle border border-theme">
          <button
            type="button"
            onClick={() => setMobileViewTab("passage")}
            className={`min-h-[2.75rem] px-1 rounded-xl text-[0.6875rem] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
              mobileViewTab === "passage"
                ? "bg-surface text-brand-text shadow-2xs font-extrabold"
                : "text-sub hover:text-main"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Bài đọc</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileViewTab("questions");
              setActiveRightTab("questions");
            }}
            className={`min-h-[2.75rem] px-1 rounded-xl text-[0.6875rem] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
              mobileViewTab === "questions"
                ? "bg-surface text-brand-text shadow-2xs font-extrabold"
                : "text-sub hover:text-main"
            }`}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Câu ({Object.keys(answers).length}/{passage.questions.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileViewTab("dictionary");
              setActiveRightTab("dictionary");
            }}
            className={`min-h-[2.75rem] px-1 rounded-xl text-[0.6875rem] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
              mobileViewTab === "dictionary"
                ? "bg-surface text-brand-text shadow-2xs font-extrabold"
                : "text-sub hover:text-main"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Tra từ</span>
          </button>
        </div>
      </div>

      {/* 2. BORDERLESS EDITORIAL CANVAS + SLIM RIGHT UTILITY DOCK (Mirrors /ai/conversation) */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row min-w-0 overflow-hidden">
        {/* CỘT TRÁI: TRANG ĐỌC MỞ RỘNG + TOPBAR ĐỒNG BỘ */}
        <section
          className={`${
            mobileViewTab === "passage" ? "flex flex-col flex-1" : "hidden lg:flex lg:flex-col lg:flex-1"
          } min-w-0 h-full min-h-0 bg-canvas relative overflow-hidden`}
        >
          {/* Desktop Unified Left TopBar (Matches AiConversationTopBar height & surface) */}
          <header className="hidden lg:flex h-[3.25rem] px-5 lg:px-8 border-b border-theme bg-navbar items-center justify-between gap-3 shrink-0 z-20">
            <button
              type="button"
              onClick={handleBack}
              className="h-8 px-2.5 -ml-2 rounded-lg text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer shrink-0 active:scale-95 flex items-center gap-1.5 font-semibold text-xs"
              title={roadmapReturnUrl ? "Quay về Lộ trình học" : "Quay lại danh mục bài đọc"}
            >
              <ArrowLeft className="w-4 h-4 stroke-[2]" />
              <span>{roadmapReturnUrl ? "Quay về Lộ trình" : "Danh mục bài đọc"}</span>
            </button>

            <div className="hidden xl:flex flex-1 items-center justify-center gap-2 text-xs text-sub min-w-0 overflow-hidden">
              <span className="font-mono font-bold text-brand-text shrink-0">
                {getLevelLabel(passage.level)}
              </span>
              <span className="text-muted-theme shrink-0">·</span>
              <span className="font-medium truncate min-w-0 text-main">
                {passage.title}
              </span>
              <span className="text-muted-theme shrink-0">·</span>
              <span className="font-mono tabular-nums shrink-0">
                {Object.keys(answers).length}/{passage.questions.length} câu
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleTogglePassageAudio}
                className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 ${
                  isPlayingPassageAudio
                    ? "bg-brand-tint text-brand-text font-bold"
                    : "text-sub hover:bg-surface-hover hover:text-brand-text"
                }`}
                title={isPlayingPassageAudio ? "Dừng đọc audio" : "Nghe toàn bộ bài đọc qua audio"}
              >
                {isPlayingPassageAudio ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Dừng nghe</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5 text-brand-text stroke-[2]" />
                    <span>Nghe bài đọc</span>
                  </>
                )}
              </button>

              <span className="w-px h-4 bg-[var(--xp-border)] mx-0.5" aria-hidden="true" />

              <div className="flex items-center gap-0.5">
                {(["sm", "base", "lg"] as const).map((lvl, idx) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setFontSizeLevel(lvl)}
                    className={`px-2 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                      fontSizeLevel === lvl
                        ? "bg-surface-hover text-brand-text font-bold"
                        : "text-sub hover:text-main hover:bg-surface-hover"
                    }`}
                  >
                    {idx === 0 ? "A-" : idx === 1 ? "A" : "A+"}
                  </button>
                ))}
              </div>

              <span className="w-px h-4 bg-[var(--xp-border)] mx-0.5" aria-hidden="true" />

              <button
                type="button"
                onClick={() => setShowBilingual((prev) => !prev)}
                className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95 ${
                  showBilingual
                    ? "bg-brand-tint text-brand-text font-bold"
                    : "text-sub hover:bg-surface-hover hover:text-brand-text"
                }`}
                title="Bật/Tắt chế độ xem song ngữ"
              >
                {showBilingual ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-brand-text stroke-[2]" />
                )}
                <span>{showBilingual ? "Ẩn dịch" : "Song ngữ"}</span>
              </button>
            </div>
          </header>

          <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-6 lg:py-7 scrollbar-thin">
            <div data-testid="reading-passage-sheet" className="w-full max-w-3xl mx-auto space-y-6 select-text">
              {/* Editorial Header */}
              <div className="space-y-2 pb-4 border-b border-theme select-none">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full text-[0.6875rem] font-bold font-mono bg-brand-tint text-brand-text">
                      {getLevelLabel(passage.level)}
                    </span>
                    <span className="text-xs font-medium text-sub">
                      {formatReadingCategoryVi(passage.category)} · {passage.wordCount} từ
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs text-brand-text font-medium">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Chạm từ bất kỳ để tra</span>
                  </span>
                </div>

                <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display leading-snug tracking-tight">
                  {passage.title}
                </h1>
              </div>

              {/* Reading Paragraphs (Natural word spacing + selectable text) */}
              <div
                className={`space-y-5 font-sans text-main select-text ${
                  fontSizeLevel === "sm"
                    ? "text-sm leading-[1.8]"
                    : fontSizeLevel === "lg"
                    ? "text-lg leading-[1.9]"
                    : "text-[0.96875rem] sm:text-base leading-[1.85]"
                }`}
              >
                {paragraphs.map((paragraph, pIdx) => {
                  const transPara = translationParagraphs[pIdx] || "";
                  const lines = paragraph.split("\n");

                  return (
                    <div key={pIdx} className="space-y-2">
                      <div className="space-y-2">
                        {lines.map((line, lIdx) => {
                          const trimmedLine = line.trim();
                          const isListItem = /^[0-9]+\.\s|^[-•*]\s/.test(trimmedLine);

                          return (
                            <p
                              key={lIdx}
                              className={
                                isListItem
                                  ? "pl-4 border-l-2 border-brand-subtle my-1 font-medium"
                                  : ""
                              }
                            >
                              {line.split(" ").map((token, wIdx) => {
                                if (!token) return null;
                                const match = token.match(/^([^a-zA-Z0-9]*)(.*?)([^a-zA-Z0-9]*)$/);
                                const lead = match ? match[1] : "";
                                const core = match ? match[2] : token;
                                const trail = match ? match[3] : "";

                                const cleanWord = core.toLowerCase();
                                const isKeyVocab = passage.vocabularies?.some(
                                  (v) => v.word.toLowerCase() === cleanWord
                                );
                                // Only highlight with solid blue when in Dictionary tab
                                const isSelected =
                                  activeRightTab === "dictionary" &&
                                  selectedDeepWord?.word.toLowerCase() === cleanWord;

                                return (
                                  <React.Fragment key={wIdx}>
                                    {lead && <span>{lead}</span>}
                                    {core && (
                                      <span
                                        onClick={() => handleWordClick(core)}
                                        className={`cursor-pointer transition-colors duration-150 inline ${
                                          isSelected
                                            ? "bg-brand text-[var(--color-primary-contrast)] font-medium rounded px-1 -mx-0.5 py-0.5 shadow-2xs"
                                            : isKeyVocab
                                            ? "text-brand-text font-semibold underline underline-offset-4 decoration-[var(--color-primary)]/45 hover:bg-brand-tint rounded-xs"
                                            : "hover:text-brand-text hover:underline underline-offset-4 decoration-[var(--color-primary)]/35"
                                        }`}
                                      >
                                        {core}
                                      </span>
                                    )}
                                    {trail}{" "}
                                  </React.Fragment>
                                );
                              })}
                            </p>
                          );
                        })}
                      </div>

                      {showBilingual && transPara && (
                        <div className="pl-3.5 py-0.5 border-l-2 border-brand-subtle text-[0.8125rem] sm:text-sm text-sub font-normal leading-relaxed">
                          {transPara}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile Bottom Action to Jump to Questions */}
          <div className="block lg:hidden shrink-0 px-4 pt-2.5 pb-3 border-t border-theme bg-navbar">
            <button
              type="button"
              onClick={() => {
                setMobileViewTab("questions");
                setActiveRightTab("questions");
              }}
              className="w-full h-11 rounded-2xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs active:scale-98 transition-all cursor-pointer"
            >
              <span>Làm câu hỏi đọc hiểu ({Object.keys(answers).length}/{passage.questions.length})</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </section>

        {/* CỘT PHẢI: SLIM INSPECTOR DOCK GIỐNG /ai/conversation */}
        <aside
          data-testid="reading-right-panel"
          className={`${
            mobileViewTab !== "passage" ? "flex flex-col flex-1 lg:flex-none" : "hidden lg:flex lg:flex-col"
          } w-full lg:w-[20rem] xl:w-[21rem] shrink-0 lg:border-l border-theme bg-canvas lg:bg-surface h-full min-h-0 overflow-hidden`}
        >
          {/* Desktop Tab Switcher Aligned 1:1 With Left TopBar (52px) */}
          <div className="hidden lg:flex items-center gap-5 px-4 h-[3.25rem] border-b border-theme shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveRightTab("questions");
                setMobileViewTab("questions");
              }}
              className={`h-full flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer border-b-2 -mb-px ${
                activeRightTab === "questions"
                  ? "border-brand text-brand-text"
                  : "border-transparent text-sub hover:text-main"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Câu hỏi ({Object.keys(answers).length}/{passage.questions.length})</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveRightTab("dictionary");
                setMobileViewTab("dictionary");
              }}
              className={`h-full flex items-center gap-1.5 text-xs font-bold transition-colors cursor-pointer border-b-2 -mb-px ${
                activeRightTab === "dictionary"
                  ? "border-brand text-brand-text"
                  : "border-transparent text-sub hover:text-main"
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Tra từ điển</span>
            </button>
          </div>

          {/* Right Dock Content Area */}
          {activeRightTab === "questions" ? (
            (() => {
              const q = passage.questions[currentQuestionIndex] || passage.questions[0];
              if (!q) return null;

              const selectedOption = answers[q.id];

              return (
                <>
                  <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-3.5 scrollbar-thin">
                    {/* Compact Numeric Step Indicators */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme shrink-0">
                        Câu {currentQuestionIndex + 1}/{passage.questions.length}
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-1.5 lg:gap-1">
                        {passage.questions.map((item, idx) => {
                          const isCurrent = idx === currentQuestionIndex;
                          const isAnsweredItem = answers[item.id] !== undefined;
                          const isCorrectItem = isSubmitted && answers[item.id] === item.correct;
                          const isWrongItem =
                            isSubmitted &&
                            answers[item.id] !== undefined &&
                            answers[item.id] !== item.correct;

                          return (
                            <button
                              key={item.id}
                              type="button"
                              aria-label={`Câu ${idx + 1}`}
                              onClick={() => setCurrentQuestionIndex(idx)}
                              className={`h-11 min-w-11 lg:h-6 lg:min-w-6 px-1.5 rounded-md text-xs font-bold font-mono transition-all cursor-pointer ${
                                isCorrectItem
                                  ? `bg-emerald-tint text-emerald-text ${
                                      isCurrent
                                        ? "ring-2 ring-emerald-accent"
                                        : "border border-emerald-accent/40"
                                    }`
                                  : isWrongItem
                                  ? `bg-crimson-tint text-crimson-text ${
                                      isCurrent
                                        ? "ring-2 ring-crimson-accent"
                                        : "border border-crimson-accent/40"
                                    }`
                                  : isCurrent
                                  ? "bg-brand-tint text-brand-text ring-1 ring-[var(--color-primary-ring)]"
                                  : isAnsweredItem
                                  ? "bg-surface-hover text-brand-text"
                                  : "text-sub hover:bg-surface-hover"
                              }`}
                            >
                              {idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Question Prompt */}
                    <h3 className="text-sm font-bold text-main leading-snug">
                      {q.text}
                    </h3>

                    {/* 4 Clean Answer Options */}
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const isOptionChosen = selectedOption === optIdx;
                        const isThisCorrect = isSubmitted && optIdx === q.correct;
                        const isThisWrongChosen =
                          isSubmitted && isOptionChosen && optIdx !== q.correct;

                        return (
                          <button
                            key={optIdx}
                            disabled={isSubmitted}
                            type="button"
                            onClick={() => handleSelectOption(q.id, optIdx)}
                            className={`w-full min-h-[2.75rem] py-2.5 px-3 rounded-xl border text-left text-xs sm:text-[0.8125rem] font-medium flex items-center justify-between gap-2 transition-all cursor-pointer ${
                              isThisCorrect
                                ? "bg-emerald-tint border-emerald-accent text-emerald-text font-bold"
                                : isThisWrongChosen
                                ? "bg-crimson-tint border-crimson-accent text-crimson-text font-bold"
                                : isOptionChosen
                                ? "bg-brand-tint border-brand text-brand-text font-bold"
                                : "bg-surface border-theme text-main hover:border-brand/40 hover:bg-surface-hover"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-5.5 h-5.5 rounded-md flex items-center justify-center text-[0.6875rem] font-mono font-bold shrink-0 transition-colors ${
                                  isThisCorrect
                                    ? "bg-emerald-accent text-[var(--color-primary-contrast)]"
                                    : isThisWrongChosen
                                    ? "bg-crimson-accent text-[var(--color-primary-contrast)]"
                                    : isOptionChosen
                                    ? "bg-brand text-[var(--color-primary-contrast)]"
                                    : "bg-surface-hover text-sub"
                                }`}
                              >
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span className="leading-snug">{opt}</span>
                            </div>

                            {isThisCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-text shrink-0" />
                            )}
                            {isThisWrongChosen && (
                              <XCircle className="w-4 h-4 text-crimson-text shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation after submission */}
                    <div aria-live="polite">
                      {isSubmitted && (
                        <div className="p-3 rounded-xl bg-brand-tint/60 border border-brand-subtle text-xs text-main space-y-1">
                          <span className="font-bold text-brand-text block font-display">
                            Giải thích đáp án:
                          </span>
                          <p className="leading-relaxed">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Pinned Dock Bottom Footer */}
                  <div className="px-4 py-3 border-t border-theme bg-canvas lg:bg-surface shrink-0">
                    {!isSubmitted ? (
                      <div className="flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          disabled={currentQuestionIndex === 0}
                          onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
                          className="h-11 lg:h-9 px-2.5 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover flex items-center gap-0.5 cursor-pointer transition-colors shrink-0"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                          <span>Trước</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleSubmitQuiz}
                          disabled={isSubmitting}
                          className="flex-1 h-11 lg:h-9 px-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-75 text-[var(--color-primary-contrast)] font-bold text-xs shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all"
                        >
                          {isSubmitting ? (
                            <>
                              <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                              <span>Đang chấm...</span>
                            </>
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                              <span>Nộp bài ({Object.keys(answers).length}/{passage.questions.length})</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={currentQuestionIndex >= passage.questions.length - 1}
                          onClick={() =>
                            setCurrentQuestionIndex((prev) =>
                              Math.min(passage.questions.length - 1, prev + 1)
                            )
                          }
                          className="h-11 lg:h-9 px-2.5 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover flex items-center gap-0.5 cursor-pointer transition-colors shrink-0"
                        >
                          <span>Tiếp</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5" aria-live="polite">
                        <div className="p-3 rounded-xl bg-canvas-subtle border border-theme flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-9 h-9 rounded-lg border flex items-center justify-center font-black text-xs tabular-nums ${
                                (serverFeedback?.isPassed ?? quizScore.percent >= 60)
                                  ? "bg-emerald-tint text-emerald-text border-emerald-accent/30"
                                  : "bg-amber-tint text-amber-text border-amber-accent/30"
                              }`}
                            >
                              {serverFeedback?.accuracy ?? quizScore.percent}%
                            </div>
                            <div>
                              <p className="text-xs font-bold text-main">
                                Đúng {quizScore.correct}/{quizScore.total} câu
                              </p>
                              <span
                                className={`text-[0.6875rem] font-semibold ${
                                  (serverFeedback?.xpEarned ?? 0) > 0
                                    ? "text-emerald-text"
                                    : "text-sub"
                                }`}
                              >
                                +{serverFeedback?.xpEarned ?? 0} XP Đọc hiểu
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleResetQuiz}
                            className="h-11 lg:h-8 px-3 rounded-lg border border-theme text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Làm lại</span>
                          </button>
                        </div>

                        {roadmapReturnUrl ? (
                          <Link
                            href={roadmapReturnUrl}
                            className="w-full h-11 lg:h-9 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-bold text-xs shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all"
                          >
                            <span>
                              {roadmapUnitNumber
                                ? `Tiếp tục Lộ trình (Unit ${roadmapUnitNumber})`
                                : "Tiếp tục Lộ trình"}
                            </span>
                            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                          </Link>
                        ) : nextPassage ? (
                          <button
                            type="button"
                            onClick={() => router.push(`/study/reading/${nextPassage.id}`)}
                            className="w-full h-11 lg:h-9 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-bold text-xs shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all"
                          >
                            <span>Bài đọc tiếp theo</span>
                            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleBack}
                            className="w-full h-11 lg:h-9 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <span>Quay lại danh mục</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </>
              );
            })()
          ) : (
            /* TAB 2: STREAMLINED, REAL-CONTEXT DICTIONARY INSPECTOR */
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-5 scrollbar-thin">
                {/* Search Input */}
                <div className="relative">
                  <label htmlFor="reading-dict-search" className="sr-only">
                    Nhập từ vựng để tra nghĩa
                  </label>
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-theme pointer-events-none" />
                  <input
                    id="reading-dict-search"
                    type="text"
                    aria-label="Nhập từ vựng để tra nghĩa"
                    placeholder="Nhập từ vựng bất kỳ để tra nghĩa..."
                    value={dictSearchQuery}
                    onChange={(e) => setDictSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && dictSearchQuery.trim()) {
                        handleWordClick(dictSearchQuery.trim());
                      }
                    }}
                    className="w-full h-11 pl-10 pr-20 text-base sm:text-sm font-medium rounded-full bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:bg-surface transition-all"
                  />
                  {dictSearchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => handleWordClick(dictSearchQuery.trim())}
                      className="absolute right-0 lg:right-1 top-1/2 -translate-y-1/2 h-11 lg:h-9 px-3.5 lg:px-3 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-bold cursor-pointer transition-colors"
                    >
                      Tra từ
                    </button>
                  )}
                </div>

                <div aria-live="polite">
                {isSearchingDict ? (
                  <div className="py-8 space-y-4">
                    <ShimmerBox className="h-6 w-36 rounded-lg" />
                    <ShimmerBox className="h-4 w-24 rounded-lg" />
                    <ShimmerBox className="h-20 w-full rounded-2xl" />
                  </div>
                ) : selectedDeepWord ? (
                  <div className="space-y-5">
                    {/* Unified Word Header: Word + POS + IPA + Audio + Save */}
                    <div className="space-y-3 pb-4 border-b border-theme">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <h3 className="text-xl sm:text-2xl font-extrabold text-main capitalize font-display">
                              {selectedDeepWord.word}
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full text-[0.6875rem] font-bold font-mono bg-brand-tint text-brand-text">
                              {selectedDeepWord.pos}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 pt-0.5">
                            <span className="font-mono text-sub font-semibold text-xs sm:text-sm">
                              {selectedDeepWord.ipa}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyIpa(selectedDeepWord.ipa)}
                              aria-label="Sao chép phiên âm IPA"
                              className="w-11 h-11 lg:w-7 lg:h-7 flex items-center justify-center rounded-md text-muted-theme hover:text-main cursor-pointer"
                              title="Sao chép phiên âm IPA"
                            >
                              {copiedIpa ? (
                                <Check className="w-3.5 h-3.5 text-emerald-text" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isWordSaved(selectedDeepWord.word) || isSavingWord}
                          onClick={() => handleSaveToNotebook(selectedDeepWord)}
                          className={`h-11 lg:h-8 px-3 rounded-full border text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 active:scale-95 ${
                            isWordSaved(selectedDeepWord.word)
                              ? "bg-emerald-tint border-emerald-accent/40 text-emerald-text cursor-default"
                              : "bg-surface border-theme text-main hover:border-brand/50 hover:text-brand-text cursor-pointer"
                          }`}
                        >
                          {isWordSaved(selectedDeepWord.word) ? (
                            <>
                              <BookmarkCheck className="w-3.5 h-3.5 text-emerald-text" />
                              <span>Đã lưu</span>
                            </>
                          ) : (
                            <>
                              <Bookmark className="w-3.5 h-3.5" />
                              <span>Lưu sổ tay</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Audio Buttons Row */}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => speakLessonText(selectedDeepWord.word, { rate: 1.0 })}
                          className="min-h-[2.75rem] lg:min-h-[2.25rem] px-3 py-1.5 rounded-full bg-brand-tint hover:bg-brand text-brand-text hover:text-[var(--color-primary-contrast)] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Nghe chuẩn (1.0x)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => speakLessonText(selectedDeepWord.word, { rate: 0.75 })}
                          className="min-h-[2.75rem] lg:min-h-[2.25rem] px-3 py-1.5 rounded-full bg-surface-hover hover:bg-surface border border-theme text-sub hover:text-main text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Volume1 className="w-3.5 h-3.5" />
                          <span>Nghe chậm (0.75x)</span>
                        </button>
                      </div>
                    </div>

                    {/* Meaning & Real Detail Meaning */}
                    <div className="space-y-1.5">
                      <span className="text-[0.6875rem] font-bold text-muted-theme uppercase tracking-wider block">
                        Nghĩa tiếng Việt
                      </span>
                      <p className="text-sm sm:text-base text-main font-bold leading-relaxed">
                        {selectedDeepWord.meaning}
                      </p>
                      {selectedDeepWord.detailMeaning && (
                        <p className="text-xs sm:text-sm text-sub leading-relaxed">
                          {selectedDeepWord.detailMeaning}
                        </p>
                      )}
                    </div>

                    {/* Real Context Sentence from the Reading Passage */}
                    {selectedDeepWord.example && (
                      <div className="p-4 rounded-2xl bg-canvas-subtle border border-theme space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[0.6875rem] font-bold text-muted-theme uppercase tracking-wider">
                            Ngữ cảnh trong bài đọc
                          </span>
                          <button
                            type="button"
                            aria-label="Nghe câu ví dụ"
                            onClick={() => speakLessonText(selectedDeepWord.example)}
                            className="w-11 h-11 lg:w-7 lg:h-7 flex items-center justify-center rounded-md text-brand-text hover:bg-brand-tint cursor-pointer"
                            title="Nghe câu ví dụ"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-main font-medium leading-relaxed">
                          &ldquo;{selectedDeepWord.example}&rdquo;
                        </p>
                      </div>
                    )}

                    {/* Real Synonyms Only */}
                    {selectedDeepWord.synonyms && selectedDeepWord.synonyms.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[0.6875rem] font-bold text-muted-theme uppercase tracking-wider block">
                          Từ đồng nghĩa
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedDeepWord.synonyms.map((s, sIdx) => (
                            <button
                              key={sIdx}
                              type="button"
                              onClick={() => handleWordClick(s)}
                              className="min-h-[2.75rem] lg:min-h-0 px-3 py-1 rounded-full bg-surface-hover text-xs font-semibold text-main hover:bg-brand hover:text-[var(--color-primary-contrast)] cursor-pointer transition-colors"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}
                </div>

                {/* Key Vocabularies Shelf */}
                {passage.vocabularies && passage.vocabularies.length > 0 && (
                  <div className="pt-4 border-t border-theme space-y-2.5">
                    <span className="text-xs font-bold text-sub block">
                      Từ vựng trọng tâm trong bài ({passage.vocabularies.length})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {passage.vocabularies.map((v, i) => {
                        const isThisSelected =
                          selectedDeepWord?.word.toLowerCase() === v.word.toLowerCase();
                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleWordClick(v.word)}
                            className={`min-h-[2.75rem] lg:min-h-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                              isThisSelected
                                ? "bg-brand-tint text-brand-text border-brand-subtle font-bold"
                                : "bg-canvas-subtle border-theme text-main hover:border-brand/50"
                            }`}
                          >
                            {v.word}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
        </aside>
      </div>
    </div>
  );
}
