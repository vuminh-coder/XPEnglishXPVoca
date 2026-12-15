"use client";

import React, { use, useState, useMemo, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ArrowLeft, ArrowRight } from "lucide-react";

import { BASIC_VOCABULARY_THEMES, BASIC_VOCABULARIES } from "@/features/vocabulary/data/basicVocabularies";
import { ADVANCED_VOCABULARY_THEMES, ADVANCED_VOCABULARIES } from "@/features/vocabulary/data/advancedVocabularies";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useVocabularyCatalogStore } from "@/stores/vocabularyCatalogStore";
import { hasVocabXpRewardClaimed, markVocabXpRewardClaimed } from "@/shared/utils/vocabXpGuards";
import { useUserStore } from "@/stores/userStore";
import { useUiStore } from "@/stores/uiStore";
import { safeSpeakText } from "@/shared/utils/mobileAudio";
import { useStudyTimeTracker } from "@/shared/hooks/useStudyTimeTracker";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";

import {
  ThemeDetailHeaderBanner,
  FlashcardStudioPane,
  VocabularyListPane,
  QuizArenaPane,
  AiCoachPane,
  useVocabularyFlashcard,
  useVocabularyQuiz,
  useVocabularyAiCoach,
  matchVietnameseSearch,
} from "@/features/vocabulary";

