"use client";

import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { StudioTopHeader } from "./StudioTopHeader";
import { StudioMobileTabBar } from "./StudioMobileTabBar";
import { StudioMediaPlayerContainer } from "./StudioMediaPlayerContainer";
import { StudioSentenceMetaBar } from "./StudioSentenceMetaBar";
import { StudioSentenceToolbar } from "./StudioSentenceToolbar";
import { DictationWorkspace } from "./DictationWorkspace";
import { ShadowingInteractionDeck } from "./ShadowingInteractionDeck";
import { StudioWordDictionarySection } from "./StudioWordDictionarySection";
import { InteractiveTranscriptSidebar } from "./InteractiveTranscriptSidebar";
import { StudioTimerBadge } from "./StudioTimerBadge";
import {
  MediaDisplayModeToggle,
  type MediaDisplayMode,
} from "./MediaDisplayModeToggle";
import {
  DictationWorkspaceLoadingSkeleton,
  TranscriptSentencesSkeleton,
  ShimmerBox,
} from "./LoadingSkeletons";
import {
  resolveLessonMedia,
  buildEffectiveSentence,
} from "../utils/lessonMedia";
import { resolveCanonicalLessonId } from "../utils/lessonIdHelper";
import type { DeepWordDefinition } from "@/features/vocabulary/data/deepDictionary";

const EMPTY_PROPER_NOUNS: string[] = [];

export interface UnifiedListeningSpeakingStudioProps {
  practiceMode: "dictation" | "shadowing";
  onPracticeModeChange: (mode: "dictation" | "shadowing") => void;
  currentLesson: any;
  lessonsList: any[];
  selectedLessonId: string;
  rawIdParam?: string | null;
  isInPlaceSwitchingLesson?: boolean;
  isLoadingLessonDetail?: boolean;
  isShufflingRecommendations?: boolean;
  currentSentenceIndex: number;
  totalSentencesCount: number;
  sentencePlaybackTime: number;
  setSentencePlaybackTime: React.Dispatch<React.SetStateAction<number>>;
  playingSentenceText: string | null;
  setPlayingSentenceText: React.Dispatch<React.SetStateAction<string | null>>;
  playbackSpeed: number;
  onSpeedChange: (speed: number) => void;
  currentVolume: number;
  setCurrentVolume: (volume: number) => void;
  currentAccent: string;
  onAccentChange: (accent: string) => void;
  mediaDisplayMode: MediaDisplayMode;
  onMediaDisplayModeChange: (mode: MediaDisplayMode) => void;
  isMergedWithNext: boolean;
  onToggleMergeNext: () => void;
  mobileStudioTab: "practice" | "transcript";
  setMobileStudioTab: (tab: "practice" | "transcript") => void;
  isCurrentSentenceBookmarked: boolean;
  onToggleBookmark: () => void;
  onOpenReportModal: () => void;
  fontSizeLevel: number;
  onAdjustFontSize: (delta: number) => void;
  autoNextSentence: boolean;
  setAutoNextSentence: (val: boolean) => void;
  hideTranslation: boolean;
  setHideTranslation: React.Dispatch<React.SetStateAction<boolean>>;
  showIpa?: boolean;
  setShowIpa?: React.Dispatch<React.SetStateAction<boolean>>;
  elapsedTime: number;
  onElapsedTimeTick: (sec: number) => void;
  onBackToListing: () => void;
  onSelectLesson: (id: string) => void;
  onShuffleRecommendations: () => void;
  onTogglePlayCurrentSentence: () => void;
  onRewindAudioSpeech?: () => void;
  onPrevSentence: () => void;
  onNextSentence: () => void;
  onSelectTranscriptSentence: (idx: number) => void;
  onReplayTranscriptSentence: (idx: number) => void;
  onResetProgress: () => void;
  // Dual-mode progress maps
  activeCompletedSentences: { [idx: number]: boolean };
  secondaryCompletedSentences: { [idx: number]: boolean };
  completedLessonIds: string[];
  // Dictation callbacks
  onDictationSentenceCompleted: (stats?: {
    matchedCount: number;
    totalCount: number;
  }) => void;
  onDictationResetSentence?: () => void;
  onDictationWordMatched: (word: string) => void;
  // Shadowing recorder props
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
  liveWordStatuses?: {
    [wordIdx: number]: "perfect" | "good" | "needs_work" | "active";
  };
  activeSpeechWordIndex?: number | null;
  activePlaybackWordIndex: number | null;
  wordTrackContainerRef: React.RefObject<HTMLDivElement | null>;
  wordTokenRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onResetShadowingSentence: () => void;
  // Word lookup & feedback
  onWordClick: (word: string) => void;
  selectedWord?: DeepWordDefinition | null;
  isWordLookupLoading?: boolean;
  onCloseWordLookup?: () => void;
  onSpeakWord?: (word: string) => void;
  onToast?: (toast: {
    type: "info" | "success" | "error";
    title: string;
    message?: string;
  }) => void;
  videoControlRef?: React.RefObject<{
    syncTogglePlay: (willPlay: boolean, overrideStartTime?: number, overrideEndTime?: number) => void;
    rewind5s?: () => void;
    forward5s?: () => void;
  } | null>;
  recommendedLessons: any[];
}

