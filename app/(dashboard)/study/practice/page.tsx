"use client";

import React, { Suspense, useState, useEffect, useMemo, useCallback } from "react";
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
import {
  usePracticeSession,
  usePracticeKeyboard,
  PracticeSubModeBar,
  PracticeQuizArena,
  PracticeFlashcardArena,
  PracticeWritingArena,
  PracticeSpeakingArena,
  PracticeScoreCard,
  PracticeCompanionSpeech,
  PracticeBottomBar,
} from "@/features/practice";
import { buildPartitionUrl } from "@/features/vocabulary/utils/vocabularyPartition";
import { buildRoadmapReturnUrl } from "@/features/roadmap/utils/roadmapNavigation";
import { gameAudio } from "@/features/games/utils/gameAudio";
import { useUiStore } from "@/stores/uiStore";
import PracticeLoading from "./loading";

const DEDICATED_PRACTICE_ROUTES: Record<string, string> = {
  match_pairs: "/study/word-link",
  sentence_builder: "/study/sentence-builder",
};

function PracticeContent() {
  const session = usePracticeSession();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    setIsMuted(gameAudio.isMuted());
  }, []);

  // Auto-collapse global navigation sidebar while inside Focus Practice Studio and restore on exit
  useEffect(() => {
    const uiStore = useUiStore.getState();
    const prevCollapsed = uiStore.sidebarCollapsed;
    uiStore.setSidebarCollapsed(true);
    uiStore.setHideBottomNav(true);
    return () => {
      useUiStore.getState().setSidebarCollapsed(prevCollapsed);
      useUiStore.getState().setHideBottomNav(false);
    };
  }, []);

  const toggleAudio = () => {
    setIsMuted(gameAudio.toggleMute());
  };

  // Nối từ & Ghép câu là trang riêng: điều hướng giữ nguyên ngữ cảnh Unit/Theme/Part
  const goDedicatedPage = useCallback(
    (mode: string) => {
      const base = DEDICATED_PRACTICE_ROUTES[mode];
      if (!base) return false;
      const theme = searchParams.get("themeId") || searchParams.get("theme") || session.themeParam;
      const unit = searchParams.get("unit") || session.unitParam;
      const part = searchParams.get("part") || (session.currentPart ? String(session.currentPart) : null);
      const totalParts =
        searchParams.get("totalParts") || (session.totalParts ? String(session.totalParts) : null);
      const qs = new URLSearchParams();
      if (theme) qs.set("theme", theme);
      if (unit) qs.set("unit", unit);
      if (part) qs.set("part", part);
      if (totalParts) qs.set("totalParts", totalParts);
      const query = qs.toString();
      router.push(query ? `${base}?${query}` : base);
      return true;
    },
    [router, searchParams, session.themeParam, session.unitParam, session.currentPart, session.totalParts]
  );

  const handleSubModeChange = (mode: typeof session.subMode) => {
    if (goDedicatedPage(mode)) return;
    session.setSubMode(mode);
  };

  useEffect(() => {
    const modeParam = searchParams.get("mode");
    if (modeParam && DEDICATED_PRACTICE_ROUTES[modeParam]) {
      goDedicatedPage(modeParam);
    }
  }, [searchParams, goDedicatedPage]);

  const handleSelectPart = useCallback(
    (targetPart: number) => {
      const nextUrl = buildPartitionUrl(
        "/study/practice",
        {
          theme: session.themeParam || undefined,
          unit: session.unitParam || undefined,
          totalParts: session.totalParts || undefined,
          subMode: session.subMode,
        },
        targetPart
      );
      router.push(nextUrl);
    },
    [router, session.themeParam, session.unitParam, session.totalParts, session.subMode]
  );

  const handleFlipCard = useCallback(() => {
    session.setFIsFlipped((prev) => {
      if (!prev && !isMuted && session.currentWord) {
        session.playWordAudio(session.currentWord.word);
      }
      return !prev;
    });
  }, [session, isMuted]);

  // Connect global and mode-specific keyboard shortcuts (Single source of truth)
  usePracticeKeyboard({
    subMode: session.subMode,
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

  const progressPct = useMemo(() => {
    if (!session.vocabs.length) return 0;
    return ((session.currentIndex + 1) / session.vocabs.length) * 100;
  }, [session.currentIndex, session.vocabs.length]);

  // Bottom action states
  const { isAnswered, isCorrect, canSubmit, correctAnswerText } = useMemo(() => {
    if (!session.currentWord) {
      return { isAnswered: false, isCorrect: false, canSubmit: false, correctAnswerText: "" };
    }

    if (session.subMode === "quiz") {
      return {
        isAnswered: session.qIsAnswered,
        isCorrect: session.qIsCorrect,
        canSubmit: session.qSelectedOpt !== null,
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
  }, [
    session.subMode,
    session.currentWord,
    session.qIsAnswered,
    session.qIsCorrect,
    session.qSelectedOpt,
    session.wIsAnswered,
    session.wIsCorrect,
    session.wInput,
    session.speech.isAnswered,
    session.speech.isCorrect,
  ]);

  const handleSubmit = () => {
    if (session.subMode === "quiz") {
      session.handleCheckQuiz();
    } else if (session.subMode === "writing") {
      session.handleCheckWriting();
    }
  };

  return (
    <div className="w-full min-h-dvh h-dvh flex flex-col bg-[#fffefb] dark:bg-slate-950 font-sans select-none overflow-hidden">
      {/* 1. TOP STUDIO HEADER & SUB-MODE PILLS */}
      <div className="w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 pt-2.5 sm:pt-4 pb-1 shrink-0 space-y-2.5">
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          {/* Exit Button [X] */}
          <button
            type="button"
            onClick={() => router.push(buildRoadmapReturnUrl(searchParams.get("unit") || session.unitParam))}
            title="Thoát về Lộ trình"
            aria-label="Thoát về Lộ trình"
            className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer transition-colors active:scale-90"
          >
            <X className="w-6 h-6 stroke-[2.6]" />
          </button>

          {/* Emerald Progress Bar */}
          <div className="relative flex-1 h-3.5 sm:h-4 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(progressPct, 6)}%` }}
              transition={{ type: "spring", stiffness: 80, damping: 15 }}
            >
              <div className="absolute inset-x-2 top-[3px] h-[3px] rounded-full bg-white/40" />
            </motion.div>
          </div>

          {/* Right Context Chips & Counters */}
          <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
            {session.currentWord?.topic && !session.isCompleted && (
              <div
                data-testid="practice-topic-badge"
                title={`${session.currentWord.level ? `${session.currentWord.level} · ` : ""}${session.currentWord.topic}`}
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 max-w-[200px] shrink-0"
              >
                {session.currentWord.level && (
                  <span className="font-mono font-bold text-[#0059bb] dark:text-sky-400 shrink-0">
                    {session.currentWord.level}
                  </span>
                )}
                <span className="truncate">{session.currentWord.topic}</span>
              </div>
            )}

            {session.totalEarnedXp > 0 && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="hidden xs:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 font-black text-xs shadow-2xs"
              >
                <Sparkles className="w-3.5 h-3.5 fill-current" />
                <span>+{session.totalEarnedXp} XP</span>
              </motion.div>
            )}

            {/* Audio Toggle */}
            <button
              type="button"
              onClick={toggleAudio}
              title={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
              aria-label={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer transition-colors active:scale-90"
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5 text-slate-400" />
              ) : (
                <Volume2 className="w-5 h-5 text-slate-600 dark:text-slate-300" />
              )}
            </button>

            {/* Part Badge if totalParts > 1 */}
            {session.totalParts > 1 && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 text-[#0059bb] dark:text-sky-400 font-extrabold text-xs shadow-2xs shrink-0">
                <span>Phần {session.currentPart}/{session.totalParts}</span>
              </div>
            )}

            {/* Checkpoint Badge if isCheckpoint */}
            {session.isCheckpoint && (
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 font-extrabold text-xs shadow-2xs shrink-0">
                <Trophy className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>Cột Mốc {session.unitParam ? `Unit ${session.unitParam}` : "Đánh Giá"}</span>
              </div>
            )}

            {/* Question Counter Badge */}
            <div className="flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-extrabold font-display text-xs sm:text-sm tabular-nums shadow-2xs">
              <span className="text-[#0059bb] dark:text-sky-400">
                {Math.min(session.vocabs.length, session.currentIndex + 1)}
              </span>
              <span className="text-slate-400 dark:text-slate-500 font-medium">/</span>
              <span>{session.vocabs.length}</span>
            </div>

            {/* Reset / Restart Session */}
            <button
              type="button"
              onClick={session.handleRestartSession}
              title="Luyện lại từ đầu"
              aria-label="Luyện lại từ đầu"
              className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer transition-colors active:scale-90"
            >
              <RotateCcw className="w-5 h-5 text-slate-500 dark:text-slate-300 stroke-[2.2]" />
            </button>
          </div>
        </div>

        {/* SUB-MODE SELECTOR TABS (Hidden during Checkpoint) */}
        {!session.isCompleted && !session.isCheckpoint && (
          <PracticeSubModeBar
            subMode={session.subMode}
            onSubModeChange={handleSubModeChange}
            currentIndex={session.currentIndex}
            totalWords={session.vocabs.length}
          />
        )}
      </div>

      {/* 2. BALANCED CENTER ARENA VIEWPORT */}
      <div className="flex-1 w-full max-w-3xl lg:max-w-4xl mx-auto px-4 sm:px-6 flex flex-col justify-center min-h-0 py-2 sm:py-4 overflow-y-auto">
        {!session.isCompleted && session.currentWord ? (
          <div className="w-full flex flex-col justify-center gap-3 sm:gap-5 my-auto">
            {/* 3D Companion Prompt (Omitted in Flashcard mode where the hero 3D card itself leads) */}
            {session.subMode !== "flashcard" && (
              <PracticeCompanionSpeech
                currentWord={session.currentWord}
                subMode={session.subMode}
                characterIdx={session.currentIndex % 7}
                isAnswered={isAnswered}
                isCorrect={isCorrect}
                fIsFlipped={session.fIsFlipped}
                onPlayAudio={session.playWordAudio}
              />
            )}

            {/* Sub-Mode Interactive Stage */}
            <div className="w-full relative">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${session.subMode}-${session.currentIndex}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="w-full flex flex-col justify-center min-h-0"
                >
                  {session.subMode === "quiz" && (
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

                  {session.subMode === "flashcard" && (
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

                  {session.subMode === "writing" && (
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

                  {session.subMode === "speaking" && (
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
          </div>
        ) : (
          /* Studio Scorecard Summary */
          <PracticeScoreCard
            totalWords={session.vocabs.length}
            totalEarnedXp={session.totalEarnedXp}
            elapsedTime={session.elapsedTime}
            formatElapsedTime={session.formatElapsedTime}
            correctCount={session.sessionCorrectCount}
            onRestartSession={session.handleRestartSession}
            currentPart={session.currentPart}
            totalParts={session.totalParts}
            hasNextPart={session.hasNextPart}
            nextPartNumber={session.nextPartNumber}
            onNextPart={
              session.hasNextPart && session.nextPartNumber
                ? () => handleSelectPart(session.nextPartNumber!)
                : undefined
            }
            isCheckpoint={session.isCheckpoint}
            isCheckpointPassed={session.isCheckpointPassed}
            roadmapReturnUrl={buildRoadmapReturnUrl(
              session.isCheckpoint && session.isCheckpointPassed
                ? Number(session.unitParam || 0) + 1
                : searchParams.get("unit") || session.unitParam
            )}
            unitNumber={session.unitParam ? Number(session.unitParam) : undefined}
          />
        )}
      </div>

      {/* 3. FULL-BLEED STICKY BOTTOM ACTION & FEEDBACK BAR (Includes Flashcard controls) */}
      {!session.isCompleted &&
        session.currentWord &&
        session.subMode !== "match_pairs" &&
        session.subMode !== "sentence_builder" && (
          <PracticeBottomBar
            canSubmit={canSubmit}
            isAnswered={isAnswered}
            isCorrect={isCorrect}
            correctAnswerText={correctAnswerText}
            targetWord={session.currentWord.word}
            example={session.currentWord.example}
            exampleVi={session.currentWord.exampleVi}
            subMode={session.subMode}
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

export default function PracticePage() {
  return (
    <Suspense fallback={<PracticeLoading />}>
      <PracticeContent />
    </Suspense>
  );
}
