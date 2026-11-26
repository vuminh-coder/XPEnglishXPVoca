"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  Info,
  Check,
  Sparkles,
  Languages,
  Speech,
  Copy,
} from "lucide-react";
import { StudioTopHeader } from "@/features/listening/components/StudioTopHeader";
import { InteractiveTranscriptSidebar } from "@/features/listening/components/InteractiveTranscriptSidebar";
import { StudioTimerBadge } from "@/features/listening/components/StudioTimerBadge";
import { StudioMobileTabBar } from "@/features/listening/components/StudioMobileTabBar";
import { StudioMediaPlayerContainer } from "@/features/listening/components/StudioMediaPlayerContainer";
import { StudioSentenceMetaBar } from "@/features/listening/components/StudioSentenceMetaBar";
import { StudioSentenceToolbar } from "@/features/listening/components/StudioSentenceToolbar";
import { StudioWordDictionarySection } from "@/features/listening/components/StudioWordDictionarySection";
import {
  MediaDisplayModeToggle,
  type MediaDisplayMode,
} from "@/features/listening/components/MediaDisplayModeToggle";
import type { DeepWordDefinition } from "@/features/vocabulary/data/deepDictionary";
import {
  resolveLessonMedia,
  buildEffectiveSentence,
} from "@/features/listening/utils/lessonMedia";
import {
  TranscriptSentencesSkeleton,
  ShadowingSentenceLoadingSkeleton,
  ShimmerBox,
} from "./LoadingSkeletons";
import { ShadowingActionDeck } from "./ShadowingActionDeck";
import { ShadowingEvaluationStrip } from "./ShadowingEvaluationStrip";
import { useSmartHorizontalWordTrack } from "@/shared/hooks/useSmartHorizontalWordTrack";

interface ShadowingStudioWorkspaceProps {
  currentLesson: any;
  rawIdParam: string | null;
  selectedLessonId: string | null;
  isInPlaceSwitchingLesson?: boolean;
  elapsedTime?: number;
  onElapsedTimeTick?: (sec: number) => void;
  currentSentenceIndex: number;
  totalSentencesCount: number;
  sentencePlaybackTime: number;
  setSentencePlaybackTime: React.Dispatch<React.SetStateAction<number>>;
  playingSentenceText: string | null;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  isRecording: boolean;
  recordingTime: number;
  userAudioUrl: string | null;
  isPlayingUserAudio: boolean;
  setIsPlayingUserAudio: (val: boolean) => void;
  userAudioPlayerRef: React.RefObject<HTMLAudioElement | null>;
  isAnalyzing: boolean;
  liveAudioEnergy?: number;
  sentenceScores?: { [idx: number]: number };
  aiAnalysisResult: any;
  liveRecognizedWords: { word: string; status: "perfect" | "good" | "needs_work" | "active" | "unspoken" }[];
  liveWordStatuses?: { [wordIdx: number]: "perfect" | "good" | "needs_work" | "active" };
  activeSpeechWordIndex?: number | null;
  activePlaybackWordIndex: number | null;
  wordTrackContainerRef: React.RefObject<HTMLDivElement | null>;
  wordTokenRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  mobileStudioTab: "practice" | "transcript";
  setMobileStudioTab: (tab: "practice" | "transcript") => void;
  isCurrentSentenceBookmarked: boolean;
  handleToggleBookmark: () => void;
  handleBackToListing: () => void;
  onOpenReportModal: () => void;
  fontSizeLevel: number;
  handleAdjustFontSize: (delta: number) => void;
  autoNextSentence: boolean;
  setAutoNextSentence: (val: boolean) => void;
  hideTranslation: boolean;
  setHideTranslation: React.Dispatch<React.SetStateAction<boolean>>;
  handleWordClick: (word: string) => void;
  handlePlaySampleAudio: () => void;
  handlePrevSentence: () => void;
  handleNextSentence: () => void;
  startRecording: () => void;
  stopRecording: () => void;
  handleResetCurrentSentence: () => void;
  completedSentences: { [idx: number]: boolean };
  onSelectTranscriptSentence: (idx: number) => void;
  onReplayTranscriptSentence: (idx: number) => void;
  onResetProgress: () => void;
  recommendedLessons: any[];
  onSelectLesson: (id: string | number) => void;
  onShuffleRecommendations: () => void;
  setPlayingSentenceText?: React.Dispatch<React.SetStateAction<string | null>>;
  currentVolume?: number;
  setCurrentVolume?: (vol: number) => void;
  currentAccent?: string;
  onAccentChange?: (accent: string) => void;
  mediaDisplayMode?: MediaDisplayMode;
  onMediaDisplayModeChange?: (mode: MediaDisplayMode) => void;
  isMergedWithNext?: boolean;
  onToggleMergeNext?: () => void;
  onToast?: (toast: { type: "info" | "success" | "warning" | "error"; title: string; message?: string }) => void;
  selectedWord?: DeepWordDefinition | null;
  isWordLookupLoading?: boolean;
  onCloseWordLookup?: () => void;
  onSpeakWord?: (word: string) => void;
}