export default function ThemeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const {
    fetchThemeVocabs,
    fetchThemeDetail,
    filters,
    themeViewModes,
    setThemeViewMode,
  } = useVocabularyCatalogStore();
  const viewMode = themeViewModes[id] || filters.viewMode || "flashcard";

  const handleSwitchViewMode = useCallback(
    (mode: "flashcard" | "list" | "quiz" | "ai") => {
      setThemeViewMode(id, mode);
    },
    [id, setThemeViewMode]
  );

  // Instant local dataset fallback for 0ms instant render
  const localInitialVocabs = useMemo(() => {
    const cached = useVocabularyCatalogStore.getState().themeWordsCache[id]?.data;
    if (cached && cached.length > 0) return cached;
    const basicList = BASIC_VOCABULARIES.filter((v) => v.themeId === id);
    if (basicList.length > 0) return basicList;
    return ADVANCED_VOCABULARIES.filter((v) => v.themeId === id);
  }, [id]);

  const [vocabs, setVocabs] = useState<any[]>(localInitialVocabs);
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstLearnRewardedRef = useRef<Set<string>>(new Set());

  const userId = useUserStore((s) => s.user?.id);
  const awardXp = useUserStore((s) => s.awardXp);
  const { toggleFavorite, learned, practiceWord, vocabSyncError, clearVocabSyncError, loadLearnedWords } =
    useVocabularyStore();
  const { setSidebarCollapsed } = useUiStore();

  // Hydrate persisted vocabulary mastery & favorites and isolate in-memory XP guard on account switch
  useEffect(() => {
    firstLearnRewardedRef.current.clear();
    useVocabularyStore.getState().loadLearnedWords(userId || "local_user");
  }, [userId]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const theme = useMemo(() => {
    const storeTheme = fetchThemeDetail(id);
    if (storeTheme) return storeTheme;
    const basicFound = BASIC_VOCABULARY_THEMES.find((t) => t.id === id);
    if (basicFound) return basicFound;
    const advancedFound = ADVANCED_VOCABULARY_THEMES.find((t) => t.id === id);
    if (advancedFound) return advancedFound;
    return {
      id,
      name: `Chủ đề ${id.toUpperCase()}`,
      nameEn: `Theme ${id}`,
      icon: "⛺",
      difficulty: 2,
      totalVocabs: vocabs.length || 20,
      color: "var(--color-primary)",
    };
  }, [id, vocabs.length, fetchThemeDetail]);

  const nextTheme = useMemo(() => {
    const basicIdx = BASIC_VOCABULARY_THEMES.findIndex((t) => t.id === id);
    if (basicIdx !== -1) {
      return BASIC_VOCABULARY_THEMES[basicIdx + 1] || null;
    }
    const advIdx = ADVANCED_VOCABULARY_THEMES.findIndex((t) => t.id === id);
    if (advIdx !== -1) {
      return ADVANCED_VOCABULARY_THEMES[advIdx + 1] || null;
    }
    return null;
  }, [id]);

  // SWR fetch with in-memory caching and background revalidation
  useEffect(() => {
    let isMounted = true;
    fetchThemeVocabs(id).then((data) => {
      if (isMounted && data && data.length > 0) {
        setVocabs(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [id, fetchThemeVocabs]);

  // Collapse desktop sidebar in interactive studio modes so Flashcard / Quiz / AI Coach breathes
  useEffect(() => {
    if (viewMode === "flashcard" || viewMode === "quiz" || viewMode === "ai") {
      setSidebarCollapsed(true);
    } else {
      setSidebarCollapsed(false);
    }
    return () => {
      setSidebarCollapsed(false);
    };
  }, [viewMode, setSidebarCollapsed]);

  const showToastMsg = useCallback((title: string, body: string) => {
    setToast({ title, body });
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const speak = useCallback((word: string, rate = 0.9, lang = "en-US") => {
    safeSpeakText(word, { rate, lang });
  }, []);

  // Hook 1: Flashcard Stage State & Logic
  const {
    currentIndex,
    setCurrentIndex,
    isFlipped,
    setIsFlipped,
    isWordMasked,
    setIsWordMasked,
    activeVocab,
    handleNext: handleNextCard,
    handlePrev: handlePrevCard,
    handleShuffle: handleShuffleCards,
  } = useVocabularyFlashcard({
    themeId: id,
    vocabs,
    setVocabs,
    viewMode,
    onSpeak: speak,
    showToastMsg,
  });

  // Hook 2: Quiz Arena State & Logic
  const {
    quizIndex,
    quizScore,
    selectedAnswer,
    isQuizSubmitted,
    quizFinished,
    answeredByIndex,
    currentQuizItem,
    quizOptions,
    handleAnswerQuiz,
    handlePrevQuizQuestion,
    handleNextQuizQuestion,
    handleResetQuiz,
  } = useVocabularyQuiz({
    themeId: id,
    vocabs,
    practiceWord,
    awardXp,
    showToastMsg,
  });

  // Hook 3: AI Tutor State & Logic
  const {
    aiQuestion,
    setAiQuestion,
    aiResponse,
    isAiLoading,
    handleAiAsk,
  } = useVocabularyAiCoach({
    themeId: id,
    themeName: theme.name,
    themeNameEn: theme.nameEn,
    awardXp,
    showToastMsg,
  });

  // Track active study minutes accurately through unified hook
  useStudyTimeTracker("vocab", {
    activeCondition: !!activeVocab,
  });

  // Computed Theme Metrics
  const learnedCount = useMemo(() => {
    if (!vocabs.length) return 0;
    const vocabIds = new Set(vocabs.map((v) => v.id));
    return learned.filter(
      (l) => vocabIds.has(l.vocabId) && (l.isLearned || (l.proficiency && l.proficiency > 0))
    ).length;
  }, [vocabs, learned]);

  const favoriteCount = useMemo(() => {
    if (!vocabs.length) return 0;
    const vocabIds = new Set(vocabs.map((v) => v.id));
    return learned.filter((l) => vocabIds.has(l.vocabId) && l.isFavorite).length;
  }, [vocabs, learned]);

  const unlearnedCount = useMemo(() => {
    return Math.max(0, vocabs.length - learnedCount);
  }, [vocabs.length, learnedCount]);

  const progressPercent = useMemo(() => {
    if (!vocabs.length) return 0;
    return Math.round((learnedCount / vocabs.length) * 100);
  }, [vocabs.length, learnedCount]);

  const learnedVocabIds = useMemo(
    () => new Set(learned.filter((l) => l.isLearned).map((l) => l.vocabId)),
    [learned]
  );

  const activeState = useMemo(
    () => (activeVocab ? learned.find((l) => l.vocabId === activeVocab.id) : null),
    [activeVocab, learned]
  );
  const isCurrentFav = activeState?.isFavorite || false;

  // List Mode Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "unlearned" | "learned" | "favorite">("all");

  const filteredVocabs = useMemo(() => {
    return vocabs.filter((v) => {
      const q = searchQuery.trim();
      const matchesSearch =
        !q ||
        matchVietnameseSearch(v.word, q) ||
        matchVietnameseSearch(v.phonetic, q) ||
        matchVietnameseSearch(v.definitionVn, q) ||
        matchVietnameseSearch(v.definition, q);

      if (!matchesSearch) return false;

      const state = learned.find((l) => l.vocabId === v.id);
      if (filterStatus === "learned") return !!state?.isLearned;
      if (filterStatus === "unlearned") return !state?.isLearned;
      if (filterStatus === "favorite") return !!state?.isFavorite;

      return true;
    });
  }, [vocabs, searchQuery, filterStatus, learned]);

  // Guard XP reward so each word grants first-time mastery XP strictly once per user (VR-02 / VR2-02)
  const handleMarkWordLearned = useCallback(
    (vocabId: string) => {
      const uid = userId || "local_user";
      const existing = useVocabularyStore.getState().learned.find((l) => l.vocabId === vocabId);
      const alreadyLearned = Boolean(existing?.isLearned || (existing?.proficiency ?? 0) > 0);
      const guardKey = `${uid}:${vocabId}`;
      const scopeToken = `learn:${vocabId}`;
      const wordLabel = vocabs.find((x) => x.id === vocabId)?.word || "";
      practiceWord(vocabId, true);
      if (
        !alreadyLearned &&
        !firstLearnRewardedRef.current.has(guardKey) &&
        !hasVocabXpRewardClaimed(uid, scopeToken)
      ) {
        firstLearnRewardedRef.current.add(guardKey);
        markVocabXpRewardClaimed(uid, scopeToken);
        awardXp(15, "vocab");
        showToastMsg("Đã thuộc từ!", `+15 XP cho từ "${wordLabel}".`);
      } else {
        showToastMsg("Đã ôn lại từ", wordLabel ? `Củng cố ghi nhớ từ "${wordLabel}".` : "Đã cập nhật.");
      }
    },
    [userId, vocabs, practiceWord, awardXp, showToastMsg]
  );

  const handleToggleWordFavorite = useCallback(
    (vocabId: string) => {
      const wasFav = !!useVocabularyStore.getState().learned.find((l) => l.vocabId === vocabId)?.isFavorite;
      toggleFavorite(vocabId);
      showToastMsg(
        "Yêu thích",
        !wasFav ? "Đã thêm từ vào mục yêu thích" : "Đã bỏ từ khỏi mục yêu thích"
      );
    },
    [toggleFavorite, showToastMsg]
  );

  // Keyboard navigation for Flashcard & Quiz modes
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (viewMode === "flashcard" && vocabs.length > 0 && activeVocab) {
        if (e.code === "Space") {
          e.preventDefault();
          setIsFlipped((prev) => !prev);
        } else if (e.code === "ArrowLeft") {
          e.preventDefault();
          setIsFlipped(false);
          setCurrentIndex((prev) => (prev > 0 ? prev - 1 : vocabs.length - 1));
        } else if (e.code === "ArrowRight") {
          e.preventDefault();
          setIsFlipped(false);
          setCurrentIndex((prev) => (prev < vocabs.length - 1 ? prev + 1 : 0));
        } else if (e.code === "KeyP" || e.code === "KeyA") {
          e.preventDefault();
          speak(activeVocab.word);
        } else if (e.code === "KeyM") {
          e.preventDefault();
          setIsWordMasked((prev) => !prev);
        } else if (e.code === "KeyF") {
          e.preventDefault();
          handleToggleWordFavorite(activeVocab.id);
        } else if (e.code === "KeyS") {
          e.preventDefault();
          handleShuffleCards();
        }
      }

      if (viewMode === "quiz" && !quizFinished) {
        if (e.code === "ArrowLeft") {
          e.preventDefault();
          handlePrevQuizQuestion();
          return;
        }

        if (!isQuizSubmitted) {
          if (["Digit1", "Numpad1", "KeyA"].includes(e.code) && quizOptions[0]) {
            e.preventDefault();
            handleAnswerQuiz(0);
          } else if (["Digit2", "Numpad2", "KeyB"].includes(e.code) && quizOptions[1]) {
            e.preventDefault();
            handleAnswerQuiz(1);
          } else if (["Digit3", "Numpad3", "KeyC"].includes(e.code) && quizOptions[2]) {
            e.preventDefault();
            handleAnswerQuiz(2);
          } else if (["Digit4", "Numpad4", "KeyD"].includes(e.code) && quizOptions[3]) {
            e.preventDefault();
            handleAnswerQuiz(3);
          }
        } else {
          if (["Space", "Enter", "ArrowRight"].includes(e.code)) {
            e.preventDefault();
            handleNextQuizQuestion();
          }
        }

        if (e.code === "KeyP" && currentQuizItem) {
          e.preventDefault();
          speak(currentQuizItem.word);
        }
      }
    },
    [
      viewMode,
      vocabs,
      activeVocab,
      handleToggleWordFavorite,
      setIsFlipped,
      setCurrentIndex,
      setIsWordMasked,
      handleShuffleCards,
      speak,
      quizFinished,
      isQuizSubmitted,
      quizOptions,
      currentQuizItem,
      handleAnswerQuiz,
      handlePrevQuizQuestion,
      handleNextQuizQuestion,
    ]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div
      className="min-h-full bg-canvas text-main flex flex-col font-sans select-none"
      suppressHydrationWarning
    >
      {/* Compact Toast Notice */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] sm:bottom-6 right-4 sm:right-6 z-[600] pointer-events-none"
          >
            <div className="bg-surface text-main border border-theme px-3.5 py-2.5 rounded-xl shadow-md flex items-center gap-2.5 max-w-xs pointer-events-auto">
              <CheckCircle2 className="w-4 h-4 text-emerald-text shrink-0" />
              <div className="min-w-0">
                <div className="text-[0.78125rem] font-bold leading-tight">{toast.title}</div>
                <div className="text-[0.71875rem] text-sub truncate mt-0.5">
                  {toast.body}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-only Compact Header */}
      <AppTopHeader
        className="lg:hidden"
        showGamificationStats={false}
        hideMobileSearch={true}
        onBack={() => router.push("/vocabulary")}
        leftContent={
          <span className="text-sm font-bold text-main truncate max-w-full sm:max-w-[16.25rem]">
            {theme.name}
          </span>
        }
        rightMobileContent={
          nextTheme ? (
            <Link
              href={`/vocabulary/${nextTheme.id}`}
              className="min-h-[2.75rem] px-2 inline-flex items-center gap-1 text-xs font-semibold text-sub hover:text-brand-text transition-colors whitespace-nowrap"
            >
              <span>Bài tiếp</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          ) : undefined
        }
      />

      {/* Centered Unboxed Editorial Workspace (div inside shell <main id="app-content"> to prevent nested <main>) */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-8 lg:px-10 pt-3.5 sm:pt-4 lg:pt-5 pb-24 md:pb-10 space-y-5">
        <ThemeDetailHeaderBanner
          theme={theme}
          totalVocabs={vocabs.length}
          learnedCount={learnedCount}
          favoriteCount={favoriteCount}
          progressPercent={progressPercent}
          viewMode={viewMode}
          onSwitchViewMode={handleSwitchViewMode}
          rightSlot={
            nextTheme ? (
              <Link
                href={`/vocabulary/${nextTheme.id}`}
                className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-sub hover:text-brand-text transition-colors"
              >
                <span className="truncate max-w-[16.25rem] xl:max-w-[21.25rem]">
                  Bài tiếp: {nextTheme.name}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            ) : undefined
          }
        />

        {/* Sync Error Alert Banner (VR2-03 / VR2-06) */}
        {vocabSyncError && (
          <div
            role="alert"
            aria-live="polite"
            className="p-3 rounded-xl bg-amber-tint border border-amber-accent/30 text-amber-text text-xs font-semibold flex items-center justify-between gap-3"
          >
            <span className="truncate">{vocabSyncError}</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  clearVocabSyncError();
                  useVocabularyStore.getState().invalidateVocabCache();
                  loadLearnedWords(userId || "local_user");
                }}
                className="min-h-[2.75rem] sm:min-h-0 px-2.5 py-1 rounded-lg bg-surface border border-theme text-main hover:bg-surface-hover cursor-pointer"
              >
                Thử lại
              </button>
              <button
                type="button"
                onClick={clearVocabSyncError}
                aria-label="Đóng thông báo lỗi đồng bộ"
                className="min-h-[2.75rem] sm:min-h-0 px-2.5 py-1 rounded-lg bg-surface border border-theme text-sub hover:text-main hover:bg-surface-hover cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        )}

        {/* MODE 1: FLASHCARD STUDIO */}
        {viewMode === "flashcard" &&
          (activeVocab ? (
            <FlashcardStudioPane
              activeVocab={activeVocab}
              currentIndex={currentIndex}
              totalVocabs={vocabs.length}
              isFlipped={isFlipped}
              setIsFlipped={setIsFlipped}
              isWordMasked={isWordMasked}
              setIsWordMasked={setIsWordMasked}
              isFavorite={isCurrentFav}
              theme={theme}
              vocabs={vocabs}
              onSelectWord={setCurrentIndex}
              learnedVocabIds={learnedVocabIds}
              onToggleFavorite={handleToggleWordFavorite}
              onSpeak={speak}
              onMarkLearned={handleMarkWordLearned}
              onPrev={handlePrevCard}
              onNext={handleNextCard}
              onShuffle={handleShuffleCards}
            />
          ) : (
            <div className="py-16 text-center max-w-md mx-auto space-y-3">
              <p className="text-[0.9375rem] font-bold text-main">
                Chủ đề chưa có dữ liệu từ vựng
              </p>
              <p className="text-[0.8125rem] text-sub">
                Không tìm thấy danh sách từ vựng cho chủ đề này.
              </p>
              <Link
                href="/vocabulary"
                className="inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-brand-text hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Về kho từ vựng</span>
              </Link>
            </div>
          ))}

        {/* MODE 2: EDITORIAL DICTIONARY LIST */}
        {viewMode === "list" && (
          <VocabularyListPane
            vocabs={vocabs}
            filteredVocabs={filteredVocabs}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            unlearnedCount={unlearnedCount}
            learnedCount={learnedCount}
            favoriteCount={favoriteCount}
            learnedState={learned}
            onSpeak={speak}
            onToggleFavorite={handleToggleWordFavorite}
            onPractice={handleMarkWordLearned}
          />
        )}

        {/* MODE 3: QUIZ ARENA */}
        {viewMode === "quiz" && (
          <QuizArenaPane
            quizFinished={quizFinished}
            currentQuizItem={currentQuizItem}
            quizIndex={quizIndex}
            totalQuestions={vocabs.length}
            quizScore={quizScore}
            quizOptions={quizOptions}
            selectedAnswer={selectedAnswer}
            isQuizSubmitted={isQuizSubmitted}
            vocabs={vocabs}
            answeredByIndex={answeredByIndex}
            onAnswerQuiz={handleAnswerQuiz}
            onPrevQuestion={handlePrevQuizQuestion}
            onNextQuestion={handleNextQuizQuestion}
            onResetQuiz={handleResetQuiz}
            onSpeak={speak}
          />
        )}

        {/* MODE 4: AI COACH */}
        {viewMode === "ai" && (
          <AiCoachPane
            themeName={theme.name}
            aiQuestion={aiQuestion}
            setAiQuestion={setAiQuestion}
            aiResponse={aiResponse}
            isAiLoading={isAiLoading}
            onAiAsk={handleAiAsk}
            vocabs={vocabs}
          />
        )}
      </div>
    </div>
  );
}
