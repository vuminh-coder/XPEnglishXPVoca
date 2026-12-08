"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Mic,
  Info,
} from "lucide-react";
import { StudioHelperPanels } from "./StudioHelperPanels";
import { ShadowingActionDeck } from "@/features/shadowing/components/ShadowingActionDeck";
import { ShadowingEvaluationStrip } from "@/features/shadowing/components/ShadowingEvaluationStrip";
import { ShadowingSentenceLoadingSkeleton } from "@/features/shadowing/components/LoadingSkeletons";
import { useSmartHorizontalWordTrack } from "@/shared/hooks/useSmartHorizontalWordTrack";

export interface ShadowingInteractionDeckProps {
  currentLessonId?: string;
  currentSentence: {
    text: string;
    translation?: string;
    vietnamese?: string;
    translationVi?: string;
    ipa?: string;
    ipaUs?: string;
    ipaUk?: string;
  };
  currentSentenceIndex: number;
  isMergedWithNext?: boolean;
  fontSizeLevel: number;
  isInPlaceSwitchingLesson?: boolean;
  isRecording: boolean;
  recordingTime: number;
  playingSentenceText: string | null;
  userAudioUrl: string | null;
  isPlayingUserAudio: boolean;
  setIsPlayingUserAudio: (val: boolean) => void;
  userAudioPlayerRef: React.RefObject<HTMLAudioElement | null>;
  isAnalyzing: boolean;
  sentenceScores?: { [idx: number]: number };
  aiAnalysisResult: any;
  liveWordStatuses?: {
    [wordIdx: number]: "perfect" | "good" | "needs_work" | "active";
  };
  activeSpeechWordIndex?: number | null;
  activePlaybackWordIndex: number | null;
  wordTrackContainerRef: React.RefObject<HTMLDivElement | null>;
  wordTokenRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  hideTranslation: boolean;
  setHideTranslation: React.Dispatch<React.SetStateAction<boolean>>;
  showIpa?: boolean;
  setShowIpa?: React.Dispatch<React.SetStateAction<boolean>>;
  autoNextSentence: boolean;
  onWordClick: (word: string) => void;
  onSpeakWord?: (word: string) => void;
  onPlaySampleAudio: () => void;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onResetCurrentSentence: () => void;
}

