"use client";
import React from "react";
import { BookOpen, Brain } from "lucide-react";
import { YouTubeVideoItem } from "@/stores/videoStore";
import { WordLookupData } from "./shared/WordLookupCard";
import { SubtitlesTabPane } from "./study-dock/SubtitlesTabPane";
import { DictationTabPane } from "./study-dock/DictationTabPane";

export interface InteractiveStudyDockProps {
  activeVideo: YouTubeVideoItem;
  savedVideos?: YouTubeVideoItem[];
  rightPanelTab: "subtitles" | "dictation";
  setRightPanelTab: (tab: "subtitles" | "dictation") => void;
  wordLookupData: WordLookupData | null;
  setWordLookupData: (data: WordLookupData | null) => void;
  handleWordClick: (word: string) => void;
  handleSaveWordToNotebook: () => void;
  subViewMode: "rolling" | "full";
  setSubViewMode: (mode: "rolling" | "full") => void;
  activeSubIndex: number;
  activeWordIndex: number;
  isCueSpeaking: boolean;
  handleSeekTo: (seconds: number, index: number) => void;
  currentSubIndex: number;
  setCurrentSubIndex: (idx: number) => void;
  dictationInput: string;
  setDictationInput: (val: string) => void;
  dictationAnswered: boolean;
  dictationCorrect: boolean | null;
  showHint: boolean;
  setShowHint: (show: boolean) => void;
  handleCheckDictation: () => void;
  handleNextDictation: () => void;
  isRecording: boolean;
  waveformBars: number[];
  shadowingScore: number | null;
  toggleShadowingRecord: () => void;
}

/**
 * Unboxed hairline study dock beside the video viewport (subtitles lookup + dictation/shadowing).
 */
export const InteractiveStudyDock: React.FC<InteractiveStudyDockProps> = ({
  activeVideo,
  rightPanelTab,
  setRightPanelTab,
  wordLookupData,
  setWordLookupData,
  handleWordClick,
  handleSaveWordToNotebook,
  subViewMode,
  setSubViewMode,
  activeSubIndex,
  activeWordIndex,
  isCueSpeaking,
  handleSeekTo,
  currentSubIndex,
  setCurrentSubIndex,
  dictationInput,
  setDictationInput,
  dictationAnswered,
  dictationCorrect,
  showHint,
  setShowHint,
  handleCheckDictation,
  handleNextDictation,
  isRecording,
  waveformBars,
  shadowingScore,
  toggleShadowingRecord,
}) => {
  return (
    <aside className="flex flex-col h-full lg:relative min-h-[420px] lg:min-h-0 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800">
      <div className="lg:absolute lg:inset-y-0 lg:left-6 lg:right-0 flex flex-col h-full min-h-0">
        {/* Clean Editorial Underline Tabs */}
        <div className="h-[42px] border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-6 shrink-0">
          <button
            type="button"
            aria-pressed={rightPanelTab === "subtitles"}
            onClick={() => setRightPanelTab("subtitles")}
            className={`h-full flex items-center gap-1.5 text-xs sm:text-sm font-bold border-b-2 -mb-px transition-colors cursor-pointer font-display ${
              rightPanelTab === "subtitles"
                ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span className="truncate">Phụ Đề</span>
          </button>

          <button
            type="button"
            aria-pressed={rightPanelTab === "dictation"}
            onClick={() => setRightPanelTab("dictation")}
            className={`h-full flex items-center gap-1.5 text-xs sm:text-sm font-bold border-b-2 -mb-px transition-colors cursor-pointer font-display ${
              rightPanelTab === "dictation"
                ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Brain className="w-4 h-4 text-purple-500 dark:text-violet-400 shrink-0" />
            <span className="truncate">Chép Chính Tả</span>
          </button>
        </div>

        {/* Scrollable Editorial Study Area */}
        <div className="pt-3 pb-2 space-y-2.5 overflow-y-auto flex-1 min-h-0 max-h-[480px] sm:max-h-[520px] lg:max-h-none scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {rightPanelTab === "subtitles" && (
            <SubtitlesTabPane
              key="tab-subtitles"
              activeVideo={activeVideo}
              subViewMode={subViewMode}
              setSubViewMode={setSubViewMode}
              activeSubIndex={activeSubIndex}
              activeWordIndex={activeWordIndex}
              isCueSpeaking={isCueSpeaking}
              handleSeekTo={handleSeekTo}
              handleWordClick={handleWordClick}
              wordLookupData={wordLookupData}
              setWordLookupData={setWordLookupData}
              handleSaveWordToNotebook={handleSaveWordToNotebook}
            />
          )}

          {rightPanelTab === "dictation" && (
            <DictationTabPane
              key="tab-dictation"
              activeVideo={activeVideo}
              currentSubIndex={currentSubIndex}
              setCurrentSubIndex={setCurrentSubIndex}
              activeSubIndex={activeSubIndex}
              dictationInput={dictationInput}
              setDictationInput={setDictationInput}
              dictationAnswered={dictationAnswered}
              dictationCorrect={dictationCorrect}
              showHint={showHint}
              setShowHint={setShowHint}
              handleCheckDictation={handleCheckDictation}
              handleNextDictation={handleNextDictation}
              isRecording={isRecording}
              waveformBars={waveformBars}
              shadowingScore={shadowingScore}
              toggleShadowingRecord={toggleShadowingRecord}
              handleSeekTo={handleSeekTo}
            />
          )}
        </div>
      </div>
    </aside>
  );
};
