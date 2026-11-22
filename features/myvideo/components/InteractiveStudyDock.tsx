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
  // Subtitles Tab Props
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
  // Dictation Tab Props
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
  // Shadowing Tab Props
  isRecording: boolean;
  waveformBars: number[];
  shadowingScore: number | null;
  toggleShadowingRecord: () => void;
}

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
    <div className="flex flex-col h-full lg:relative min-h-[420px] lg:min-h-0">
      <div className="lg:absolute lg:inset-0 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col h-full min-h-0">
        {/* Clean Editorial Underline Tabs Header (Matches Reading & Exam Dock) */}
        <div className="px-4 h-[46px] border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-6 shrink-0">
          <button
            type="button"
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
            onClick={() => setRightPanelTab("dictation")}
            className={`h-full flex items-center gap-1.5 text-xs sm:text-sm font-bold border-b-2 -mb-px transition-colors cursor-pointer font-display ${
              rightPanelTab === "dictation"
                ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400"
                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Brain className="w-4 h-4 text-purple-500 shrink-0" />
            <span className="truncate">Chép Chính Tả</span>
          </button>
        </div>

        {/* Scrollable Content Container */}
        <div className="p-3.5 sm:p-4 space-y-2.5 overflow-y-auto flex-1 min-h-0 max-h-[480px] sm:max-h-[520px] lg:max-h-none scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent">
          {/* TAB 1: PHỤ ĐỀ SONG NGỮ 1-CLICK TRA TỪ */}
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

          {/* TAB 2: DICTATION & SHADOWING AI */}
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
    </div>
  );
};