function ShadowingStudioWorkspaceComponent({
  currentLesson,
  rawIdParam,
  selectedLessonId,
  isInPlaceSwitchingLesson = false,
  elapsedTime = 0,
  onElapsedTimeTick,
  currentSentenceIndex,
  totalSentencesCount,
  sentencePlaybackTime,
  setSentencePlaybackTime,
  playingSentenceText,
  playbackSpeed,
  setPlaybackSpeed,
  isRecording,
  recordingTime,
  userAudioUrl,
  isPlayingUserAudio,
  setIsPlayingUserAudio,
  userAudioPlayerRef,
  isAnalyzing,
  liveAudioEnergy = 0,
  sentenceScores,
  aiAnalysisResult,
  liveWordStatuses,
  activeSpeechWordIndex,
  activePlaybackWordIndex,
  wordTrackContainerRef,
  wordTokenRefs,
  mobileStudioTab,
  setMobileStudioTab,
  isCurrentSentenceBookmarked,
  handleToggleBookmark,
  handleBackToListing,
  onOpenReportModal,
  fontSizeLevel,
  handleAdjustFontSize,
  autoNextSentence,
  setAutoNextSentence,
  hideTranslation,
  setHideTranslation,
  handleWordClick,
  handlePlaySampleAudio,
  handlePrevSentence,
  handleNextSentence,
  startRecording,
  stopRecording,
  handleResetCurrentSentence,
  completedSentences,
  onSelectTranscriptSentence,
  onReplayTranscriptSentence,
  onResetProgress,
  recommendedLessons,
  onSelectLesson,
  onShuffleRecommendations,
  setPlayingSentenceText,
  currentVolume = 1,
  setCurrentVolume,
  currentAccent = "en-US",
  onAccentChange,
  mediaDisplayMode = "video",
  onMediaDisplayModeChange,
  isMergedWithNext: controlledMerged,
  onToggleMergeNext,
  onToast,
  selectedWord = null,
  isWordLookupLoading = false,
  onCloseWordLookup,
  onSpeakWord,
}: ShadowingStudioWorkspaceProps) {
  const mediaInfo = resolveLessonMedia(currentLesson);
  const isVideoLesson = mediaInfo.isVideoLesson;

  const mergeScopeKey = `${currentLesson?.id ?? ""}_${currentSentenceIndex}`;
  const [internalMergedScope, setInternalMergedScope] = React.useState<string | null>(null);
  const isMergedWithNext =
    controlledMerged !== undefined ? controlledMerged : internalMergedScope === mergeScopeKey;
  const toggleMerge =
    onToggleMergeNext ||
    (() =>
      setInternalMergedScope((prev) => (prev === mergeScopeKey ? null : mergeScopeKey)));

  const rawSentence =
    currentLesson?.transcript?.[currentSentenceIndex] ||
    currentLesson?.transcript?.[0] ||
    null;

  const nextSentence =
    currentLesson?.transcript?.[currentSentenceIndex + 1] || null;

  const currentSentence = React.useMemo(() => {
    return buildEffectiveSentence(rawSentence, nextSentence, isMergedWithNext);
  }, [rawSentence, nextSentence, isMergedWithNext]);

  const shadowingActiveWordIndex = isRecording
    ? (activeSpeechWordIndex !== null && activeSpeechWordIndex !== undefined ? activeSpeechWordIndex : -1)
    : (activePlaybackWordIndex !== null && activePlaybackWordIndex !== undefined ? activePlaybackWordIndex : -1);

  const {
    resetScrollToStart: resetShadowingScrollToStart,
    handleTrackScroll: handleShadowingTrackScroll,
    edgeMaskStyle: shadowingEdgeMaskStyle,
  } = useSmartHorizontalWordTrack({
    containerRef: wordTrackContainerRef,
    itemRefs: wordTokenRefs,
    activeIndex: shadowingActiveWordIndex,
    resetKey: `${currentLesson?.id ?? ""}_${currentSentenceIndex}`,
    layoutDeps: [fontSizeLevel, isMergedWithNext, currentSentence?.text ?? ""],
  });

  const leftColRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (leftColRef.current) {
      leftColRef.current.scrollTop = 0;
    }
  }, [currentLesson?.id, currentSentenceIndex]);

  const sentenceDuration =
    currentSentence?.startTime !== undefined &&
    currentSentence?.endTime !== undefined &&
    currentSentence.endTime > currentSentence.startTime
      ? Number((currentSentence.endTime - currentSentence.startTime).toFixed(1))
      : Math.max(
          3,
          Math.ceil((currentSentence?.text || "").trim().split(/\s+/).filter(Boolean).length / (2.2 * playbackSpeed))
        );

  const activeSentenceScore =
    sentenceScores?.[currentSentenceIndex] !== undefined
      ? sentenceScores[currentSentenceIndex]
      : typeof aiAnalysisResult?.overallScore === "number"
        ? aiAnalysisResult.overallScore
        : undefined;

  const handlePracticeWord = React.useCallback(
    (word: string) => {
      onSpeakWord?.(word);
      handleWordClick(word);
    },
    [onSpeakWord, handleWordClick]
  );

  // Active Tab for Helper Card: "translation" | "ipa" (with persistent user preference)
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
    if (fontSizeLevel === 1) return "text-base sm:text-[17px] min-h-[38px] sm:min-h-[40px] px-3 sm:px-3.5 py-1 sm:py-1.5";
    if (fontSizeLevel === 2) return "text-[17px] sm:text-lg min-h-[42px] sm:min-h-[44px] px-3.5 sm:px-4 py-1.5 sm:py-2";
    if (fontSizeLevel === 3) return "text-lg sm:text-xl min-h-[46px] sm:min-h-[48px] px-4 sm:px-5 py-2 sm:py-2.5";
    return "text-sm sm:text-base min-h-[34px] sm:min-h-[36px] px-2.5 sm:px-3 py-1 sm:py-1.5";
  }, [fontSizeLevel]);

  return (
    <div
      id="active-shadowing-workspace"
      className="w-full h-full max-h-full flex flex-col overflow-hidden select-none font-sans min-h-0 bg-[#fffefb] dark:bg-slate-950"
    >
      {/* 1. Top Unified Studio Navigation Bar */}
      <StudioTopHeader
        title={currentLesson?.title || "Shadowing Practice"}
        level={currentLesson?.level || "All Levels"}
        currentMode="shadowing"
        lessonQueryId={rawIdParam || selectedLessonId || "1"}
        isBookmarked={isCurrentSentenceBookmarked}
        onToggleBookmark={handleToggleBookmark}
        accent={currentAccent}
        onAccentChange={onAccentChange}
        showAccentSwitcher={!isVideoLesson || mediaDisplayMode === "audio"}
        onBack={handleBackToListing}
        rightExtraActions={
          <div className="flex items-center gap-1.5 sm:gap-2">
            {isVideoLesson && currentLesson?.id && (
              <Link
                href={`/study/dictation/video/comprehension/${currentLesson.id}`}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs sm:text-[13px] font-bold text-slate-700 dark:text-slate-200 hover:bg-purple-500/10 dark:hover:bg-purple-500/15 transition-colors active:scale-95 whitespace-nowrap"
                title="Làm bài trắc nghiệm đọc hiểu AI • +40 XP"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                <span>
                  Đọc hiểu{" "}
                  <span className="bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent font-black">
                    AI
                  </span>
                </span>
              </Link>
            )}
            {isVideoLesson && onMediaDisplayModeChange && (
              <MediaDisplayModeToggle
                mode={mediaDisplayMode}
                onModeChange={onMediaDisplayModeChange}
              />
            )}
            <StudioTimerBadge
              isActive={true}
              initialSeconds={elapsedTime}
              onSecondsUpdate={onElapsedTimeTick}
              className="hidden"
            />
          </div>
        }
      />

      {/* 2. Mobile/Tablet View Switcher Tab with Apple-Grade Spring Sliding Pill */}
      <StudioMobileTabBar
        branch="shadowing"
        activeTab={mobileStudioTab}
        onTabChange={setMobileStudioTab}
        currentSentenceIndex={currentSentenceIndex}
        totalSentencesCount={totalSentencesCount}
      />

      {/* 3. 2-Column Editorial Studio Split matching /dashboard & Dictation */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-hidden">
        {/* CỘT TRÁI (8/12): SINGLE-SENTENCE FOCUS SHADOWING WORKSPACE */}
        <div
          ref={leftColRef}
          className={`lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto overscroll-contain pb-28 lg:pb-5 hide-scrollbar bg-[#fffefb] dark:bg-slate-950/75 ${
            mobileStudioTab === "practice" ? "block" : "hidden lg:block"
          }`}
        >
          {currentSentence ? (
            <div className="space-y-2 w-full">
              {/* 3.1 INTERACTIVE MEDIA PLAYER CONTAINER (VIDEO CINEMA OR ACOUSTIC WAVEFORM) */}
              <StudioMediaPlayerContainer
                practiceMode="shadowing"
                currentLesson={currentLesson}
                currentSentence={currentSentence}
                currentSentenceIndex={currentSentenceIndex}
                totalSentencesCount={totalSentencesCount}
                sentencePlaybackTime={sentencePlaybackTime}
                setSentencePlaybackTime={setSentencePlaybackTime}
                sentenceDuration={sentenceDuration}
                isPlaying={playingSentenceText === currentSentence.text}
                playbackSpeed={playbackSpeed}
                onSpeedChange={(spd) => setPlaybackSpeed(spd)}
                volume={currentVolume}
                onVolumeChange={setCurrentVolume}
                onTogglePlay={handlePlaySampleAudio}
                onPrev={handlePrevSentence}
                onNext={handleNextSentence}
                onSentenceEnded={() => {
                  setPlayingSentenceText?.(null);
                  setSentencePlaybackTime(0);
                }}
                isRecording={isRecording}
                liveAudioEnergy={liveAudioEnergy}
                mediaDisplayMode={mediaDisplayMode}
                onMediaDisplayModeChange={onMediaDisplayModeChange}
                onToast={onToast}
              />

              {/* 3.2 META STATUS ROW */}
              <StudioSentenceMetaBar
                currentSentenceIndex={currentSentenceIndex}
                totalSentencesCount={totalSentencesCount}
                wordCount={
                  currentSentence.text.trim().split(/\s+/).filter(Boolean).length
                }
                scoreValue={activeSentenceScore ?? null}
                repeatKey="Space"
                recordKey="W"
              />

              {/* 3.3 SENTENCE UTILITY TOOLBAR (Translation toggle deduplicated into ActionDeck below) */}
              <StudioSentenceToolbar
                isBookmarked={isCurrentSentenceBookmarked}
                onToggleBookmark={handleToggleBookmark}
                onReport={onOpenReportModal}
                fontSizeLevel={fontSizeLevel}
                onAdjustFontSize={handleAdjustFontSize}
                autoNextSentence={autoNextSentence}
                onToggleAutoNext={setAutoNextSentence}
                hideTranslation={hideTranslation}
                onToggleHideTranslation={setHideTranslation}
                showTranslationToggle={false}
                canMergeNext={!!nextSentence}
                isMergedWithNext={isMergedWithNext}
                onToggleMergeNext={toggleMerge}
              />

              {/* 3.4 SHADOWING CORE SENTENCE CARD (PARITY WITH DICTATION WORKSPACE) */}
              {isInPlaceSwitchingLesson ? (
                <ShadowingSentenceLoadingSkeleton />
              ) : (
                <div className="w-full space-y-1.5 sm:space-y-2 font-sans select-none">
                  {/* Header Row: Trạng thái */}
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-0.5">
                    <div className="flex items-center gap-1.5 font-medium">
                      {isRecording ? (
                        <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-bold animate-pulse">
                          <Mic className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          Đang nhận diện giọng nói trực tiếp trên câu...
                        </span>
                      ) : (
                        <>
                          <Info className="w-3.5 h-3.5 text-slate-400" />
                          <span>Bấm vào từ để tra từ điển & phát âm</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Words Container Card */}
                  <div className="px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-xl bg-slate-100/55 dark:bg-slate-900/45 border border-slate-200/65 dark:border-slate-800/70 overflow-hidden">
                    <div
                      ref={wordTrackContainerRef}
                      onScroll={handleShadowingTrackScroll}
                      style={{ scrollbarWidth: "none", msOverflowStyle: "none", ...shadowingEdgeMaskStyle }}
                      className="flex flex-nowrap items-center gap-1.5 sm:gap-2 overflow-x-auto overflow-y-hidden hide-scrollbar [&::-webkit-scrollbar]:hidden py-1.5 px-1.5 w-full min-w-0 touch-pan-x"
                    >
                      {currentSentence.text.split(" ").map((word: string, wIdx: number) => {
                        const clean = word.replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "").toLowerCase();

                        // 1. Trạng thái sau khi AI phân tích xong (kết thúc thu âm)
                        const aiWordEval = aiAnalysisResult?.wordAccuracy?.[wIdx] || aiAnalysisResult?.wordAccuracy?.find(
                          (item: any) =>
                            item.word.replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "").toLowerCase() === clean
                        );

                        // 2. Trạng thái nhận diện giọng nói thời gian thực (Real-time Speech Cursor)
                        const liveStatus = liveWordStatuses?.[wIdx];
                        const isCurrentSpeechActive = isRecording && activeSpeechWordIndex === wIdx;

                        // 3. Highlight khi đang nghe câu mẫu
                        const isCurrentlyBeingRead = activePlaybackWordIndex === wIdx;

                        // Quyết định trạng thái hiển thị
                        let wordState: "perfect" | "good" | "needs_work" | "active" | "playback" | "unspoken" = "unspoken";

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
                              onClick={() => handleWordClick(word)}
                              className={`${tokenSizeClass} rounded-lg font-sans transition-colors cursor-pointer select-none font-bold tracking-tight shrink-0 flex items-center justify-center ${
                                wordState === "perfect"
                                  ? "bg-emerald-500/10 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500"
                                  : wordState === "good"
                                  ? "bg-amber-500/10 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-400"
                                  : wordState === "needs_work"
                                  ? "bg-rose-500/10 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-400"
                                  : wordState === "active"
                                  ? "bg-[#0059bb]/10 dark:bg-sky-500/15 text-[#0059bb] dark:text-sky-300 font-extrabold border-2 border-[#0059bb] dark:border-sky-400 scale-105 animate-pulse"
                                  : wordState === "playback"
                                  ? "bg-[#0059bb]/10 dark:bg-sky-500/15 text-[#0059bb] dark:text-sky-300 font-extrabold border-2 border-[#0059bb] dark:border-sky-400 scale-105"
                                  : "bg-white dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-[#0059bb] dark:hover:border-sky-400 hover:text-[#0059bb] dark:hover:text-sky-300"
                              }`}
                            >
                              {word}
                            </motion.button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3.4b STREAMLINED VOICE STUDIO ACTION DECK */}
                  <ShadowingActionDeck
                    isRecording={isRecording}
                    recordingTime={recordingTime}
                    isPlayingSample={playingSentenceText === currentSentence.text}
                    userAudioUrl={userAudioUrl}
                    isPlayingUserAudio={isPlayingUserAudio}
                    setIsPlayingUserAudio={setIsPlayingUserAudio}
                    userAudioPlayerRef={userAudioPlayerRef}
                    hasHelperContent={Boolean(
                      currentSentence.translation ||
                        currentSentence.vietnamese ||
                        currentSentence.ipa
                    )}
                    hideTranslation={hideTranslation}
                    onToggleHideTranslation={() => setHideTranslation((prev) => !prev)}
                    canReset={Boolean(userAudioUrl || activeSentenceScore !== undefined)}
                    onStartRecording={startRecording}
                    onStopRecording={stopRecording}
                    onToggleSampleAudio={handlePlaySampleAudio}
                    onResetSentence={() => {
                      resetShadowingScrollToStart("auto");
                      handleResetCurrentSentence();
                    }}
                  />

                  {/* 3.5 DUAL-TAB UNBOXED HELPER ACCORDION */}
                  <AnimatePresence>
                    {!hideTranslation && (currentSentence.translation || currentSentence.vietnamese || currentSentence.ipa) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, y: -4 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -4 }}
                        className="pt-2.5 mt-1 border-t border-slate-200/75 dark:border-slate-800/80 space-y-2.5 overflow-hidden"
                      >
                        {/* TAB CHUYỂN BÊN DỊCH VÀ BÊN IPA — Dashboard Underline Style */}
                        {(currentSentence.translation || currentSentence.vietnamese) && currentSentence.ipa && (
                          <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 dark:border-slate-800">
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                onClick={() => handleSelectHelperTab("translation")}
                                className={`pb-2 text-xs transition-colors flex items-center gap-1.5 cursor-pointer border-b-2 -mb-px ${
                                  activeHelperTab === "translation"
                                    ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-bold"
                                    : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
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
                                    ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-bold"
                                    : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold"
                                }`}
                              >
                                <Speech className="w-3.5 h-3.5 shrink-0" />
                                <span>Phiên âm IPA</span>
                              </button>
                            </div>

                            {/* Nút sao chép nội dung đang xem */}
                            <button
                              type="button"
                              onClick={() => {
                                const textToCopy =
                                  activeHelperTab === "ipa"
                                    ? (currentSentence.ipa.startsWith("/") ? currentSentence.ipa : `/${currentSentence.ipa}/`)
                                    : (currentSentence.translation || currentSentence.vietnamese || "").replace(/^(?:Việt|viet|vi|vn|Vietnamese|tiếng việt)?\s*:\s*/i, "").trim();
                                handleCopyHelperText(textToCopy);
                              }}
                              className="pb-2 text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors text-xs flex items-center gap-1 cursor-pointer"
                              title="Sao chép nội dung"
                            >
                              {copiedHelperText ? (
                                <span className="text-emerald-600 dark:text-emerald-400 text-[11px] font-bold flex items-center gap-1">
                                  <Check className="w-3 h-3 stroke-[2.5]" /> Đã chép
                                </span>
                              ) : (
                                <span className="text-[11px] font-semibold flex items-center gap-1">
                                  <Copy className="w-3 h-3" /> Sao chép
                                </span>
                              )}
                            </button>
                          </div>
                        )}

                        {/* Tab 1: Bản dịch tiếng Việt */}
                        {((activeHelperTab === "translation" && (currentSentence.translation || currentSentence.vietnamese)) || (!currentSentence.ipa && (currentSentence.translation || currentSentence.vietnamese))) && (
                          <div className="pl-3.5 pr-3 py-1.5 border-l-2 border-[#0059bb]/70 dark:border-sky-400/70 bg-[#0059bb]/5 dark:bg-sky-500/10 rounded-r-xl text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 font-medium leading-relaxed break-words">
                            {(currentSentence.translation || currentSentence.vietnamese || "").replace(/^(?:Việt|viet|vi|vn|Vietnamese|tiếng việt)?\s*:\s*/i, "").trim()}
                          </div>
                        )}

                        {/* Tab 2: Phiên âm IPA */}
                        {((activeHelperTab === "ipa" && currentSentence.ipa) || (!(currentSentence.translation || currentSentence.vietnamese) && currentSentence.ipa)) && (
                          <div className="flex items-start gap-2.5 text-xs sm:text-sm py-0">
                            <div className="flex items-center gap-1 font-bold text-[#0059bb] dark:text-sky-400 shrink-0 mt-0.5">
                              <Speech className="w-3.5 h-3.5 shrink-0 text-[#0059bb] dark:text-sky-400" />
                              <span>IPA:</span>
                            </div>
                            <p className="font-mono font-bold tracking-wide text-slate-900 dark:text-white leading-snug text-xs sm:text-[13.5px] selection:bg-blue-100 dark:selection:bg-blue-900/40 select-all">
                              {currentSentence.ipa.startsWith("/") ? currentSentence.ipa : `/${currentSentence.ipa}/`}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* 3.6 SKELETON EVALUATION & DIAGNOSTIC PRONUNCIATION COACHING STRIP */}
                  <ShadowingEvaluationStrip
                    isAnalyzing={isAnalyzing}
                    isRecording={isRecording}
                    score={activeSentenceScore}
                    aiAnalysisResult={aiAnalysisResult}
                    autoNextSentence={autoNextSentence}
                    onRetryRecord={startRecording}
                    onPracticeWord={handlePracticeWord}
                  />

                  {/* Unboxed Inline Word Dictionary Section */}
                  {onCloseWordLookup && onSpeakWord && (
                    <StudioWordDictionarySection
                      selectedWord={selectedWord}
                      isLoading={isWordLookupLoading}
                      onClose={onCloseWordLookup}
                      onSpeak={onSpeakWord}
                    />
                  )}
                </div>
              )}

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
          ) : (
            <div className="flex-1 min-h-[300px] flex items-center justify-center p-8 text-center text-slate-400">
              <span className="text-sm font-medium">Đang tải câu luyện nói...</span>
            </div>
          )}
        </div>

        {/* CỘT PHẢI (4/12): HAIRLINE-DIVIDED TRANSCRIPT & PROGRESS COLUMN */}
        <div
          className={`lg:col-span-4 shrink-0 lg:border-l border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-b from-[#f3f6fc]/80 via-[#f7f9fd]/70 to-[#f1f5fb]/85 dark:from-slate-900/75 dark:via-slate-900/55 dark:to-slate-950/80 flex flex-col min-h-0 overflow-hidden mb-24 lg:mb-0 ${
            mobileStudioTab === "transcript" ? "flex flex-1" : "hidden lg:flex"
          }`}
        >
          {isInPlaceSwitchingLesson ? (
            <div className="h-full flex flex-col p-2">
              <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <ShimmerBox className="h-5 w-32 rounded-lg" />
                <ShimmerBox className="h-5 w-16 rounded-md" />
              </div>
              <div className="flex-1 overflow-hidden">
                <TranscriptSentencesSkeleton count={6} />
              </div>
            </div>
          ) : (
            <InteractiveTranscriptSidebar
              practiceMode="shadowing"
              transcript={currentLesson?.transcript || []}
              currentIndex={currentSentenceIndex}
              completedSentences={completedSentences}
              sentenceScores={sentenceScores}
              onSelectSentence={onSelectTranscriptSentence}
              onReplaySentence={onReplayTranscriptSentence}
              onResetProgress={onResetProgress}
              recommendedLessons={recommendedLessons}
              onSelectLesson={onSelectLesson}
              onShuffleRecommendations={onShuffleRecommendations}
              keyVocabularies={currentLesson?.vocabulary || currentLesson?.vocabList || []}
              onWordClick={handleWordClick}
              isPlaying={playingSentenceText !== null}
              className="h-full"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export const ShadowingStudioWorkspace = React.memo(ShadowingStudioWorkspaceComponent);
