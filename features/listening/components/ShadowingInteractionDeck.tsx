"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  Info,
  Check,
  Languages,
  Speech,
  Copy,
} from "lucide-react";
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

  const handlePracticeWord = React.useCallback(
    (word: string) => {
      onSpeakWord?.(word);
      onWordClick(word);
    },
    [onSpeakWord, onWordClick]
  );

  const [activeHelperTab, setActiveHelperTab] = React.useState<"translation" | "ipa">(() => {
    if (typeof window === "undefined") return "translation";
    try {
      const saved = localStorage.getItem("xp_shadowing_helper_tab");
      if (saved === "ipa" || saved === "translation") return saved;
    } catch {}
    return "translation";
  });
  const [copiedHelperText, setCopiedHelperText] = React.useState(false);

  const handleSelectHelperTab = React.useCallback((tab: "translation" | "ipa") => {
    setActiveHelperTab(tab);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("xp_shadowing_helper_tab", tab);
      } catch {}
    }
  }, []);

  const handleCopyHelperText = React.useCallback((text: string) => {
    if (!text) return;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedHelperText(true);
      setTimeout(() => setCopiedHelperText(false), 1500);
    }
  }, []);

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

      {/* Words Container Card */}
      <div className="px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-canvas-subtle border border-theme overflow-hidden">
        <div
          ref={wordTrackContainerRef}
          lang="en"
          onScroll={handleShadowingTrackScroll}
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            ...shadowingEdgeMaskStyle,
          }}
          className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto overflow-y-hidden hide-scrollbar [&::-webkit-scrollbar]:hidden py-1.5 px-1.5 w-full min-w-0 touch-pan-x"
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
                  className={`${tokenSizeClass} rounded-lg font-sans transition-colors cursor-pointer select-none font-bold tracking-tight shrink-0 flex items-center justify-center ${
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
        hideTranslation={hideTranslation}
        onToggleHideTranslation={() => setHideTranslation((prev) => !prev)}
        canReset={Boolean(userAudioUrl || activeSentenceScore !== undefined)}
        onStartRecording={onStartRecording}
        onStopRecording={onStopRecording}
        onToggleSampleAudio={onPlaySampleAudio}
        onResetSentence={() => {
          resetShadowingScrollToStart("auto");
          onResetCurrentSentence();
        }}
      />

      {/* Dual-Tab Unboxed Helper Accordion (Bản dịch / Phiên âm IPA) */}
      <AnimatePresence>
        {!hideTranslation && (effectiveTranslation || effectiveIpa) && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            className="pt-2.5 mt-1 border-t border-theme space-y-2.5 overflow-hidden"
          >
            {effectiveTranslation && effectiveIpa && (
              <div className="flex items-center justify-between gap-2 border-b border-theme">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleSelectHelperTab("translation")}
                    className={`pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px ${
                      activeHelperTab === "translation"
                        ? "border-brand text-brand-text font-bold"
                        : "border-transparent text-sub hover:text-main font-semibold"
                    }`}
                  >
                    <Languages className="w-3.5 h-3.5 shrink-0" />
                    <span>Bản dịch</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectHelperTab("ipa")}
                    className={`pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px ${
                      activeHelperTab === "ipa"
                        ? "border-brand text-brand-text font-bold"
                        : "border-transparent text-sub hover:text-main font-semibold"
                    }`}
                  >
                    <Speech className="w-3.5 h-3.5 shrink-0" />
                    <span>Phiên âm IPA</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const textToCopy =
                      activeHelperTab === "ipa"
                        ? effectiveIpa.startsWith("/")
                          ? effectiveIpa
                          : `/${effectiveIpa}/`
                        : effectiveTranslation
                            .replace(
                              /^(?:Việt|viet|vi|vn|Vietnamese|tiếng việt)?\s*:\s*/i,
                              ""
                            )
                            .trim();
                    handleCopyHelperText(textToCopy);
                  }}
                  className="pb-2 text-muted-theme hover:text-brand-text transition-colors text-xs flex items-center gap-1 cursor-pointer"
                  title="Sao chép nội dung"
                >
                  {copiedHelperText ? (
                    <span className="text-emerald-600 dark:text-emerald-400 text-[0.6875rem] font-bold flex items-center gap-1">
                      <Check className="w-3 h-3 stroke-[2.5]" /> Đã chép
                    </span>
                  ) : (
                    <span className="text-[0.6875rem] font-semibold flex items-center gap-1">
                      <Copy className="w-3 h-3" /> Sao chép
                    </span>
                  )}
                </button>
              </div>
            )}

            {((activeHelperTab === "translation" && effectiveTranslation) ||
              (!effectiveIpa && effectiveTranslation)) && (
              <div className="pl-3.5 pr-3 py-1.5 border-l-2 border-brand/70 bg-brand-tint rounded-r-xl text-xs sm:text-[0.8125rem] text-main font-medium leading-relaxed break-words">
                {effectiveTranslation
                  .replace(
                    /^(?:Việt|viet|vi|vn|Vietnamese|tiếng việt)?\s*:\s*/i,
                    ""
                  )
                  .trim()}
              </div>
            )}

            {((activeHelperTab === "ipa" && effectiveIpa) ||
              (!effectiveTranslation && effectiveIpa)) && (
              <div className="flex items-start gap-2.5 text-xs sm:text-sm py-0">
                <div className="flex items-center gap-1 font-bold text-brand-text shrink-0 mt-0.5">
                  <Speech className="w-3.5 h-3.5 shrink-0 text-brand-text" />
                  <span>IPA:</span>
                </div>
                <p className="font-mono font-bold tracking-wide text-main leading-snug text-xs sm:text-[0.84375rem] selection:bg-brand-tint select-all">
                  {effectiveIpa.startsWith("/")
                    ? effectiveIpa
                    : `/${effectiveIpa}/`}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pronunciation Evaluation & AI Coaching Strip */}
      <ShadowingEvaluationStrip
        isAnalyzing={isAnalyzing}
        isRecording={isRecording}
        score={activeSentenceScore}
        aiAnalysisResult={aiAnalysisResult}
        autoNextSentence={autoNextSentence}
        onRetryRecord={onStartRecording}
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
