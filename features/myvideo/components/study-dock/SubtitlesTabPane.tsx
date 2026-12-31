"use client";
import React, { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { List, Eye, Clock, Volume2, Sparkles } from "lucide-react";
import { YouTubeVideoItem } from "@/stores/videoStore";
import { WordLookupCard, WordLookupData } from "../shared/WordLookupCard";

export interface SubtitlesTabPaneProps {
  activeVideo: YouTubeVideoItem;
  subViewMode: "rolling" | "full";
  setSubViewMode: (mode: "rolling" | "full") => void;
  activeSubIndex: number;
  activeWordIndex: number;
  isCueSpeaking: boolean;
  handleSeekTo: (seconds: number, index: number) => void;
  handleWordClick: (word: string) => void;
  wordLookupData: WordLookupData | null;
  setWordLookupData: (data: WordLookupData | null) => void;
  handleSaveWordToNotebook: () => void;
}

function formatSubTime(seconds: number): string {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function SubtitlesTabPane({
  activeVideo,
  subViewMode,
  setSubViewMode,
  activeSubIndex,
  activeWordIndex,
  isCueSpeaking,
  handleSeekTo,
  handleWordClick,
  wordLookupData,
  setWordLookupData,
  handleSaveWordToNotebook,
}: SubtitlesTabPaneProps) {
  const subItemRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  useEffect(() => {
    const targetEl = subItemRefs.current[activeSubIndex];
    if (subViewMode === "full" && targetEl) {
      const scrollContainer = targetEl.closest(".overflow-y-auto") as HTMLElement | null;
      if (scrollContainer) {
        const containerRect = scrollContainer.getBoundingClientRect();
        const itemRect = targetEl.getBoundingClientRect();
        const relativeTop = itemRect.top - containerRect.top + scrollContainer.scrollTop;
        const desiredScrollTop = Math.max(0, relativeTop - scrollContainer.clientHeight * 0.25);
        scrollContainer.scrollTo({
          top: desiredScrollTop,
          behavior: "smooth",
        });
      }
    }
  }, [activeSubIndex, subViewMode]);

  const hasAiSubtitles = activeVideo.subtitles.some(
    (s) =>
      (typeof s?.id === "string" && s.id.startsWith("ai_")) ||
      Boolean((s as { isAiGenerated?: boolean })?.isAiGenerated)
  );

  return (
    <div className="space-y-2.5">
      {/* Word Lookup Popup Card */}
      <WordLookupCard
        wordLookupData={wordLookupData}
        onSpeakWord={handleWordClick}
        onSaveWord={handleSaveWordToNotebook}
        onClose={() => setWordLookupData(null)}
      />

      {/* Subtitle Mode Switcher Header — Always 1 Single Sleek Line */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800/80 overflow-hidden">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate whitespace-nowrap">
            Chạm câu để phát · Chạm từ để tra
          </span>
          {hasAiSubtitles && (
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 text-[0.6875rem] font-bold shrink-0">
              <Sparkles className="w-3 h-3" />
              <span>AI</span>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSubViewMode(subViewMode === "rolling" ? "full" : "rolling")}
          className="shrink-0 whitespace-nowrap min-h-[2.25rem] sm:min-h-0 px-3 py-1.5 rounded-full bg-surface-input/70 hover:bg-brand-tint border border-theme hover:border-brand-subtle text-sub hover:text-brand-text text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          title={subViewMode === "rolling" ? "Xem toàn bộ phụ đề" : "Chế độ 3 câu"}
        >
          {subViewMode === "rolling" ? (
            <>
              <List className="w-3.5 h-3.5 text-brand-text" />
              <span>Xem Tất Cả</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-brand-text" />
              <span>Chế Độ 3 Câu</span>
            </>
          )}
        </button>
      </div>

      {/* MODE 1: 3-SENTENCE ROLLING VIEWPORT (Unboxed Hairline / Tonal Active Rows) */}
      {subViewMode === "rolling" && (
        <div className="divide-y divide-[var(--xp-border)] relative min-h-[16.25rem]">
          <AnimatePresence mode="popLayout" initial={false}>
            {[activeSubIndex, activeSubIndex + 1, activeSubIndex + 2].map((cueIndex, pos) => {
              const sub = activeVideo.subtitles[cueIndex];
              if (!sub) return null;

              const isFocused = pos === 0;
              const isActiveSpeaking = isFocused && isCueSpeaking;
              const isNext1 = pos === 1;

              return (
                <motion.div
                  key={`${String(sub.id ?? cueIndex)}_${cueIndex}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{
                    opacity: isActiveSpeaking ? 1 : isFocused ? 1 : isNext1 ? 0.85 : 0.65,
                    y: 0,
                  }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
                  onClick={() => handleSeekTo(sub.startTime, cueIndex)}
                  className={`py-3 transition-colors cursor-pointer space-y-1.5 ${
                    isActiveSpeaking
                      ? "bg-brand-tint border-l-2 border-brand pl-3 pr-1.5"
                      : isFocused
                      ? "border-l-2 border-brand-subtle pl-3 pr-1.5"
                      : "pl-3 pr-1.5 border-l-2 border-transparent hover:bg-surface-hover"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                    <span
                      className={`flex items-center gap-1.5 font-semibold ${
                        isFocused
                          ? "text-brand-text"
                          : "text-muted-theme"
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" /> {formatSubTime(sub.startTime)}
                    </span>
                    {isActiveSpeaking && (
                      <Volume2 className="w-3.5 h-3.5 animate-pulse text-brand-text" />
                    )}
                  </div>

                  {/* Natural Flow Karaoke Words Line */}
                  <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0.5 leading-snug">
                    {sub.textEn.split(/\s+/).filter(Boolean).map((word, wordIdx) => {
                      const isKaraokeFocused = isActiveSpeaking && wordIdx === activeWordIndex;
                      const isPastWord = isActiveSpeaking && wordIdx < activeWordIndex;

                      return (
                        <button
                          key={`${String(sub.id ?? cueIndex)}_w_${wordIdx}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleWordClick(word);
                          }}
                          className={`px-0.5 py-0.5 rounded text-xs sm:text-[0.84375rem] transition-colors cursor-pointer font-sans ${
                            isKaraokeFocused
                              ? "bg-amber-300/95 text-slate-950 font-bold"
                              : isPastWord
                              ? "text-brand-text font-semibold"
                              : "text-main font-semibold hover:bg-brand-tint hover:text-brand-text"
                          }`}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-xs sm:text-[0.8125rem] text-sub leading-relaxed">
                    {sub.textVn}
                  </p>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* MODE 2: FULL SUBTITLE LIST VIEW */}
      {subViewMode === "full" && (
        <div className="divide-y divide-[var(--xp-border)]">
          {activeVideo.subtitles.map((sub, i) => {
            const isCardSelected = activeSubIndex === i;
            const isCardSpeaking = isCardSelected && isCueSpeaking;

            return (
              <div
                key={`${String(sub.id ?? i)}_${i}`}
                ref={(el) => {
                  subItemRefs.current[i] = el;
                }}
                onClick={() => handleSeekTo(sub.startTime, i)}
                className={`py-2.5 transition-colors cursor-pointer space-y-1.5 ${
                  isCardSpeaking
                    ? "bg-brand-tint border-l-2 border-brand pl-3 pr-1.5"
                    : isCardSelected
                    ? "border-l-2 border-brand-subtle pl-3 pr-1.5"
                    : "pl-3 pr-1.5 border-l-2 border-transparent hover:bg-surface-hover"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                  <span
                    className={`flex items-center gap-1.5 font-semibold ${
                      isCardSelected
                        ? "text-brand-text"
                        : "text-muted-theme"
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" /> {formatSubTime(sub.startTime)}
                  </span>
                  {isCardSpeaking && (
                    <Volume2 className="w-3.5 h-3.5 animate-pulse text-brand-text" />
                  )}
                </div>

                <div className="flex flex-wrap items-baseline gap-x-1 gap-y-0.5 leading-snug">
                  {sub.textEn.split(/\s+/).filter(Boolean).map((w, idx) => {
                    const isKaraokeFocused = isCardSpeaking && idx === activeWordIndex;
                    const isPastWord = isCardSpeaking && idx < activeWordIndex;

                    return (
                      <button
                        key={`${String(sub.id ?? i)}_full_w_${idx}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleWordClick(w);
                        }}
                        className={`px-0.5 py-0.5 rounded text-xs sm:text-[0.84375rem] font-sans transition-colors cursor-pointer ${
                          isKaraokeFocused
                            ? "bg-amber-300/95 text-slate-950 font-bold"
                            : isPastWord
                            ? "text-brand-text font-semibold"
                            : "hover:bg-brand-tint hover:text-brand-text text-main font-semibold"
                        }`}
                      >
                        {w}
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs sm:text-[0.8125rem] text-sub leading-relaxed">
                  {sub.textVn}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