function ShadowingInteractionDeckComponent({
  currentLessonId,
  currentSentence,
  currentSentenceIndex,
  isMergedWithNext = false,
  fontSizeLevel,
  isInPlaceSwitchingLesson = false,
  isRecording,
  recordingTime,
  playingSentenceText,
  userAudioUrl,
  isPlayingUserAudio,
  setIsPlayingUserAudio,
  userAudioPlayerRef,
  isAnalyzing,
  sentenceScores,
  aiAnalysisResult,
  liveWordStatuses,
  activeSpeechWordIndex,
  activePlaybackWordIndex,
  wordTrackContainerRef,
  wordTokenRefs,
  hideTranslation,
  setHideTranslation,
  showIpa,
  setShowIpa,
  autoNextSentence,
  onWordClick,
  onSpeakWord,
  onPlaySampleAudio,
  onStartRecording,
  onStopRecording,
  onResetCurrentSentence,
}: ShadowingInteractionDeckProps) {
  const shadowingActiveWordIndex = isRecording
    ? activeSpeechWordIndex !== null && activeSpeechWordIndex !== undefined
      ? activeSpeechWordIndex
      : -1
    : activePlaybackWordIndex !== null && activePlaybackWordIndex !== undefined
      ? activePlaybackWordIndex
      : -1;

  const {
    resetScrollToStart: resetShadowingScrollToStart,
    handleTrackScroll: handleShadowingTrackScroll,
    edgeMaskStyle: shadowingEdgeMaskStyle,
  } = useSmartHorizontalWordTrack({
    containerRef: wordTrackContainerRef,
    itemRefs: wordTokenRefs,
    activeIndex: shadowingActiveWordIndex,
    resetKey: `${currentLessonId ?? ""}_${currentSentenceIndex}`,
    layoutDeps: [fontSizeLevel, isMergedWithNext, currentSentence?.text ?? ""],
  });

  const activeSentenceScore =
    sentenceScores?.[currentSentenceIndex] !== undefined
      ? sentenceScores[currentSentenceIndex]
      : typeof aiAnalysisResult?.overallScore === "number"
        ? aiAnalysisResult.overallScore
        : undefined;
  const hasEvaluationStrip =
    activeSentenceScore !== undefined && !isAnalyzing && !isRecording;
  const handleReset = React.useCallback(() => {
    resetShadowingScrollToStart("auto");
    onResetCurrentSentence();
  }, [resetShadowingScrollToStart, onResetCurrentSentence]);

  const handlePracticeWord = React.useCallback(
    (word: string) => {
      onSpeakWord?.(word);
      onWordClick(word);
    },
    [onSpeakWord, onWordClick]
  );

  const [internalShowIpa, setInternalShowIpa] = React.useState(false);
  const effectiveShowIpa = showIpa !== undefined ? showIpa : internalShowIpa;
  const handleToggleShowIpa = React.useCallback(() => {
    if (setShowIpa) {
      setShowIpa((prev) => !prev);
    } else {
      setInternalShowIpa((prev) => !prev);
    }
  }, [setShowIpa]);

  const tokenSizeClass = React.useMemo(() => {
    if (fontSizeLevel === 1) {
      return "text-base sm:text-[1.0625rem] min-h-[2.375rem] sm:min-h-[2.5rem] px-3 sm:px-3.5 py-1 sm:py-1.5";
    }
    if (fontSizeLevel === 2) {
      return "text-[1.0625rem] sm:text-lg min-h-[2.625rem] sm:min-h-[2.75rem] px-3.5 sm:px-4 py-1.5 sm:py-2";
    }
    if (fontSizeLevel === 3) {
      return "text-lg sm:text-xl min-h-[2.875rem] sm:min-h-[3rem] px-4 sm:px-5 py-2 sm:py-2.5";
    }
    return "text-sm sm:text-base min-h-[2.125rem] sm:min-h-[2.25rem] px-2.5 sm:px-3 py-1 sm:py-1.5";
  }, [fontSizeLevel]);

  const effectiveTranslation =
    currentSentence.translation ||
    currentSentence.translationVi ||
    currentSentence.vietnamese ||
    "";
  const effectiveIpa =
    currentSentence.ipa ||
    currentSentence.ipaUs ||
    currentSentence.ipaUk ||
    "";

  if (isInPlaceSwitchingLesson) {
    return <ShadowingSentenceLoadingSkeleton />;
  }

  return (
    <div className="w-full space-y-1.5 sm:space-y-2 font-sans select-none">
      {/* Header Row: Trạng thái nhận diện */}
      <div className="flex items-center justify-between text-xs text-sub px-0.5">
        <div className="flex items-center gap-1.5 font-medium">
          {isRecording ? (
            <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold animate-pulse">
              <Mic className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              Đang nhận diện giọng nói trực tiếp trên câu...
            </span>
          ) : (
            <>
              <Info className="w-3.5 h-3.5 text-muted-theme" />
              <span>Bấm vào từ để tra từ điển &amp; nghe phát âm chuẩn</span>
            </>
          )}
        </div>
      </div>

      {/* Words Strip (Unboxed baseline stage with single crisp bottom border) */}
      <div className="border-b border-theme bg-transparent overflow-hidden">
        <div
          ref={wordTrackContainerRef}
          lang="en"
          onScroll={handleShadowingTrackScroll}
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            ...shadowingEdgeMaskStyle,
          }}
          className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto overflow-y-hidden hide-scrollbar [&::-webkit-scrollbar]:hidden py-2 px-0.5 w-full min-w-0 touch-pan-x"
        >
          {currentSentence.text
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((word: string, wIdx: number) => {
            const clean = word
              .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "")
              .toLowerCase();
            const isStandalonePunctuation = /^[^a-zA-Z0-9\p{L}]+$/u.test(word);

            if (isStandalonePunctuation) {
              return (
                <span
                  key={wIdx}
                  aria-hidden="true"
                  className="px-1 text-muted-theme font-bold select-none shrink-0"
                >
                  {word}
                </span>
              );
            }

            const aiWordEval =
              aiAnalysisResult?.wordAccuracy?.[wIdx] ||
              aiAnalysisResult?.wordAccuracy?.find(
                (item: any) =>
                  item.word
                    .replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "")
                    .toLowerCase() === clean
              );

            const liveStatus = liveWordStatuses?.[wIdx];
            const isCurrentSpeechActive =
              isRecording && activeSpeechWordIndex === wIdx;
            const isCurrentlyBeingRead = activePlaybackWordIndex === wIdx;

            let wordState:
              | "perfect"
              | "good"
              | "needs_work"
              | "active"
              | "playback"
              | "unspoken" = "unspoken";

            if (isCurrentlyBeingRead) {
              wordState = "playback";
            } else if (isRecording) {
              if (isCurrentSpeechActive) {
                wordState = "active";
              } else if (liveStatus === "perfect") {
                wordState = "perfect";
              } else if (liveStatus === "good") {
                wordState = "good";
              } else if (liveStatus === "needs_work") {
                wordState = "needs_work";
              } else {
                wordState = "unspoken";
              }
            } else if (
              aiWordEval &&
              (activeSentenceScore ?? aiAnalysisResult?.overallScore ?? 0) > 0
            ) {
              if (aiWordEval.status === "perfect") wordState = "perfect";
              else if (aiWordEval.status === "good") wordState = "good";
              else if (aiWordEval.status === "needs_work") wordState = "needs_work";
            }

            return (
              <div
                key={wIdx}
                ref={(el) => {
                  wordTokenRefs.current[wIdx] = el;
                }}
                className="inline-flex items-center shrink-0"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onWordClick(word)}
                  className={`${tokenSizeClass} rounded-xl font-sans transition-colors cursor-pointer select-none font-bold tracking-tight shrink-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                    wordState === "perfect"
                      ? "bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500"
                      : wordState === "good"
                        ? "bg-amber-500/10 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-400"
                        : wordState === "needs_work"
                          ? "bg-rose-500/10 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-400"
                          : wordState === "active"
                            ? "bg-brand-tint text-brand-text font-extrabold border-2 border-brand scale-105 animate-pulse"
                            : wordState === "playback"
                              ? "bg-brand-tint text-brand-text font-extrabold border-2 border-brand scale-105"
                              : "bg-surface border border-theme text-main hover:border-brand hover:text-brand-text"
                  }`}
                >
                  {word}
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Voice Studio Action Deck */}
      <ShadowingActionDeck
        isRecording={isRecording}
        recordingTime={recordingTime}
        isPlayingSample={playingSentenceText === currentSentence.text}
        userAudioUrl={userAudioUrl}
        isPlayingUserAudio={isPlayingUserAudio}
        setIsPlayingUserAudio={setIsPlayingUserAudio}
        userAudioPlayerRef={userAudioPlayerRef}
        hasHelperContent={Boolean(effectiveTranslation || effectiveIpa)}
        hasTranslation={Boolean(effectiveTranslation)}
        hasIpa={Boolean(effectiveIpa)}
        hideTranslation={hideTranslation}
        onToggleHideTranslation={() => setHideTranslation((prev) => !prev)}
        showIpa={effectiveShowIpa}
        onToggleShowIpa={handleToggleShowIpa}
        canReset={Boolean(userAudioUrl || activeSentenceScore !== undefined)}
        hideReset={hasEvaluationStrip}
        onStartRecording={onStartRecording}
        onStopRecording={onStopRecording}
        onToggleSampleAudio={onPlaySampleAudio}
        onResetSentence={handleReset}
      />

      {/* Independent IPA & Vietnamese Translation Helper Panels */}
      <StudioHelperPanels
        translation={effectiveTranslation}
        ipa={effectiveIpa}
        showTranslation={!hideTranslation}
        showIpa={effectiveShowIpa}
      />

      {/* Pronunciation Evaluation & AI Coaching Strip */}
      <ShadowingEvaluationStrip
        isAnalyzing={isAnalyzing}
        isRecording={isRecording}
        score={activeSentenceScore}
        aiAnalysisResult={aiAnalysisResult}
        autoNextSentence={autoNextSentence}
        onRetryRecord={onStartRecording}
        onResetSentence={handleReset}
        onPracticeWord={handlePracticeWord}
      />

      {userAudioUrl && (
        <audio
          ref={userAudioPlayerRef}
          src={userAudioUrl}
          onPlay={() => setIsPlayingUserAudio(true)}
          onPause={() => setIsPlayingUserAudio(false)}
          onEnded={() => setIsPlayingUserAudio(false)}
          className="hidden"
        />
      )}
    </div>
  );
}

export const ShadowingInteractionDeck = React.memo(ShadowingInteractionDeckComponent);
