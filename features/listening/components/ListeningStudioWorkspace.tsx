"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Headphones,
  ListOrdered,
  Clock,
  BookmarkPlus,
  Flag,
  Sparkles,
} from "lucide-react";
import { StudioTopHeader } from "./StudioTopHeader";
import { DictationWorkspace } from "./DictationWorkspace";
import { InteractiveTranscriptSidebar } from "./InteractiveTranscriptSidebar";
import { StudioTimerBadge } from "./StudioTimerBadge";
import { StudioMobileTabBar } from "./StudioMobileTabBar";
import { StudioWordDictionarySection } from "./StudioWordDictionarySection";
import { DictationVideoBlock } from "./DictationVideoBlock";
import { DictationWorkspaceLoadingSkeleton } from "./LoadingSkeletons";
import { resolveLessonMedia } from "../utils/lessonMedia";
import { resolveCanonicalLessonId } from "../utils/lessonIdHelper";
import type { DeepWordDefinition } from "@/features/vocabulary/data/deepDictionary";
import type {
  ListeningLesson,
  TranscriptSentence,
} from "@/features/listening/utils/listeningParser";

const EMPTY_PROPER_NOUNS: string[] = [];

export interface ListeningStudioWorkspaceProps {
  currentLesson: ListeningLesson;
  lessonsList: ListeningLesson[];
  selectedLessonId: string;
  rawIdParam?: string | null;
  isInPlaceSwitchingLesson?: boolean;
  currentSentenceIndex: number;
  setCurrentSentenceIndex: React.Dispatch<React.SetStateAction<number>>;
  totalSentencesCount: number;
  currentSentence: TranscriptSentence;
  playingSentenceText: string | null;
  setPlayingSentenceText: React.Dispatch<React.SetStateAction<string | null>>;
  sentencePlaybackTime: number;
  setSentencePlaybackTime: React.Dispatch<React.SetStateAction<number>>;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  currentVolume: number;
  setCurrentVolume: (volume: number) => void;
  currentAccent: string;
  onAccentChange: (accent: string) => void;
  isCurrentSentenceBookmarked: boolean;
  onToggleBookmark: () => void;
  onReportSentence: () => void;
  fontSizeLevel: number;
  onAdjustFontSize: (delta: number) => void;
  autoNextSentence: boolean;
  setAutoNextSentence: (v: boolean) => void;
  hideTranslation: boolean;
  setHideTranslation: (v: boolean) => void;
  showIpa?: boolean;
  setShowIpa?: React.Dispatch<React.SetStateAction<boolean>>;
  completedSentences: Record<number, boolean>;
  completedLessonIds: string[];
  isLoadingLessonDetail: boolean;
  isShufflingRecommendations: boolean;
  onShuffleRecommendations: () => void;
  elapsedTime?: number;
  formatElapsedTime?: (sec: number) => string;
  onElapsedTimeTick?: (sec: number) => void;
  onBackToListing: () => void;
  onSelectLesson: (id: string) => void;
  onSentenceCompleted: (stats?: { matchedCount: number; totalCount: number }) => void;
  onWordMatched: (word: string) => void;
  onWordClick: (word: string) => void;
  onTogglePlayCurrentSentence: () => void;
  onSpeakSentence: (text: string, index: number) => void;
  onStopTTS: () => void;
  onNextSentenceInStudio: () => void;
  onResetProgress: () => void;
  onToast: (toast: { type: "info" | "success" | "warning" | "error"; title: string; message?: string }) => void;
  selectedWord?: DeepWordDefinition | null;
  isWordLookupLoading?: boolean;
  onCloseWordLookup?: () => void;
  onSpeakWord?: (word: string) => void;
}

