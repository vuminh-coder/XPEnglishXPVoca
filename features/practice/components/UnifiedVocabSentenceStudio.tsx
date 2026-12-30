"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import { WordLinkGame, SentenceBuilderGame } from "@/features/games";
import { gameAudio } from "@/features/games/utils/gameAudio";
import { partitionVocabularyPool } from "@/features/vocabulary/utils/vocabularyPartition";
import { AiCoachPane, useVocabularyAiCoach } from "@/features/vocabulary";
import { buildRoadmapReturnUrl } from "@/features/roadmap/utils/roadmapNavigation";
import { resolveActiveRoadmapContext } from "@/features/roadmap/utils/roadmapContextResolver";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { useUiStore } from "@/stores/uiStore";
import { useAuthStore } from "@/stores/authStore";
import { useNotificationStore } from "@/stores/notificationStore";
import { usePracticeSession } from "../hooks/usePracticeSession";
import { usePracticeKeyboard } from "../hooks/usePracticeKeyboard";
import { SubMode } from "../types";
import {
  PracticeMacroTab,
  normalizeMacroTab,
  isValidSmartDeckId,
  resolveSmartDeck,
  resolveThemeDeck,
  resolveStudioReturnTarget,
} from "../utils/vocabDeckResolver";
import { PracticeSubModeBar } from "./PracticeSubModeBar";
import { PracticeQuizArena } from "./PracticeQuizArena";
import { PracticeFlashcardArena } from "./PracticeFlashcardArena";
import { PracticeWritingArena } from "./PracticeWritingArena";
import { PracticeSpeakingArena } from "./PracticeSpeakingArena";
import { PracticeResultSkeleton } from "./skeletons/PracticeResultSkeleton";
import {
  buildPracticeContextKey,
  buildPracticeResultUrl,
  buildStudioLaunchUrl,
  savePracticeResultSnapshot,
  type PracticeResultQueryInput,
} from "../utils/practiceResultStorage";
import { PracticeCompanionSpeech } from "./PracticeCompanionSpeech";
import { PracticeBottomBar } from "./PracticeBottomBar";
import {
  XP_CHARACTERS,
  buildShuffledCharacterIndices,
} from "@/features/games/data/characterRoster";

export interface UnifiedVocabSentenceStudioProps {
  initialMacroTab?: PracticeMacroTab;
  basePath?: string;
}