function UnifiedListeningSpeakingStudioComponent({
  practiceMode,
  onPracticeModeChange,
  currentLesson,
  selectedLessonId,
  rawIdParam,
  isInPlaceSwitchingLesson = false,
  isLoadingLessonDetail = false,
  isShufflingRecommendations = false,
  currentSentenceIndex,
  totalSentencesCount,
  sentencePlaybackTime,
  setSentencePlaybackTime,
  playingSentenceText,
  setPlayingSentenceText,
  playbackSpeed,
  onSpeedChange,
  currentVolume,
  setCurrentVolume,
  currentAccent,
  onAccentChange,
  mediaDisplayMode,
  onMediaDisplayModeChange,
  isMergedWithNext,
  onToggleMergeNext,
  mobileStudioTab,
  setMobileStudioTab,
  isCurrentSentenceBookmarked,
  onToggleBookmark,
  onOpenReportModal,
  fontSizeLevel,
  onAdjustFontSize,
  autoNextSentence,
  setAutoNextSentence,
  hideTranslation,
  setHideTranslation,
  showIpa,
  setShowIpa,
  elapsedTime,
  onElapsedTimeTick,
  onBackToListing,
  onSelectLesson,
  onShuffleRecommendations,
  onTogglePlayCurrentSentence,
  onRewindAudioSpeech,
  onPrevSentence,
  onNextSentence,
  onSelectTranscriptSentence,
  onReplayTranscriptSentence,
  onResetProgress,
  activeCompletedSentences,
  secondaryCompletedSentences,
  completedLessonIds,
  onDictationSentenceCompleted,
  onDictationResetSentence,
  onDictationWordMatched,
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
  onStartRecording,
  onStopRecording,
  onResetShadowingSentence,
  onWordClick,
  selectedWord = null,
  isWordLookupLoading = false,
  onCloseWordLookup,
  onSpeakWord,
  onToast,
  videoControlRef,
  recommendedLessons,
}: UnifiedListeningSpeakingStudioProps) {
  const mediaInfo = resolveLessonMedia(currentLesson);
  const isVideoLesson = mediaInfo.isVideoLesson;
  const isShadowing = practiceMode === "shadowing";

  const rawSentence =
    currentLesson?.transcript?.[currentSentenceIndex] ||
    currentLesson?.transcript?.[0] ||
    null;

  const nextSentence =
    currentLesson?.transcript?.[currentSentenceIndex + 1] || null;

  const currentSentence = React.useMemo(() => {
    return buildEffectiveSentence(rawSentence, nextSentence, isMergedWithNext);
  }, [rawSentence, nextSentence, isMergedWithNext]);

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
      ? Number((currentSentence.endTime - currentSentence.startTime).toFixed(3))
      : Math.max(
          3,
          Math.ceil(
            (currentSentence?.text || "").trim().split(/\s+/).filter(Boolean)
              .length /
              (2.2 * playbackSpeed)
          )
        );

  const activeSentenceScore = isShadowing
    ? sentenceScores?.[currentSentenceIndex] !== undefined
      ? sentenceScores[currentSentenceIndex]
      : typeof aiAnalysisResult?.overallScore === "number"
        ? aiAnalysisResult.overallScore
        : null
    : null;

  const canonicalLessonId =
    resolveCanonicalLessonId(currentLesson?.id) || currentLesson?.id || "1";

  return (
    <div
      id="active-listening-speaking-workspace"
      className="w-full h-full max-h-full bg-canvas flex flex-col overflow-hidden select-none font-sans min-h-0"
    >
      {/* 1. Top Unified Studio Navigation Bar (0ms In-Place Dictation | Shadowing Switch) */}
      <StudioTopHeader
        title={currentLesson?.title || "Luyện Nghe – Nói"}
        level={currentLesson?.level || "All Levels"}
        currentMode={practiceMode}
        onModeChange={onPracticeModeChange}
        lessonQueryId={rawIdParam || selectedLessonId || "1"}
        accent={currentAccent}
        onAccentChange={onAccentChange}
        showAccentSwitcher={!isVideoLesson || mediaDisplayMode === "audio"}
        onBack={onBackToListing}
        rightExtraActions={
          <div className="flex items-center gap-1.5 sm:gap-2">
            {isVideoLesson && currentLesson?.id && (
              <Link
                href={`/study/listening-speaking/video/comprehension/${currentLesson.id}`}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs sm:text-[0.8125rem] font-bold text-main hover:bg-violet-500/10 transition-colors active:scale-95 whitespace-nowrap"
                title="Làm bài trắc nghiệm đọc hiểu AI • +40 XP"
              >
                <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                <span>
                  Đọc hiểu{" "}
                  <span className="text-violet-600 dark:text-violet-400 font-black">
                    AI
                  </span>
                </span>
              </Link>
            )}
            {isVideoLesson && (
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

      {/* 2. Mobile/Tablet View Switcher Tab (< lg) */}
      <StudioMobileTabBar
        branch={practiceMode}
        activeTab={mobileStudioTab}
        onTabChange={setMobileStudioTab}
        currentSentenceIndex={currentSentenceIndex}
        totalSentencesCount={totalSentencesCount}
      />

      {/* 3. 2-Column Editorial Studio Split (8/12 Practice + 4/12 Transcript) */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-hidden">
        {/* LEFT COLUMN (8/12): PERSISTENT MEDIA STAGE + SWAPPABLE INTERACTION DECK */}
        <div
          id="studio-practice-panel"
          ref={leftColRef}
          className={`lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto overscroll-contain pb-28 lg:pb-5 hide-scrollbar bg-canvas ${
            mobileStudioTab === "practice" ? "block" : "hidden lg:block"
          }`}
        >
          {currentSentence ? (
            <div className="space-y-2 w-full">
              {/* 3.1 PERSISTENT MEDIA PLAYER (Never remounts on Dictation <-> Shadowing switch!) */}
              <StudioMediaPlayerContainer
                practiceMode={practiceMode}
                currentLesson={currentLesson}
                currentSentence={currentSentence}
                currentSentenceIndex={currentSentenceIndex}
                totalSentencesCount={totalSentencesCount}
                sentencePlaybackTime={sentencePlaybackTime}
                setSentencePlaybackTime={setSentencePlaybackTime}
                sentenceDuration={sentenceDuration}
                isPlaying={playingSentenceText === currentSentence.text}
                playbackSpeed={playbackSpeed}
                onSpeedChange={onSpeedChange}
                volume={currentVolume}
                onVolumeChange={setCurrentVolume}
                onTogglePlay={onTogglePlayCurrentSentence}
                onPrev={onPrevSentence}
                onNext={onNextSentence}
                onSentenceEnded={() => {
                  setPlayingSentenceText(null);
                  setSentencePlaybackTime(0);
                }}
                onRewindAudioSpeech={onRewindAudioSpeech}
                isRecording={isShadowing ? isRecording : false}
                liveAudioEnergy={isShadowing ? liveAudioEnergy : 0}
                mediaDisplayMode={mediaDisplayMode}
                onMediaDisplayModeChange={onMediaDisplayModeChange}
                onToast={onToast}
                videoControlRef={videoControlRef}
              />

              {/* 3.2 META STATUS ROW */}
              <StudioSentenceMetaBar
                currentSentenceIndex={currentSentenceIndex}
                totalSentencesCount={totalSentencesCount}
                wordCount={
                  currentSentence.text.trim().split(/\s+/).filter(Boolean).length
                }
                speakerName={currentSentence?.speaker}
                transcript={currentLesson?.transcript}
                scoreValue={activeSentenceScore}
                repeatKey="Space"
                recordKey="W"
                recordLabel={isShadowing ? "thu/dừng" : "để viết"}
                showNextHint={isShadowing}
              />

              {/* 3.3 SENTENCE UTILITY TOOLBAR (+1 Merge unlocked for both Dictation & Shadowing) */}
              <StudioSentenceToolbar
                isBookmarked={isCurrentSentenceBookmarked}
                onToggleBookmark={onToggleBookmark}
                onReport={onOpenReportModal}
                fontSizeLevel={fontSizeLevel}
                onAdjustFontSize={onAdjustFontSize}
                autoNextSentence={autoNextSentence}
                onToggleAutoNext={setAutoNextSentence}
                hideTranslation={hideTranslation}
                onToggleHideTranslation={(val) => setHideTranslation(val)}
                showTranslationToggle={false}
                canMergeNext={!!nextSentence}
                isMergedWithNext={isMergedWithNext}
                onToggleMergeNext={onToggleMergeNext}
              />

              {/* 3.4 SWAPPABLE INTERACTION DECK: Dictation vs Shadowing */}
              {practiceMode === "dictation" ? (
                isInPlaceSwitchingLesson ? (
                  <DictationWorkspaceLoadingSkeleton />
                ) : (
                  <DictationWorkspace
                    key={`dict-${canonicalLessonId}-${currentSentenceIndex}-${isMergedWithNext ? "m" : "s"}`}
                    sentenceText={currentSentence.text}
                    sentenceId={currentSentenceIndex}
                    lessonId={canonicalLessonId}
                    sentenceIndex={currentSentenceIndex}
                    translation={
                      currentSentence.translation ||
                      (currentSentence as any).translationVi ||
                      (currentSentence as any).vietnamese
                    }
                    ipa={
                      currentSentence.ipa ||
                      (currentSentence as any).ipaUs ||
                      (currentSentence as any).ipaUk
                    }
                    playbackSpeed={playbackSpeed}
                    fontSizeLevel={fontSizeLevel}
                    hideTranslation={hideTranslation}
                    onToggleTranslation={() =>
                      setHideTranslation((prev) => !prev)
                    }
                    showIpa={showIpa}
                    onToggleIpa={
                      setShowIpa ? () => setShowIpa((prev) => !prev) : undefined
                    }
                    onWordClick={onWordClick}
                    onWordMatched={onDictationWordMatched}
                    onSentenceCompleted={onDictationSentenceCompleted}
                    onNextSentence={onNextSentence}
                    onResetSentence={onDictationResetSentence}
                    isLastSentence={currentSentenceIndex >= totalSentencesCount - 1}
                    autoNextSentence={autoNextSentence}
                    onPlayAudio={onTogglePlayCurrentSentence}
                    sentenceXpReward={20}
                    customProperNouns={
                      (currentSentence as any)?.properNouns || EMPTY_PROPER_NOUNS
                    }
                  />
                )
              ) : (
                <ShadowingInteractionDeck
                  currentLessonId={canonicalLessonId}
                  currentSentence={currentSentence}
                  currentSentenceIndex={currentSentenceIndex}
                  isMergedWithNext={isMergedWithNext}
                  fontSizeLevel={fontSizeLevel}
                  isInPlaceSwitchingLesson={isInPlaceSwitchingLesson}
                  isRecording={isRecording}
                  recordingTime={recordingTime}
                  playingSentenceText={playingSentenceText}
                  userAudioUrl={userAudioUrl}
                  isPlayingUserAudio={isPlayingUserAudio}
                  setIsPlayingUserAudio={setIsPlayingUserAudio}
                  userAudioPlayerRef={userAudioPlayerRef}
                  isAnalyzing={isAnalyzing}
                  sentenceScores={sentenceScores}
                  aiAnalysisResult={aiAnalysisResult}
                  liveWordStatuses={liveWordStatuses}
                  activeSpeechWordIndex={activeSpeechWordIndex}
                  activePlaybackWordIndex={activePlaybackWordIndex}
                  wordTrackContainerRef={wordTrackContainerRef}
                  wordTokenRefs={wordTokenRefs}
                  hideTranslation={hideTranslation}
                  setHideTranslation={setHideTranslation}
                  showIpa={showIpa}
                  setShowIpa={setShowIpa}
                  autoNextSentence={autoNextSentence}
                  onWordClick={onWordClick}
                  onSpeakWord={onSpeakWord}
                  onPlaySampleAudio={onTogglePlayCurrentSentence}
                  onStartRecording={onStartRecording}
                  onStopRecording={onStopRecording}
                  onResetCurrentSentence={onResetShadowingSentence}
                />
              )}

              {/* 3.5 PERSISTENT INLINE WORD DICTIONARY LOOKUP */}
              {onCloseWordLookup && onSpeakWord && (
                <StudioWordDictionarySection
                  selectedWord={selectedWord}
                  isLoading={isWordLookupLoading}
                  onClose={onCloseWordLookup}
                  onSpeak={onSpeakWord}
                />
              )}
            </div>
          ) : (
            <div className="py-8">
              <DictationWorkspaceLoadingSkeleton />
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (4/12): TRANSCRIPT & DUAL-MODE PROGRESS SIDEBAR */}
        <div
          id="studio-transcript-panel"
          className={`lg:col-span-4 shrink-0 lg:border-l border-t lg:border-t-0 border-theme bg-canvas-subtle flex flex-col min-h-0 overflow-hidden mb-24 lg:mb-0 ${
            mobileStudioTab === "transcript" ? "flex flex-1" : "hidden lg:flex"
          }`}
        >
          {isInPlaceSwitchingLesson && !currentLesson?.transcript?.length ? (
            <div className="h-full flex flex-col p-2">
              <div className="p-3 border-b border-theme flex items-center justify-between">
                <ShimmerBox className="h-5 w-32 rounded-lg" />
                <ShimmerBox className="h-5 w-16 rounded-md" />
              </div>
              <div className="flex-1 overflow-hidden">
                <TranscriptSentencesSkeleton count={6} />
              </div>
            </div>
          ) : (
            <InteractiveTranscriptSidebar
              practiceMode={practiceMode}
              transcript={currentLesson?.transcript || []}
              currentIndex={currentSentenceIndex}
              completedSentences={activeCompletedSentences}
              secondaryCompletedSentences={secondaryCompletedSentences}
              sentenceScores={sentenceScores}
              isPlaying={playingSentenceText !== null}
              isLoadingSentences={
                (isLoadingLessonDetail && !currentLesson?.transcript?.length) ||
                isInPlaceSwitchingLesson
              }
              isLoadingRecommendations={isShufflingRecommendations}
              onSelectSentence={(idx) => {
                onSelectTranscriptSentence(idx);
                setMobileStudioTab("practice");
              }}
              onReplaySentence={onReplayTranscriptSentence}
              onNextSentence={onNextSentence}
              onResetProgress={onResetProgress}
              recommendedLessons={recommendedLessons}
              completedLessonIds={completedLessonIds}
              onSelectLesson={(id) => onSelectLesson(String(id))}
              onShuffleRecommendations={onShuffleRecommendations}
              keyVocabularies={
                currentLesson?.vocabulary ||
                currentLesson?.vocabList ||
                currentLesson?.vocabularyList ||
                currentLesson?.vocab ||
                []
              }
              grammarNotes={currentLesson?.grammarNotes || []}
              onWordClick={onWordClick}
              className="h-full"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export const UnifiedListeningSpeakingStudio = React.memo(
  UnifiedListeningSpeakingStudioComponent
);