export const ListeningStudioWorkspace: React.FC<ListeningStudioWorkspaceProps> = React.memo(({
  currentLesson,
  lessonsList,
  selectedLessonId,
  rawIdParam,
  isInPlaceSwitchingLesson = false,
  currentSentenceIndex,
  setCurrentSentenceIndex,
  totalSentencesCount,
  currentSentence,
  playingSentenceText,
  setPlayingSentenceText,
  sentencePlaybackTime,
  setSentencePlaybackTime,
  playbackSpeed,
  setPlaybackSpeed,
  currentVolume,
  setCurrentVolume,
  currentAccent,
  onAccentChange,
  isCurrentSentenceBookmarked,
  onToggleBookmark,
  onReportSentence,
  fontSizeLevel,
  onAdjustFontSize,
  autoNextSentence,
  setAutoNextSentence,
  hideTranslation,
  setHideTranslation,
  showIpa,
  setShowIpa,
  completedSentences,
  completedLessonIds,
  isLoadingLessonDetail,
  isShufflingRecommendations,
  onShuffleRecommendations,
  elapsedTime = 0,
  formatElapsedTime,
  onElapsedTimeTick,
  onBackToListing,
  onSelectLesson,
  onSentenceCompleted,
  onWordMatched,
  onWordClick,
  onTogglePlayCurrentSentence,
  onSpeakSentence,
  onStopTTS,
  onNextSentenceInStudio,
  onResetProgress,
  onToast,
  selectedWord = null,
  isWordLookupLoading = false,
  onCloseWordLookup,
  onSpeakWord,
}) => {
  // Mobile Studio Switcher Tab State: 'dictation' or 'transcript'
  const [mobileStudioTab, setMobileStudioTab] = useState<"dictation" | "transcript">("dictation");
  // Auto-detect media mode based on lesson type
  const mediaInfo = resolveLessonMedia(currentLesson);
  const isVideoLesson = mediaInfo.isVideoLesson;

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
          Math.ceil((currentSentence?.text || "").trim().split(/\s+/).filter(Boolean).length / (2.2 * playbackSpeed))
        );

  return (
    <div
      id="active-listening-workspace"
      className="w-full h-full max-h-full bg-canvas flex flex-col overflow-hidden select-none min-h-0"
    >
      {/* Top Unified Studio Navigation Bar */}
      <StudioTopHeader
        title={currentLesson?.title || "Listening Practice"}
        level={currentLesson?.level || "All Levels"}
        currentMode="listening"
        lessonQueryId={rawIdParam || selectedLessonId || "36"}
        accent={currentAccent}
        onAccentChange={onAccentChange}
        showAccentSwitcher={!isVideoLesson}
        onBack={onBackToListing}
        rightExtraActions={
          <div className="flex items-center gap-1.5 sm:gap-2">
            {isVideoLesson && currentLesson?.id && (
              <Link
                href={`/study/dictation/video/comprehension/${currentLesson.id}`}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs sm:text-[0.8125rem] font-bold text-main hover:bg-purple-500/10 dark:hover:bg-purple-500/15 transition-colors active:scale-95 whitespace-nowrap"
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
            <StudioTimerBadge
              isActive={true}
              initialSeconds={elapsedTime}
              onSecondsUpdate={onElapsedTimeTick}
              className="hidden"
            />
          </div>
        }
      />

      {/* Mobile/Tablet View Switcher Tab (Displayed ONLY on < lg, completely hidden on Desktop) */}
      <StudioMobileTabBar
        branch="dictation"
        activeTab={mobileStudioTab === "dictation" ? "practice" : "transcript"}
        onTabChange={(tab) =>
          setMobileStudioTab(tab === "practice" ? "dictation" : "transcript")
        }
        currentSentenceIndex={currentSentenceIndex}
        totalSentencesCount={totalSentencesCount}
      />

      {/* 2-Column Editorial Studio Split matching /dashboard: Flush Hairline Grid (Left Warm Paper + Right Tinted Transcript Column) */}
      <div className="flex-1 w-full max-w-6xl xl:max-w-7xl mx-auto flex flex-col lg:grid lg:grid-cols-12 items-stretch min-h-0 overflow-hidden">
        {/* CỘT TRÁI (8/12): SINGLE-SENTENCE FOCUS WORKSPACE */}
        <div
          ref={leftColRef}
          className={`lg:col-span-8 min-w-0 px-4 sm:px-6 py-3 lg:py-4 space-y-3 overflow-y-auto overscroll-contain pb-28 lg:pb-5 hide-scrollbar bg-canvas ${
            mobileStudioTab === "dictation" ? "block" : "hidden lg:block"
          }`}
        >
          {currentSentence && (
            <div className="space-y-2">
              {/* 1. UNIFIED REUSABLE DICTATION VIDEO BLOCK */}
              <DictationVideoBlock
                currentLesson={currentLesson}
                currentSentence={currentSentence}
                currentSentenceIndex={currentSentenceIndex}
                totalSentencesCount={totalSentencesCount}
                sentencePlaybackTime={sentencePlaybackTime}
                setSentencePlaybackTime={setSentencePlaybackTime}
                sentenceDuration={sentenceDuration}
                isPlaying={playingSentenceText === currentSentence?.text}
                playbackSpeed={playbackSpeed}
                onSpeedChange={(spd) => {
                  setPlaybackSpeed(spd);
                  if (playingSentenceText === currentSentence?.text) {
                    onSpeakSentence(currentSentence.text, currentSentenceIndex);
                  }
                }}
                volume={currentVolume}
                onVolumeChange={setCurrentVolume}
                onTogglePlay={onTogglePlayCurrentSentence}
                onPrev={() => {
                  if (currentSentenceIndex > 0) {
                    onStopTTS();
                    setPlayingSentenceText(null);
                    setCurrentSentenceIndex((prev) => prev - 1);
                    setSentencePlaybackTime(0);
                  }
                }}
                onNext={onNextSentenceInStudio}
                onSentenceEnded={() => {
                  setPlayingSentenceText(null);
                  setSentencePlaybackTime(0);
                }}
                onRewindAudioSpeech={() => {
                  onStopTTS();
                  setPlayingSentenceText(null);
                  setSentencePlaybackTime(0);
                  if (currentSentence?.text) {
                    setTimeout(() => {
                      setPlayingSentenceText(currentSentence.text);
                      onSpeakSentence(currentSentence.text, currentSentenceIndex);
                    }, 30);
                    onToast({ type: "info", title: "Phát lại câu từ đầu" });
                  }
                }}
                onToast={onToast}
                showMetaBar={true}
                repeatKey="Space"
                recordKey="W"
                recordLabel="để viết"
                showToolbar={true}
                isBookmarked={isCurrentSentenceBookmarked}
                onToggleBookmark={onToggleBookmark}
                onReportSentence={onReportSentence}
                fontSizeLevel={fontSizeLevel}
                onAdjustFontSize={onAdjustFontSize}
                autoNextSentence={autoNextSentence}
                onToggleAutoNext={setAutoNextSentence}
                hideTranslation={hideTranslation}
                onToggleHideTranslation={setHideTranslation}
                showTranslationToggle={false}
              />

              {/* 2. MAIN DICTATION WORKSPACE (INPUT & WORD TOKENS) */}
              {isInPlaceSwitchingLesson ? (
                <DictationWorkspaceLoadingSkeleton />
              ) : (
                <DictationWorkspace
                  key={`dict-${resolveCanonicalLessonId(currentLesson.id) || currentLesson.id}-${currentSentenceIndex}`}
                  sentenceText={currentSentence.text}
                  sentenceId={currentSentenceIndex}
                  lessonId={resolveCanonicalLessonId(currentLesson.id) || currentLesson.id}
                  sentenceIndex={currentSentenceIndex}
                  translation={currentSentence.translation || (currentSentence as any).translationVi || (currentSentence as any).vietnamese}
                  ipa={currentSentence.ipa || (currentSentence as any).ipaUs || (currentSentence as any).ipaUk}
                  playbackSpeed={playbackSpeed}
                  fontSizeLevel={fontSizeLevel}
                  hideTranslation={hideTranslation}
                  onToggleTranslation={() => setHideTranslation(!hideTranslation)}
                  showIpa={showIpa}
                  onToggleIpa={
                    setShowIpa ? () => setShowIpa((prev) => !prev) : undefined
                  }
                  onWordClick={onWordClick}
                  onWordMatched={onWordMatched}
                  onSentenceCompleted={onSentenceCompleted}
                  onNextSentence={onNextSentenceInStudio}
                  isLastSentence={currentSentenceIndex >= totalSentencesCount - 1}
                  autoNextSentence={autoNextSentence}
                  onPlayAudio={onTogglePlayCurrentSentence}
                  customProperNouns={(currentSentence as any)?.properNouns || EMPTY_PROPER_NOUNS}
                />
              )}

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
        </div>

        {/* CỘT PHẢI (4/12): HAIRLINE-DIVIDED TRANSCRIPT & PROGRESS COLUMN */}
        <div
          className={`lg:col-span-4 shrink-0 lg:border-l border-t lg:border-t-0 border-theme bg-canvas-subtle flex flex-col min-h-0 overflow-hidden mb-24 lg:mb-0 ${
            mobileStudioTab === "transcript" ? "flex flex-1" : "hidden lg:flex"
          }`}
        >
          <InteractiveTranscriptSidebar
            transcript={currentLesson.transcript || []}
            currentIndex={currentSentenceIndex}
            completedSentences={completedSentences}
            isPlaying={!!playingSentenceText}
            isLoadingSentences={
              (isLoadingLessonDetail && !currentLesson?.transcript?.length) ||
              isInPlaceSwitchingLesson
            }
            isLoadingRecommendations={isShufflingRecommendations}
            onSelectSentence={(idx) => {
              onStopTTS();
              setPlayingSentenceText(null);
              setCurrentSentenceIndex(idx);
              setSentencePlaybackTime(0);
              setMobileStudioTab("dictation");
            }}
            onReplaySentence={(idx) => {
              onStopTTS();
              setCurrentSentenceIndex(idx);
              setSentencePlaybackTime(0);
              const targetS = currentLesson.transcript?.[idx];
              if (targetS?.text) {
                setPlayingSentenceText(null);
                setTimeout(() => {
                  setPlayingSentenceText(targetS.text);
                  if (!isVideoLesson) {
                    onSpeakSentence(targetS.text, idx);
                  }
                }, 30);
              }
            }}
            onNextSentence={() => {
              if (currentSentenceIndex < totalSentencesCount - 1) {
                onStopTTS();
                setPlayingSentenceText(null);
                setCurrentSentenceIndex((prev) => prev + 1);
                setSentencePlaybackTime(0);
              }
            }}
            onResetProgress={onResetProgress}
            recommendedLessons={lessonsList
              .filter((l: any) => {
                if (l.id === selectedLessonId) return false;
                const isVideo =
                  Boolean(l.isVideo) ||
                  String(l.id).startsWith("vid_") ||
                  String(l.id).startsWith("yt_") ||
                  String(l.id).startsWith("video_") ||
                  Boolean(l.audioUrl?.includes("youtube")) ||
                  Boolean(l.audioUrl?.includes("youtu.be"));
                return !isVideo;
              })
              .slice(0, 6)}
            completedLessonIds={completedLessonIds}
            onSelectLesson={(lessonId) => onSelectLesson(String(lessonId))}
            onShuffleRecommendations={onShuffleRecommendations}
            onWordClick={onWordClick}
          />
        </div>
      </div>
    </div>
  );
});

ListeningStudioWorkspace.displayName = "ListeningStudioWorkspace";