export function UnifiedVocabSentenceStudio({
  initialMacroTab,
  basePath = "/vocabulary",
}: UnifiedVocabSentenceStudioProps) {
  const session = usePracticeSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isMuted, setIsMuted] = useState(() => gameAudio.isMuted());
  const urlKey = searchParams.toString();

  // Client-shuffled companion rotation so lessons don't repeat the same fixed owl order
  const [companionOrder, setCompanionOrder] = useState<number[]>(() =>
    XP_CHARACTERS.map((_, i) => i)
  );
  useEffect(() => {
    setCompanionOrder(buildShuffledCharacterIndices());
  }, [urlKey]);

  const urlMacroTab: PracticeMacroTab = useMemo(() => {
    if (session.isCheckpoint) return "vocab";
    const tabParam = searchParams.get("tab");
    if (tabParam) return normalizeMacroTab(tabParam);
    const modeParam = searchParams.get("mode") || searchParams.get("subMode");
    if (modeParam === "match_pairs" || modeParam === "word-link") return "word-link";
    if (modeParam === "sentence_builder" || modeParam === "sentence") return "sentence";
    return initialMacroTab || "vocab";
  }, [searchParams, session.isCheckpoint, initialMacroTab]);

  const [tabOverride, setTabOverride] = useState<{
    key: string;
    tab: PracticeMacroTab;
  } | null>(null);

  const activeMacroTab: PracticeMacroTab = session.isCheckpoint
    ? "vocab"
    : tabOverride && tabOverride.key === urlKey
    ? tabOverride.tab
    : urlMacroTab;

  // Auto-collapse global navigation sidebar while inside 100dvh Focus Studio and restore on exit
  useEffect(() => {
    const uiStore = useUiStore.getState();
    const prevCollapsed = uiStore.sidebarCollapsed;
    const prevHideBottomNav = uiStore.hideBottomNav;
    uiStore.setSidebarCollapsed(true);
    uiStore.setHideBottomNav(true);
    return () => {
      const latest = useUiStore.getState();
      latest.setSidebarCollapsed(prevCollapsed);
      latest.setHideBottomNav(prevHideBottomNav);
    };
  }, []);

  const toggleAudio = () => {
    setIsMuted(gameAudio.toggleMute());
  };

  // Resolve identical vocabulary pool for WordLink & SentenceBuilder modes
  const themeParam = searchParams.get("theme") || searchParams.get("themeId");
  const unitParam = searchParams.get("unit");
  const partParam = searchParams.get("part");
  const totalPartsParam = searchParams.get("totalParts");
  const deckParam = searchParams.get("deck");
  const seedParam = searchParams.get("seed");
  const fromParam = searchParams.get("from");

  const contextualDeck = useMemo(() => {
    if (isValidSmartDeckId(deckParam)) {
      return resolveSmartDeck(
        deckParam,
        useVocabularyStore.getState().learned,
        seedParam
      );
    }
    const ctx = resolveActiveRoadmapContext({
      themeId: themeParam,
      unit: unitParam,
      part: partParam,
      totalParts: totalPartsParam,
      skillType:
        activeMacroTab === "word-link"
          ? "MATCH"
          : activeMacroTab === "sentence"
          ? "SENTENCE"
          : "VOCAB",
    });
    return resolveThemeDeck(
      themeParam || ctx.themeId,
      unitParam || (ctx.isExplicitUrl ? null : ctx.unitNumber)
    );
  }, [
    deckParam,
    seedParam,
    themeParam,
    unitParam,
    partParam,
    totalPartsParam,
    activeMacroTab,
  ]);

  const contextualPartition = useMemo(() => {
    const parsedTotal = totalPartsParam ? parseInt(totalPartsParam, 10) : NaN;
    const totalParts =
      !Number.isNaN(parsedTotal) && parsedTotal >= 1
        ? parsedTotal
        : contextualDeck.defaultTotalParts;
    const parsedPart = partParam ? parseInt(partParam, 10) : NaN;
    const part =
      !Number.isNaN(parsedPart) && parsedPart >= 1
        ? Math.min(parsedPart, totalParts)
        : 1;
    return partitionVocabularyPool(contextualDeck.pool, {
      part,
      totalParts,
    });
  }, [contextualDeck, partParam, totalPartsParam]);

  const returnTarget = useMemo(
    () =>
      resolveStudioReturnTarget({
        unit: unitParam,
        from: fromParam,
        theme: themeParam || contextualDeck.themeId,
        activeTab: activeMacroTab,
        basePath,
      }),
    [unitParam, fromParam, themeParam, contextualDeck.themeId, activeMacroTab, basePath]
  );

  const { addToast } = useNotificationStore();
  const { awardXp } = useAuthStore();
  const showAiToast = useCallback(
    (title: string, body: string) =>
      addToast({ type: "info", title, message: body }),
    [addToast]
  );
  const {
    aiQuestion,
    setAiQuestion,
    aiResponse,
    isAiLoading,
    handleAiAsk,
  } = useVocabularyAiCoach({
    themeId: contextualDeck.themeId,
    themeName: session.topicLabel || contextualDeck.topicLabel || "Từ vựng",
    themeNameEn: contextualDeck.topicLabelEn || session.topicLabel || "Vocabulary",
    awardXp,
    showToastMsg: showAiToast,
  });

  const aiCoachVocabs = useMemo(
    () =>
      session.vocabs.map((w) => ({
        id: w.id,
        word: w.word,
        pos: w.type || "",
        phonetic: w.ipa,
        definitionVn: w.meaning,
        examples: w.example ? [w.example] : undefined,
      })),
    [session.vocabs]
  );

  // 0ms In-Place Studio Mode Switcher (Preserves exact theme/unit/part/deck/from without page reload)
  const handleUnifiedModeChange = useCallback(
    (targetMode: SubMode) => {
      if (session.isCheckpoint) return;

      if (targetMode === "match_pairs") {
        setTabOverride({ key: urlKey, tab: "word-link" });
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          url.searchParams.set("tab", "word-link");
          url.searchParams.delete("subMode");
          window.history.replaceState(null, "", url.toString());
        }
        return;
      }

      if (targetMode === "sentence_builder") {
        setTabOverride({ key: urlKey, tab: "sentence" });
        if (typeof window !== "undefined") {
          const url = new URL(window.location.href);
          url.searchParams.set("tab", "sentence");
          url.searchParams.delete("subMode");
          window.history.replaceState(null, "", url.toString());
        }
        return;
      }

      setTabOverride({ key: urlKey, tab: "vocab" });
      session.setSubMode(targetMode);
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("tab", "vocab");
        url.searchParams.set("subMode", targetMode);
        window.history.replaceState(null, "", url.toString());
      }
    },
    [session, urlKey]
  );

  const activeBarSubMode: SubMode =
    activeMacroTab === "word-link"
      ? "match_pairs"
      : activeMacroTab === "sentence"
      ? "sentence_builder"
      : session.subMode === "match_pairs" || session.subMode === "sentence_builder"
      ? "quiz"
      : session.subMode;

  const handleSelectPart = useCallback(
    (targetPart: number) => {
      const qs = new URLSearchParams(searchParams.toString());
      if (contextualDeck.themeId && !qs.get("theme") && !qs.get("deck")) {
        qs.set("theme", contextualDeck.themeId);
      }
      qs.set("part", String(targetPart));
      qs.set("totalParts", String(contextualPartition.totalParts));
      qs.set("tab", activeMacroTab);
      router.push(`${basePath}?${qs.toString()}`);
    },
    [
      searchParams,
      contextualDeck.themeId,
      contextualPartition.totalParts,
      activeMacroTab,
      router,
      basePath,
    ]
  );

  const handleFlipCard = useCallback(() => {
    session.setFIsFlipped((prev: boolean) => {
      const next = !prev;
      if (next && session.currentWord) {
        session.playWordAudio(session.currentWord.word);
      }
      return next;
    });
  }, [session]);

  // Keyboard shortcuts apply only when in 4-drill Vocab tab (disabled inside AI Coach textarea composer)
  usePracticeKeyboard({
    enabled:
      activeMacroTab === "vocab" &&
      activeBarSubMode !== "ai_coach" &&
      !session.isCompleted,
    subMode: activeBarSubMode,
    currentIndex: session.currentIndex,
    qIsAnswered: session.qIsAnswered,
    qSelectedOpt: session.qSelectedOpt,
    quizOptions: session.quizOptions,
    handleSelectQuizOption: session.handleSelectQuizOption,
    handleCheckQuiz: session.handleCheckQuiz,
    fIsFlipped: session.fIsFlipped,
    setFIsFlipped: session.setFIsFlipped,
    onFlipCard: handleFlipCard,
    handleFlashcardRating: session.handleFlashcardRating,
    wIsAnswered: session.wIsAnswered,
    handleCheckWriting: session.handleCheckWriting,
    sIsAnswered: session.speech.isAnswered,
    sIsListening: session.speech.isListening,
    handleStartSpeaking: session.handleStartSpeaking,
    handleToggleBookmark: session.handleToggleBookmark,
    handlePrevQuestion: session.handlePrevQuestion,
    handleNextQuestion: session.handleNextQuestion,
  });

  // Redirect completed vocab/checkpoint studio session to `/vocabulary/result`
  const displayTopic = session.topicLabel || session.currentWord?.topic;
  const displayLevel = session.levelLabel || session.currentWord?.level;

  const scorecardReturnHref =
    session.isCheckpoint &&
    session.isCheckpointPassed &&
    returnTarget.isFromRoadmap &&
    session.roadmapUnitNumber
      ? buildRoadmapReturnUrl(Math.min(24, session.roadmapUnitNumber + 1))
      : returnTarget.href;

  const hasRedirectedResultRef = useRef<string | null>(null);

  useEffect(() => {
    const isVocabStudioActive = activeMacroTab === "vocab" || session.isCheckpoint;
    if (!isVocabStudioActive || !session.isCompleted || session.vocabs.length === 0) {
      hasRedirectedResultRef.current = null;
      return;
    }

    const resolvedThemeId = themeParam || contextualDeck.themeId || null;
    const explicitMode = searchParams.get("mode");
    const explicitSubMode = searchParams.get("subMode");
    const resolvedSubMode =
      explicitMode === "checkpoint"
        ? "checkpoint"
        : session.subMode !== "quiz"
        ? session.subMode
        : explicitSubMode;
    const levelQuery = searchParams.get("level");
    const completionKey = `${urlKey}|${session.vocabs.length}|${session.sessionCorrectCount}|${session.totalEarnedXp}|${session.currentPart}`;

    if (hasRedirectedResultRef.current === completionKey) return;
    hasRedirectedResultRef.current = completionKey;

    const queryInput: PracticeResultQueryInput = {
      theme: deckParam ? themeParam : resolvedThemeId,
      deck: deckParam,
      unit: unitParam,
      tab: activeMacroTab,
      mode: explicitMode,
      subMode: resolvedSubMode,
      part: session.currentPart,
      totalParts: session.totalParts,
      seed: seedParam,
      level: levelQuery,
      from: fromParam,
      total: session.vocabs.length,
      correct: session.sessionCorrectCount,
      xp: session.totalEarnedXp,
      time: session.elapsedTime,
      basePath,
    };

    const nextPartUrl =
      session.hasNextPart && session.nextPartNumber
        ? buildStudioLaunchUrl(queryInput, session.nextPartNumber)
        : undefined;

    savePracticeResultSnapshot({
      version: 1,
      createdAt: Date.now(),
      contextKey: buildPracticeContextKey({
        theme: queryInput.theme,
        deck: queryInput.deck,
        unit: queryInput.unit,
        part: queryInput.part,
        mode: queryInput.mode,
        subMode: queryInput.subMode,
      }),
      themeId: resolvedThemeId,
      deckId: deckParam,
      unitNumber: session.roadmapUnitNumber,
      tab: activeMacroTab,
      subMode: resolvedSubMode,
      mode: explicitMode,
      seed: seedParam,
      level: levelQuery,
      from: fromParam,
      topicLabel: displayTopic || contextualDeck.topicLabel || "Luyện từ vựng",
      levelLabel: displayLevel || contextualDeck.levelLabel || "A1",
      totalWords: session.vocabs.length,
      correctCount: session.sessionCorrectCount,
      totalEarnedXp: session.totalEarnedXp,
      elapsedTime: session.elapsedTime,
      currentPart: session.currentPart,
      totalParts: session.totalParts,
      hasNextPart: session.hasNextPart,
      nextPartNumber: session.nextPartNumber,
      isCheckpoint: session.isCheckpoint,
      isCheckpointPassed: session.isCheckpointPassed,
      characterIdx:
        companionOrder[session.vocabs.length % companionOrder.length] ?? 0,
      studioUrl: buildStudioLaunchUrl(queryInput),
      nextPartUrl,
      roadmapReturnUrl: scorecardReturnHref,
      returnLabel: returnTarget.label,
    });

    router.replace(buildPracticeResultUrl(queryInput));
  }, [
    activeMacroTab,
    session.isCompleted,
    session.vocabs.length,
    session.sessionCorrectCount,
    session.totalEarnedXp,
    session.elapsedTime,
    session.currentPart,
    session.totalParts,
    session.hasNextPart,
    session.nextPartNumber,
    session.isCheckpoint,
    session.isCheckpointPassed,
    session.roadmapUnitNumber,
    session.subMode,
    urlKey,
    themeParam,
    deckParam,
    unitParam,
    seedParam,
    fromParam,
    searchParams,
    contextualDeck.themeId,
    contextualDeck.topicLabel,
    contextualDeck.levelLabel,
    displayTopic,
    displayLevel,
    scorecardReturnHref,
    returnTarget.label,
    companionOrder,
    basePath,
    router,
  ]);

  // ── BRANCH A: WORD LINK STUDIO MODE ──
  if (activeMacroTab === "word-link" && !session.isCheckpoint) {
    return (
      <div className="w-full min-h-dvh h-dvh flex flex-col bg-canvas font-sans select-none overflow-hidden">
        <WordLinkGame
          pool={contextualPartition.items}
          themeId={contextualDeck.themeId}
          topicLabel={contextualDeck.topicLabel}
          levelLabel={contextualDeck.levelLabel}
          unitNumber={
            returnTarget.isFromRoadmap ? contextualDeck.roadmapUnitNumber : undefined
          }
          currentPart={contextualPartition.currentPart}
          totalParts={contextualPartition.totalParts}
          onNextPart={
            contextualPartition.hasNextPart && contextualPartition.nextPartNumber
              ? () => handleSelectPart(contextualPartition.nextPartNumber!)
              : undefined
          }
          onBack={() => router.push(returnTarget.href)}
          backLabel={returnTarget.label}
          subHeaderSlot={
            <PracticeSubModeBar
              subMode={activeBarSubMode}
              onSubModeChange={handleUnifiedModeChange}
            />
          }
        />
      </div>
    );
  }

  // ── BRANCH B: SENTENCE BUILDER STUDIO MODE ──
  if (activeMacroTab === "sentence" && !session.isCheckpoint) {
    return (
      <div className="w-full min-h-dvh h-dvh flex flex-col bg-canvas font-sans select-none overflow-hidden">
        <SentenceBuilderGame
          pool={contextualPartition.items}
          themeId={contextualDeck.themeId}
          topicLabel={contextualDeck.topicLabel}
          levelLabel={contextualDeck.levelLabel}
          unitNumber={
            returnTarget.isFromRoadmap ? contextualDeck.roadmapUnitNumber : undefined
          }
          currentPart={contextualPartition.currentPart}
          totalParts={contextualPartition.totalParts}
          onNextPart={
            contextualPartition.hasNextPart && contextualPartition.nextPartNumber
              ? () => handleSelectPart(contextualPartition.nextPartNumber!)
              : undefined
          }
          onBack={() => router.push(returnTarget.href)}
          backLabel={returnTarget.label}
          fullWidth
          subHeaderSlot={
            <PracticeSubModeBar
              subMode={activeBarSubMode}
              onSubModeChange={handleUnifiedModeChange}
            />
          }
        />
      </div>
    );
  }

  // ── BRANCH C: 4-DRILL VOCABULARY STUDIO MODE (Quiz · Flashcard · Writing · Speaking) ──
  const progressPct =
    session.vocabs.length > 0
      ? session.isCompleted
        ? 100
        : ((session.currentIndex +
            (session.qIsAnswered ||
            session.wIsAnswered ||
            session.speech.isAnswered
              ? 1
              : 0)) /
            session.vocabs.length) *
          100
      : 0;

  const { isAnswered, isCorrect, canSubmit, correctAnswerText } = (() => {
    if (!session.currentWord) {
      return {
        isAnswered: false,
        isCorrect: false,
        canSubmit: false,
        correctAnswerText: "",
      };
    }
    if (session.subMode === "quiz" || activeBarSubMode === "quiz") {
      return {
        isAnswered: session.qIsAnswered,
        isCorrect: session.qIsCorrect,
        canSubmit: Boolean(session.qSelectedOpt),
        correctAnswerText: session.currentWord.meaning,
      };
    }
    if (session.subMode === "writing") {
      return {
        isAnswered: session.wIsAnswered,
        isCorrect: session.wIsCorrect,
        canSubmit: session.wInput.trim().length > 0,
        correctAnswerText: session.currentWord.word,
      };
    }
    if (session.subMode === "speaking") {
      return {
        isAnswered: session.speech.isAnswered,
        isCorrect: session.speech.isCorrect,
        canSubmit: session.speech.isAnswered,
        correctAnswerText: session.currentWord.word,
      };
    }
    return {
      isAnswered: false,
      isCorrect: false,
      canSubmit: false,
      correctAnswerText: session.currentWord.meaning,
    };
  })();

  const handleSubmit = () => {
    if (activeBarSubMode === "quiz") {
      session.handleCheckQuiz();
    } else if (activeBarSubMode === "writing") {
      session.handleCheckWriting();
    }
  };

  // Context labels derived above early studio returns for unified header & result handoff

  return (
    <div className="w-full min-h-dvh h-dvh flex flex-col bg-canvas font-sans select-none overflow-hidden">
      {/* 1. TOP STUDIO HEADER & UNIFIED UNDERLINE MODE BAR */}
      <div className="w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 pt-2.5 sm:pt-3.5 pb-1 shrink-0 space-y-2">
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          {/* Context-Aware Exit Button [X] */}
          <button
            type="button"
            onClick={() => router.push(returnTarget.href)}
            title={returnTarget.label}
            aria-label={returnTarget.label}
            className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover cursor-pointer transition-colors active:scale-90"
          >
            <X className="w-6 h-6 stroke-[2.6]" />
          </button>

          {/* Emerald Progress Bar */}
          <div className="relative flex-1 h-3.5 sm:h-4 rounded-full bg-surface-hover border border-theme/60 overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(progressPct, 6)}%` }}
              transition={{ type: "spring", stiffness: 80, damping: 15 }}
            >
              <div className="absolute inset-x-2 top-[3px] h-[3px] rounded-full bg-white/40" />
            </motion.div>
          </div>

          {/* Right Context Metadata & Counters */}
          <div className="shrink-0 flex items-center gap-2 sm:gap-2.5">
            {displayTopic && !session.isCompleted && (
              <div
                data-testid="practice-topic-badge"
                title={`${displayLevel ? `${displayLevel} · ` : ""}${displayTopic}`}
                className="hidden md:inline-flex items-center gap-1.5 text-xs sm:text-[0.8125rem] font-semibold text-sub max-w-[14.5rem] shrink-0"
              >
                {displayLevel && (
                  <span className="font-sans font-extrabold text-brand-text shrink-0">
                    {displayLevel}
                  </span>
                )}
                {displayLevel && <span className="text-muted-theme">·</span>}
                <span className="truncate">{displayTopic}</span>
              </div>
            )}

            {session.totalEarnedXp > 0 && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="hidden sm:flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-black text-xs tabular-nums"
              >
                <Sparkles className="w-3.5 h-3.5 fill-current" />
                <span>+{session.totalEarnedXp} XP</span>
              </motion.div>
            )}

            <button
              type="button"
              onClick={toggleAudio}
              title={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
              aria-label={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-sub hover:text-main hover:bg-surface-hover cursor-pointer transition-colors active:scale-90"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-muted-theme" />
              ) : (
                <Volume2 className="w-5 h-5 text-main" />
              )}
            </button>

            {session.totalParts > 1 && (
              <span className="text-brand-text font-bold text-xs sm:text-[0.8125rem] tabular-nums shrink-0">
                Phần {session.currentPart}/{session.totalParts}
              </span>
            )}

            {session.isCheckpoint && (
              <div className="flex items-center gap-1 text-amber-600 dark:text-amber-300 font-extrabold text-xs sm:text-[0.8125rem] shrink-0">
                <Trophy className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>
                  Cột Mốc{" "}
                  {session.roadmapUnitNumber
                    ? `Unit ${session.roadmapUnitNumber}`
                    : "Đánh Giá"}
                </span>
              </div>
            )}

            <div className="flex items-center gap-0.5 text-sub font-extrabold font-sans text-xs sm:text-sm tabular-nums px-1">
              <span className="text-brand-text">
                {Math.min(session.vocabs.length, session.currentIndex + 1)}
              </span>
              <span className="text-muted-theme font-medium">/</span>
              <span>{session.vocabs.length}</span>
            </div>

            <button
              type="button"
              onClick={session.handleRestartSession}
              title="Luyện lại từ đầu"
              aria-label="Luyện lại từ đầu"
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full flex items-center justify-center text-sub hover:text-main hover:bg-surface-hover cursor-pointer transition-colors active:scale-90"
            >
              <RotateCcw className="w-5 h-5 stroke-[2.2]" />
            </button>
          </div>
        </div>

        {/* UNIFIED 6-MODE UNDERLINE SELECTOR (Hidden during Checkpoint) */}
        {!session.isCompleted && !session.isCheckpoint && (
          <PracticeSubModeBar
            subMode={activeBarSubMode}
            onSubModeChange={handleUnifiedModeChange}
            currentIndex={session.currentIndex}
            totalWords={session.vocabs.length}
          />
        )}

        {/* Mobile Context Caption (Hidden on md+ and on flashcard where top ribbon holds topic specs) */}
        {displayTopic && !session.isCompleted && activeBarSubMode !== "flashcard" && (
          <div className="flex md:hidden items-center justify-center gap-1.5 text-xs font-medium text-sub pt-0.5 truncate">
            {displayLevel && (
              <span className="font-sans font-extrabold text-brand-text shrink-0">
                {displayLevel}
              </span>
            )}
            {displayLevel && <span className="text-muted-theme">·</span>}
            <span className="truncate">{displayTopic}</span>
          </div>
        )}
      </div>

      {/* 2. BALANCED CENTER ARENA VIEWPORT */}
      <div
        className={`flex-1 w-full max-w-4xl lg:max-w-5xl mx-auto px-4 sm:px-6 flex flex-col justify-center ${
          activeBarSubMode === "ai_coach" && !session.isCompleted
            ? "justify-start pt-4 pb-3 sm:py-5"
            : "py-2 sm:py-3"
        } min-h-0 overflow-y-auto`}
      >
        {!session.isCompleted && session.currentWord ? (
          <div
            className={`w-full ${
              activeBarSubMode === "ai_coach" ? "max-w-full" : "max-w-3xl"
            } mx-auto flex flex-col justify-center gap-3.5 sm:gap-5 ${
              activeBarSubMode === "ai_coach" ? "" : "sm:my-auto"
            }`}
          >
            {activeBarSubMode !== "flashcard" && activeBarSubMode !== "ai_coach" && (
              <PracticeCompanionSpeech
                currentWord={session.currentWord}
                subMode={activeBarSubMode}
                characterIdx={
                  companionOrder[session.currentIndex % companionOrder.length]
                }
                isAnswered={isAnswered}
                isCorrect={isCorrect}
                fIsFlipped={session.fIsFlipped}
                isListeningMic={
                  activeBarSubMode === "speaking" ? session.speech.isListening : false
                }
                isUserTyping={
                  activeBarSubMode === "writing" &&
                  session.wInput.trim().length > 0 &&
                  !session.wIsAnswered
                }
                isHintVisible={
                  activeBarSubMode === "writing" &&
                  session.wShowHint &&
                  !session.wIsAnswered
                }
                hasPendingSelection={
                  activeBarSubMode === "quiz" &&
                  Boolean(session.qSelectedOpt) &&
                  !session.qIsAnswered
                }
                comboCount={session.sessionCorrectCount}
                onPlayAudio={session.playWordAudio}
              />
            )}

            <div className="w-full relative">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={
                    activeBarSubMode === "ai_coach"
                      ? `ai_coach-${contextualDeck.themeId || "default"}`
                      : `${activeBarSubMode}-${session.currentIndex}`
                  }
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="w-full flex flex-col justify-center min-h-0"
                >
                  {activeBarSubMode === "ai_coach" && (
                    <AiCoachPane
                      themeName={displayTopic || "Từ vựng"}
                      aiQuestion={aiQuestion}
                      setAiQuestion={setAiQuestion}
                      aiResponse={aiResponse}
                      isAiLoading={isAiLoading}
                      onAiAsk={handleAiAsk}
                      vocabs={aiCoachVocabs}
                    />
                  )}

                  {activeBarSubMode === "quiz" && (
                    <PracticeQuizArena
                      currentWord={session.currentWord}
                      quizOptions={session.quizOptions}
                      qSelectedOpt={session.qSelectedOpt}
                      qIsAnswered={session.qIsAnswered}
                      questionTimeLeft={session.questionTimeLeft}
                      isCurrentBookmarked={session.isCurrentBookmarked}
                      onToggleBookmark={session.handleToggleBookmark}
                      onPlayAudio={session.playWordAudio}
                      onSelectOption={session.handleSelectQuizOption}
                    />
                  )}

                  {activeBarSubMode === "flashcard" && (
                    <PracticeFlashcardArena
                      currentWord={session.currentWord}
                      fIsFlipped={session.fIsFlipped}
                      questionTimeLeft={session.questionTimeLeft}
                      isCurrentBookmarked={session.isCurrentBookmarked}
                      onToggleBookmark={session.handleToggleBookmark}
                      onPlayAudio={session.playWordAudio}
                      onFlipCard={handleFlipCard}
                      onRateFlashcard={session.handleFlashcardRating}
                      onSkip={session.handleNextQuestion}
                    />
                  )}

                  {activeBarSubMode === "writing" && (
                    <PracticeWritingArena
                      currentWord={session.currentWord}
                      writingInputRef={session.writingInputRef}
                      wInput={session.wInput}
                      setWInput={session.setWInput}
                      wIsAnswered={session.wIsAnswered}
                      wIsCorrect={session.wIsCorrect}
                      wShowHint={session.wShowHint}
                      setWShowHint={session.setWShowHint}
                      questionTimeLeft={session.questionTimeLeft}
                      isCurrentBookmarked={session.isCurrentBookmarked}
                      onToggleBookmark={session.handleToggleBookmark}
                      onCheckWriting={session.handleCheckWriting}
                    />
                  )}

                  {activeBarSubMode === "speaking" && (
                    <PracticeSpeakingArena
                      currentWord={session.currentWord}
                      isListening={session.speech.isListening}
                      transcript={session.speech.transcript}
                      accuracy={session.speech.accuracy}
                      isCorrect={session.speech.isCorrect}
                      isAnswered={session.speech.isAnswered}
                      speechError={session.speech.speechError}
                      questionTimeLeft={session.questionTimeLeft}
                      isCurrentBookmarked={session.isCurrentBookmarked}
                      onToggleBookmark={session.handleToggleBookmark}
                      onPlayAudio={session.playWordAudio}
                      onStartSpeaking={session.handleStartSpeaking}
                      onStopSpeaking={session.speech.stopSpeaking}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Subtle Unboxed Keyboard Shortcut Strip on Desktop */}
            {activeBarSubMode !== "flashcard" && activeBarSubMode !== "ai_coach" && (
              <div className="hidden sm:flex items-center justify-center gap-3 text-[0.6875rem] font-medium text-muted-theme pt-0.5 select-none">
                {activeBarSubMode === "quiz" && (
                  <span>
                    <strong className="font-semibold text-sub">1–4</strong> chọn đáp án
                  </span>
                )}
                {activeBarSubMode === "speaking" && (
                  <span>
                    <strong className="font-semibold text-sub">Space</strong> nói ngay
                  </span>
                )}
                {(activeBarSubMode !== "writing" || isAnswered) && (
                  <>
                    {activeBarSubMode !== "writing" && (
                      <span aria-hidden="true">·</span>
                    )}
                    <span>
                      <strong className="font-semibold text-sub">A</strong> /{" "}
                      <strong className="font-semibold text-sub">S</strong> nghe âm thanh
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span>
                  <strong className="font-semibold text-sub">Enter</strong>{" "}
                  {isAnswered ? "câu tiếp" : "kiểm tra"}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="font-semibold text-sub">B</strong> lưu từ
                </span>
              </div>
            )}
          </div>
        ) : (
          <PracticeResultSkeleton hideHeader />
        )}
      </div>

      {/* 3. STICKY BOTTOM ACTION & FEEDBACK BAR */}
      {!session.isCompleted &&
        session.currentWord &&
        activeBarSubMode !== "ai_coach" && (
        <PracticeBottomBar
          canSubmit={canSubmit}
          isAnswered={isAnswered}
          isCorrect={isCorrect}
          correctAnswerText={correctAnswerText}
          targetWord={session.currentWord.word}
          example={session.currentWord.example}
          exampleVi={session.currentWord.exampleVi}
          subMode={activeBarSubMode}
          earnedXp={session.lastEarnedXp}
          fIsFlipped={session.fIsFlipped}
          onFlipCard={handleFlipCard}
          onRateFlashcard={session.handleFlashcardRating}
          onSubmit={handleSubmit}
          onNext={session.handleNextQuestion}
          onSkip={session.handleNextQuestion}
          onPlayAudio={() => session.playWordAudio(session.currentWord.word)}
          onPlayExampleAudio={() =>
            session.playWordAudio(
              session.currentWord.example || session.currentWord.word
            )
          }
        />
      )}
    </div>
  );
}
