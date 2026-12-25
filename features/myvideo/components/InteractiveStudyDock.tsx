"use client";
import React from "react";
import { BookOpen, Brain, Sparkles, Upload, Download } from "lucide-react";
import { YouTubeVideoItem } from "@/stores/videoStore";
import { WordLookupData } from "./shared/WordLookupCard";
import { SubtitlesTabPane } from "./study-dock/SubtitlesTabPane";
import { DictationTabPane } from "./study-dock/DictationTabPane";
import { StudySetTabPane } from "./study-dock/StudySetTabPane";
import { useVideoStudySet } from "../hooks/useVideoStudySet";

export interface InteractiveStudyDockProps {
  activeVideo: YouTubeVideoItem;
  savedVideos?: YouTubeVideoItem[];
  rightPanelTab: "subtitles" | "dictation" | "study-set";
  setRightPanelTab: (tab: "subtitles" | "dictation" | "study-set") => void;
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
  nearMissFeedback?: string | null;
  showHint: boolean;
  setShowHint: (show: boolean) => void;
  handleCheckDictation: () => void;
  handleNextDictation: () => void;
  isRecording: boolean;
  waveformBars: number[];
  shadowingScore: number | null;
  toggleShadowingRecord: () => void;
  studySetHook?: ReturnType<typeof useVideoStudySet>;
  onOpenSrtImport?: () => void;
  onOpenExportModal?: () => void;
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
  nearMissFeedback,
  showHint,
  setShowHint,
  handleCheckDictation,
  handleNextDictation,
  isRecording,
  waveformBars,
  shadowingScore,
  toggleShadowingRecord,
  studySetHook,
  onOpenSrtImport,
  onOpenExportModal,
}) => {
  return (
    <aside className="flex flex-col h-full lg:relative min-h-[26.25rem] lg:min-h-0 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800">
      <div className="lg:absolute lg:inset-y-0 lg:left-6 lg:right-0 flex flex-col h-full min-h-0">
        {/* Clean Editorial Underline Tabs + Rescue/Export Hairline Actions */}
        <div className="h-[2.625rem] border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 sm:gap-3.5 2xl:gap-5 h-full min-w-0 flex-1 overflow-x-auto scrollbar-none pr-1">
            <button
              type="button"
              aria-pressed={rightPanelTab === "subtitles"}
              onClick={() => setRightPanelTab("subtitles")}
              className={`h-full flex items-center gap-1.5 text-xs sm:text-sm font-bold border-b-2 -mb-px transition-colors cursor-pointer font-display whitespace-nowrap shrink-0 ${
                rightPanelTab === "subtitles"
                  ? "border-brand text-brand-text"
                  : "border-transparent text-sub hover:text-main"
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Phụ Đề</span>
            </button>

            <button
              type="button"
              aria-pressed={rightPanelTab === "dictation"}
              onClick={() => setRightPanelTab("dictation")}
              className={`h-full flex items-center gap-1.5 text-xs sm:text-sm font-bold border-b-2 -mb-px transition-colors cursor-pointer font-display whitespace-nowrap shrink-0 ${
                rightPanelTab === "dictation"
                  ? "border-brand text-brand-text"
                  : "border-transparent text-sub hover:text-main"
              }`}
            >
              <Brain className="w-4 h-4 text-purple-500 dark:text-violet-400 shrink-0" />
              <span>Chép Chính Tả</span>
            </button>

            {studySetHook && (
              <button
                type="button"
                aria-pressed={rightPanelTab === "study-set"}
                onClick={() => setRightPanelTab("study-set")}
                className={`h-full flex items-center gap-1.5 text-xs sm:text-sm font-bold border-b-2 -mb-px transition-colors cursor-pointer font-display whitespace-nowrap shrink-0 ${
                  rightPanelTab === "study-set"
                    ? "border-brand text-brand-text"
                    : "border-transparent text-sub hover:text-main"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Bộ Thẻ AI</span>
              </button>
            )}
          </div>

          {(onOpenSrtImport || (onOpenExportModal && activeVideo.subtitles.length > 0)) && (
            <div className="flex items-center gap-1.5 shrink-0">
              {onOpenSrtImport && (
                <button
                  type="button"
                  onClick={onOpenSrtImport}
                  title="Nhập file .SRT / .VTT hoặc dán Transcript thật"
                  aria-label="Nhập phụ đề SRT hoặc VTT"
                  className="w-8 h-8 2xl:w-auto 2xl:px-3 rounded-full border border-theme bg-surface-input/70 text-[0.6875rem] font-bold text-sub hover:text-main hover:bg-surface-hover transition-colors inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden 2xl:inline">SRT</span>
                </button>
              )}
              {onOpenExportModal && activeVideo.subtitles.length > 0 && (
                <button
                  type="button"
                  onClick={onOpenExportModal}
                  title="Xuất phụ đề (.SRT / .VTT / .JSON)"
                  aria-label="Xuất phụ đề SRT, VTT, JSON"
                  className="w-8 h-8 2xl:w-auto 2xl:px-3 rounded-full border border-theme bg-surface-input/70 text-[0.6875rem] font-bold text-sub hover:text-main hover:bg-surface-hover transition-colors inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden 2xl:inline">Xuất</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Editorial Study Area */}
        <div className="pt-3 pb-2 space-y-2.5 overflow-y-auto flex-1 min-h-0 max-h-[30rem] sm:max-h-[32.5rem] lg:max-h-none scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700 scrollbar-track-transparent">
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
              nearMissFeedback={nearMissFeedback}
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

          {rightPanelTab === "study-set" && studySetHook && (
            <StudySetTabPane key="tab-study-set" activeVideo={activeVideo} studySetHook={studySetHook} />
          )}
        </div>
      </div>
    </aside>
  );
};
