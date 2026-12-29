"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RotateCcw,
  Check,
  ChevronRight,
  Sparkles,
  Volume2,
  ListOrdered,
  RefreshCw,
  Clock,
  BookOpen,
  ArrowRight,
  Headphones,
  Play,
} from "lucide-react";

import { LessonCoverImage } from "@/shared/components/feedback/LessonCoverImage";
import { RecommendationCardsSkeleton, TranscriptSentencesSkeleton } from "./LoadingSkeletons";
import type { TranscriptSentence } from "../utils/listeningParser";
import {
  extractDistinctDialogueSpeakers,
  normalizeDialogueSpeakerName,
} from "../utils/dialogueSpeakers";

export interface KeyVocabItem {
  word: string;
  ipa?: string;
  pos?: string;
  meaning?: string;
  vietnamese?: string;
  detailMeaning?: string;
  collocations?: string[];
  englishDef?: string;
  example?: string;
}

export interface GrammarNoteItem {
  title?: string;
  explanation?: string;
  example?: string;
  sentenceId?: string | number;
}

export function formatSentenceTimestamp(seconds?: number): string {
  if (typeof seconds !== "number" || isNaN(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatLevelBadge(level?: string): string {
  if (!level) return "B1";
  const upper = level.trim().toUpperCase();
  if (upper.includes("INTERMEDIATE") || upper === "B1-B2" || upper === "B1") return "B1";
  if (upper === "B2") return "B2";
  if (upper.includes("BEGINNER") || upper.includes("EASY") || upper === "A1-A2" || upper === "A1") return "A1";
  if (upper === "A2") return "A2";
  if (upper.includes("ADVANCED") || upper.includes("HARD") || upper === "C1-C2" || upper === "C1") return "C1";
  if (upper === "C2") return "C2";
  return level.length > 5 ? level.slice(0, 4) : level;
}

interface InteractiveTranscriptSidebarProps {
  transcript: TranscriptSentence[];
  currentIndex: number;
  completedSentences: { [idx: number]: boolean };
  onSelectSentence: (idx: number) => void;
  onReplaySentence?: (idx: number) => void;
  onNextSentence?: () => void;
  onResetProgress?: () => void;
  keyVocabularies?: KeyVocabItem[];
  grammarNotes?: GrammarNoteItem[];
  onWordClick?: (word: string) => void;
  isPlaying?: boolean;
  className?: string;
  recommendedLessons?: any[];
  completedLessonIds?: (string | number)[];
  onSelectLesson?: (lessonId: string | number) => void;
  onShuffleRecommendations?: () => void;
  isLoadingRecommendations?: boolean;
  isLoadingSentences?: boolean;
  sentenceScores?: { [idx: number]: number };
  secondaryCompletedSentences?: { [idx: number]: boolean };
  showTimestamps?: boolean;
  showProgressHeader?: boolean;
  practiceMode?: "listening" | "dictation" | "shadowing";
  initialShowAllTexts?: boolean;
}

function InteractiveTranscriptSidebarComponent({
  transcript = [],
  currentIndex = 0,
  completedSentences = {},
  secondaryCompletedSentences,
  sentenceScores,
  onSelectSentence,
  onReplaySentence,
  onNextSentence,
  onResetProgress,
  keyVocabularies = [],
  grammarNotes = [],
  onWordClick,
  isPlaying = false,
  className = "",
  recommendedLessons = [],
  completedLessonIds = [],
  onSelectLesson,
  onShuffleRecommendations,
  isLoadingRecommendations = false,
  isLoadingSentences = false,
  showTimestamps = false,
  showProgressHeader = true,
  practiceMode = "listening",
  initialShowAllTexts = false,
}: InteractiveTranscriptSidebarProps) {
  // Tabs: "transcript" (Phụ đề) vs "vocab" (Từ vựng & Ngữ pháp) vs "tips" (Gợi ý bài học)
  const [activeTab, setActiveTab] = useState<"transcript" | "vocab" | "tips">("transcript");
  const distinctSpeakers = React.useMemo(
    () => extractDistinctDialogueSpeakers(transcript),
    [transcript]
  );
  const isDialogue = distinctSpeakers.length >= 2;
  const renderSpeakerTag = (speaker?: string | null) => {
    if (!isDialogue) return null;
    const cleanSpeaker = normalizeDialogueSpeakerName(speaker);
    if (!cleanSpeaker) return null;
    const speakerIdx = distinctSpeakers.indexOf(cleanSpeaker);
    const toneClass =
      speakerIdx === 0
        ? "bg-brand-tint text-brand-text border-brand/20"
        : speakerIdx === 1
          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
          : "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20";
    return (
      <span
        className={`px-1.5 py-0.5 rounded-md border text-[0.65625rem] font-bold font-sans ${toneClass}`}
      >
        {cleanSpeaker}
      </span>
    );
  };
  const [showAllTexts, setShowAllTexts] = useState<boolean>(() => {
    if (typeof initialShowAllTexts === "boolean") {
      return initialShowAllTexts;
    }
    return false;
  });

  // Khi showProgressHeader = false (như ở chế độ Đọc hiểu video không có header tiến độ), luôn luôn hiện đầy đủ câu và phụ đề dịch
  const effectiveShowAllTexts = !showProgressHeader ? true : showAllTexts;
  const [playingWord, setPlayingWord] = useState<string | null>(null);

  const handleToggleShowAllTexts = () => {
    setShowAllTexts((prev) => !prev);
  };

  const sentenceRefs = useRef<{ [idx: number]: HTMLDivElement | null }>({});

  const totalCount = transcript.length;
  const completedCount = Object.values(completedSentences).filter(Boolean).length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Tự động cuộn danh sách phụ đề nội bộ đến câu đang học (cách ly hoàn toàn với thanh cuộn trang chính)
  useEffect(() => {
    if (activeTab === "transcript" && sentenceRefs.current[currentIndex]) {
      const el = sentenceRefs.current[currentIndex];
      const scrollParent = el?.closest(".overflow-y-auto");
      if (el && scrollParent) {
        const parentTop = scrollParent.getBoundingClientRect().top;
        const elTop = el.getBoundingClientRect().top;
        const currentScroll = scrollParent.scrollTop;
        const targetScroll = currentScroll + (elTop - parentTop) - 24;
        const safeTop = Math.max(0, targetScroll);
        if (typeof scrollParent.scrollTo === "function") {
          scrollParent.scrollTo({ top: safeTop, behavior: "smooth" });
        } else {
          scrollParent.scrollTop = safeTop;
        }
      }
    }
  }, [currentIndex, activeTab]);

  return (
    <div
      className={`w-full h-full bg-transparent flex flex-col overflow-hidden font-sans ${className}`}
    >
      {/* 1. TOP TABS: PHỤ ĐỀ vs TỪ VỰNG vs GỢI Ý BÀI HỌC (Dashboard Underline Tab Grammar) */}
      <div className="flex items-center border-b border-theme px-5 pt-2.5 gap-5 sm:gap-6 shrink-0 overflow-x-auto hide-scrollbar">
        {/* Tab 1: Phụ đề */}
        <button
          type="button"
          onClick={() => setActiveTab("transcript")}
          className={`min-h-[44px] sm:min-h-0 pt-1 pb-2.5 text-sm flex items-center gap-2 cursor-pointer select-none transition-colors border-b-2 -mb-px shrink-0 ${
            activeTab === "transcript"
              ? "border-brand text-brand-text font-extrabold"
              : "border-transparent font-semibold text-sub hover:text-main"
          }`}
        >
          <ListOrdered className="w-4 h-4 shrink-0" />
          <span>Phụ đề</span>
        </button>

        {/* Tab 2: Từ vựng */}
        <button
          type="button"
          onClick={() => setActiveTab("vocab")}
          className={`min-h-[44px] sm:min-h-0 pt-1 pb-2.5 text-sm flex items-center gap-1.5 cursor-pointer select-none transition-colors border-b-2 -mb-px shrink-0 ${
            activeTab === "vocab"
              ? "border-brand text-brand-text font-extrabold"
              : "border-transparent font-semibold text-sub hover:text-main"
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>Từ vựng</span>
          {keyVocabularies.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[0.65625rem] font-mono font-bold bg-surface-hover text-sub tabular-nums">
              {keyVocabularies.length}
            </span>
          )}
        </button>

        {/* Tab 3: Gợi ý bài học */}
        <button
          type="button"
          onClick={() => setActiveTab("tips")}
          className={`min-h-[44px] sm:min-h-0 pt-1 pb-2.5 text-sm flex items-center gap-2 cursor-pointer select-none transition-colors border-b-2 -mb-px shrink-0 ${
            activeTab === "tips"
              ? "border-brand text-brand-text font-extrabold"
              : "border-transparent font-semibold text-sub hover:text-main"
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500 stroke-[2]" />
          <span>Gợi ý bài học</span>
        </button>
      </div>

      {/* 2. TAB BODY TRANSITION */}
      <AnimatePresence mode="wait">
        {activeTab === "transcript" ? (
          <motion.div
            key="transcript-tab-content"
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex-1 flex flex-col min-h-0"
          >
          {/* Header Tiến độ & Đặt lại tiến độ / Toggle Hiện (chỉ hiển thị khi showProgressHeader = true) */}
          {showProgressHeader && (
            <div className="space-y-2 px-5 pt-3.5 pb-3 border-b border-theme shrink-0">
              {/* Dòng 1: [ 1/14 ] bên trái, [ ↺ Đặt lại tiến độ   Hiện câu ] bên phải */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xl sm:text-2xl font-extrabold font-mono tracking-tight text-main leading-none block tabular-nums">
                    {completedCount}/{totalCount}
                  </span>
                  <span className="text-xs font-medium text-sub block mt-1">
                    Tiến độ
                  </span>
                </div>

                <div className="flex items-center gap-3.5 text-xs text-sub pt-0.5">
                  {onResetProgress && (
                    <button
                      type="button"
                      onClick={onResetProgress}
                      className="flex items-center gap-1.5 text-sub hover:text-main transition-colors cursor-pointer font-semibold"
                      title="Đặt lại tiến độ bài học này"
                    >
                      <RotateCcw className="w-3.5 h-3.5 stroke-[2]" />
                      <span>Đặt lại tiến độ</span>
                    </button>
                  )}

                  <div
                    className="flex items-center gap-2 select-none"
                    title={showAllTexts ? "Đang hiện câu (Nhấp để ẩn thành •)" : "Hiện toàn bộ văn bản câu trong bài"}
                  >
                    <span className="font-semibold text-main">Hiện câu</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={showAllTexts}
                      aria-label={
                        showAllTexts
                          ? "Ẩn toàn bộ văn bản câu"
                          : "Hiện toàn bộ văn bản câu"
                      }
                      onClick={handleToggleShowAllTexts}
                      className={`w-8.5 h-4.5 rounded-full p-0.5 transition-colors duration-200 ease-in-out flex items-center cursor-pointer ${
                        showAllTexts
                          ? "bg-brand justify-end"
                          : "bg-surface-hover border border-theme justify-start"
                      }`}
                    >
                      <motion.div
                        layout
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className="w-3.5 h-3.5 rounded-full bg-white shadow-2xs"
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Dòng 2: Thanh tiến độ Dashboard Brand */}
              <div className="h-1.5 w-full bg-surface-hover rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="h-full bg-brand rounded-full"
                />
              </div>
            </div>
          )}

          {/* DANH SÁCH CÁC CÂU TRONG BÀI — UNBOXED HAIRLINE-DIVIDED FLOW MATCHING DASHBOARD */}
          <div className="flex-1 overflow-y-auto hide-scrollbar divide-y divide-[var(--xp-border)] pb-24">
            {isLoadingSentences ? (
              <TranscriptSentencesSkeleton count={transcript.length || 6} />
            ) : (
              transcript.map((sentence, idx) => {
                const isCurrent = idx === currentIndex;
                const isCompleted = !!completedSentences[idx];
                const isSecondaryDone = !!secondaryCompletedSentences?.[idx];

                const viTranslation = (
                  sentence.translation ||
                  sentence.vietnamese ||
                  (sentence as any).translationVi ||
                  ""
                ).trim();
                const cleanTranslation = viTranslation
                  ? viTranslation.replace(/^(?:Việt|viet|vi|vn|Vietnamese|tiếng việt)?\s*:\s*/i, "").trim()
                  : "";

                const hasTimestamps = typeof sentence.startTime === "number";
                const timeText = hasTimestamps
                  ? `${formatSentenceTimestamp(sentence.startTime)} - ${formatSentenceTimestamp(sentence.endTime)}`
                  : null;

                // 1. DÒNG CÂU ĐANG HỌC (isCurrent — Unboxed Left-Border Accent Row)
                if (isCurrent) {
                  return (
                    <motion.div
                      key={sentence.id || idx}
                      data-sentence-index={idx}
                      ref={(el) => {
                        sentenceRefs.current[idx] = el;
                      }}
                      initial={{ opacity: 0.9 }}
                      animate={{ opacity: 1 }}
                      className={`px-5 py-3.5 border-l-[3px] space-y-2 transition-colors select-none ${
                        isCompleted
                          ? "bg-emerald-500/8 dark:bg-emerald-950/25 border-l-emerald-500"
                          : "bg-brand-tint/70 border-l-[var(--color-primary)]"
                      }`}
                    >
                      {/* Header: [ (✓ / 🎧) #idx [00:00 - 00:16] • Đang học ] bên trái, [ ↺ > ] bên phải */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          {isCompleted ? (
                            <div className="w-5.5 h-5.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                              <Headphones className="w-3 h-3 stroke-[2.2]" />
                            </div>
                          ) : (
                            <div className="w-5.5 h-5.5 rounded-full border-2 border-brand flex items-center justify-center text-brand-text shrink-0 bg-brand-tint">
                              <Headphones className="w-3 h-3 stroke-[2.2]" />
                            </div>
                          )}

                          {/* Số thứ tự câu #idx */}
                          <span
                            className={`text-sm font-mono font-bold ${
                              isCompleted
                                ? "text-emerald-700 dark:text-emerald-300"
                                : "text-main"
                            }`}
                          >
                            #{idx + 1}
                          </span>
                          {renderSpeakerTag(sentence.speaker)}

                          {/* Huy hiệu thời gian Timestamp */}
                          {showTimestamps && timeText && (
                            <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem] font-medium text-sub">
                              <Clock className="w-3 h-3 text-muted-theme shrink-0" />
                              <span>{timeText}</span>
                            </span>
                          )}

                          {/* Trạng thái câu unboxed inline */}
                          <span className="text-muted-theme">·</span>
                          {sentenceScores && sentenceScores[idx] !== undefined ? (
                            <span
                              className={`text-[0.6875rem] font-bold font-sans ${
                                sentenceScores[idx] >= 80
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-rose-600 dark:text-rose-400"
                              }`}
                            >
                              {sentenceScores[idx] >= 80
                                ? `Đã đạt · ${sentenceScores[idx]}đ`
                                : `Chưa đạt · ${sentenceScores[idx]}đ`}
                            </span>
                          ) : isCompleted ? (
                            <span className="text-[0.6875rem] font-bold font-sans text-emerald-600 dark:text-emerald-400">
                              {practiceMode === "shadowing" ? "Đã đạt" : "Đã chép đúng"}
                            </span>
                          ) : (
                            <span className="text-[0.6875rem] font-bold font-sans text-brand-text">
                              Đang học
                            </span>
                          )}
                          {isSecondaryDone && (
                            <span className="text-[0.65625rem] font-semibold font-sans text-sub px-1.5 py-0.5 rounded-md bg-surface-hover">
                              {practiceMode === "shadowing" ? "✓ Dictation" : "🎙️ Shadowing"}
                            </span>
                          )}
                        </div>

                        {/* Nút hành động góc phải */}
                        <div
                          className={`flex items-center gap-1 shrink-0 ${
                            isCompleted
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-muted-theme"
                          }`}
                        >
                          {onReplaySentence && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onReplaySentence(idx);
                              }}
                              className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
                                isCompleted
                                  ? "hover:text-emerald-950 dark:hover:text-white hover:bg-emerald-500/15"
                                  : "hover:text-brand-text hover:bg-surface"
                              }`}
                              title="Nghe lại câu này"
                              aria-label={`Nghe lại câu ${idx + 1}`}
                            >
                              <RotateCcw className="w-3.5 h-3.5 stroke-[2]" />
                            </button>
                          )}
                          <div
                            className={`p-0.5 ${
                              isCompleted
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-brand-text"
                            }`}
                          >
                            <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                          </div>
                        </div>
                      </div>

                      {/* Nội dung câu */}
                      {isCompleted || effectiveShowAllTexts ? (
                        <>
                          <p
                            lang="en"
                            className="text-sm font-semibold text-main leading-relaxed pt-0.5 break-words"
                          >
                            {sentence.text}
                          </p>

                          {cleanTranslation && (
                            <div className="pl-3.5 pr-2 py-1.5 border-l-2 border-brand/65 text-xs sm:text-[0.8125rem] text-sub font-medium leading-relaxed break-words">
                              {cleanTranslation}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="pt-0.5 select-none">
                          <div className="text-muted-theme/60 text-xs font-mono tracking-widest leading-loose">
                            {sentence.text
                              .split(" ")
                              .map((word, wIdx) => (
                                <span key={wIdx} className="mr-1.5 inline-block">
                                  {"•".repeat(Math.max(2, Math.min(8, word.length)))}
                                </span>
                              ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                }

                // 2. DÒNG CÂU ĐÃ HOÀN THÀNH (Unboxed Flush Row)
                if (isCompleted) {
                  return (
                    <div
                      key={sentence.id || idx}
                      data-sentence-index={idx}
                      ref={(el) => {
                        sentenceRefs.current[idx] = el;
                      }}
                      onClick={() => onSelectSentence(idx)}
                      className="px-5 py-3.5 border-l-[3px] border-l-transparent hover:border-l-emerald-500/60 hover:bg-emerald-500/5 space-y-1.5 cursor-pointer transition-colors select-none"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="w-5.5 h-5.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Headphones className="w-3 h-3 stroke-[2.2]" />
                          </div>
                          <span className="text-sm font-mono font-semibold text-main">
                            #{idx + 1}
                          </span>
                          {renderSpeakerTag(sentence.speaker)}

                          {showTimestamps && timeText && (
                            <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem] font-medium text-sub">
                              <Clock className="w-3 h-3 text-muted-theme shrink-0" />
                              <span>{timeText}</span>
                            </span>
                          )}

                          {sentenceScores && sentenceScores[idx] !== undefined ? (
                            <span
                              className={`text-[0.6875rem] font-sans font-bold ${
                                sentenceScores[idx] >= 80
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-rose-600 dark:text-rose-400"
                              }`}
                            >
                              · {sentenceScores[idx] >= 80
                                ? `Đã đạt ${sentenceScores[idx]}đ`
                                : `Chưa đạt ${sentenceScores[idx]}đ`}
                            </span>
                          ) : (
                            practiceMode === "shadowing" && (
                              <span className="text-[0.6875rem] font-sans font-bold text-emerald-600 dark:text-emerald-400">
                                · Đã đạt
                              </span>
                            )
                          )}
                        </div>

                        <div className="flex items-center gap-1 text-muted-theme shrink-0">
                          {onReplaySentence && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onReplaySentence(idx);
                              }}
                              className="p-1.5 rounded-xl hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                              title="Nghe lại câu này"
                              aria-label={`Nghe lại câu ${idx + 1}`}
                            >
                              <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" />
                            </button>
                          )}
                          <div className="p-0.5">
                            <ChevronRight className="w-4 h-4 stroke-[1.75]" />
                          </div>
                        </div>
                      </div>

                      <p
                        lang="en"
                        className="text-sm font-normal text-main leading-relaxed pt-0.5 break-words"
                      >
                        {sentence.text}
                      </p>

                      {cleanTranslation && (
                        <div className="pl-3.5 pr-2 py-1.5 border-l-2 border-brand/65 text-xs sm:text-[0.8125rem] text-sub font-medium leading-relaxed break-words">
                          {cleanTranslation}
                        </div>
                      )}
                    </div>
                  );
                }

                // 3. DÒNG CÂU CHƯA HỌC / PENDING (Unboxed Flush Row)
                return (
                  <div
                    key={sentence.id || idx}
                    data-sentence-index={idx}
                    ref={(el) => {
                      sentenceRefs.current[idx] = el;
                    }}
                    onClick={() => onSelectSentence(idx)}
                    className="px-5 py-3.5 border-l-[3px] border-l-transparent hover:bg-surface-hover space-y-2 cursor-pointer group transition-colors select-none"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {sentenceScores && sentenceScores[idx] !== undefined && sentenceScores[idx] < 80 ? (
                          <div className="w-5.5 h-5.5 rounded-full border-2 border-rose-400 dark:border-rose-500 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 text-[0.625rem] font-black">
                            ✕
                          </div>
                        ) : (
                          <div className="w-5.5 h-5.5 rounded-full border-2 border-theme-strong group-hover:border-brand transition-colors shrink-0" />
                        )}

                        <span className="text-sm font-mono font-semibold text-sub group-hover:text-main transition-colors">
                          #{idx + 1}
                        </span>
                        {renderSpeakerTag(sentence.speaker)}

                        {showTimestamps && timeText && (
                          <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem] font-medium text-sub">
                            <Clock className="w-3 h-3 text-muted-theme shrink-0" />
                            <span>{timeText}</span>
                          </span>
                        )}

                        {sentenceScores && sentenceScores[idx] !== undefined && sentenceScores[idx] < 80 && (
                          <span className="text-[0.6875rem] font-sans font-bold text-rose-600 dark:text-rose-400">
                            · Chưa đạt {sentenceScores[idx]}đ
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onReplaySentence) {
                              onReplaySentence(idx);
                            } else {
                              onSelectSentence(idx);
                            }
                          }}
                          className="p-1.5 rounded-xl text-muted-theme hover:text-brand-text hover:bg-surface transition-colors cursor-pointer"
                          title="Nghe câu này"
                          aria-label={`Nghe câu ${idx + 1}`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    </div>

                    <div>
                      {effectiveShowAllTexts ? (
                        <p
                          lang="en"
                          className="text-sm text-main font-medium leading-relaxed break-words"
                        >
                          {sentence.text}
                        </p>
                      ) : (
                        <div className="text-muted-theme/60 text-xs font-mono tracking-widest leading-loose select-none">
                          {sentence.text
                            .split(" ")
                            .map((word, wIdx) => (
                              <span key={wIdx} className="mr-1.5 inline-block">
                                {"•".repeat(Math.max(2, Math.min(8, word.length)))}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>

                    {cleanTranslation && effectiveShowAllTexts && (
                      <div className="pl-3.5 pr-2 py-1.5 border-l-2 border-brand/65 text-xs sm:text-[0.8125rem] text-sub font-medium leading-relaxed break-words">
                        {cleanTranslation}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      ) : activeTab === "vocab" ? (
        /* TAB TỪ VỰNG & GHI CHÚ NGỮ PHÁP */
        <motion.div
          key="vocab-tab-content"
          initial={{ opacity: 0, x: 6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -6 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="flex-1 flex flex-col min-h-0 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 px-5 pt-3 pb-2.5 border-b border-theme shrink-0">
            <div className="flex items-center gap-2 text-xs sm:text-[0.8125rem] font-bold text-main min-w-0">
              <BookOpen className="w-4 h-4 text-brand-text shrink-0" />
              <span className="truncate">Từ vựng &amp; Ngữ pháp trọng tâm</span>
            </div>
            <span className="text-xs font-mono font-semibold text-sub tabular-nums shrink-0">
              {keyVocabularies.length} từ
            </span>
          </div>

          <div className="flex-1 overflow-y-auto hide-scrollbar divide-y divide-[var(--xp-border)] pb-24">
            {keyVocabularies.length === 0 && (!grammarNotes || grammarNotes.length === 0) ? (
              <div className="p-8 text-center text-muted-theme text-xs font-medium space-y-2">
                <BookOpen className="w-8 h-8 opacity-40 mx-auto" />
                <p>Bài học này chưa có thẻ từ vựng đính kèm.</p>
              </div>
            ) : (
              <>
                {keyVocabularies.map((item, vIdx) => {
                  const meaningText = (item.meaning || item.vietnamese || "").trim();
                  const isActiveWord = playingWord === item.word;
                  return (
                    <div
                      key={`${item.word}-${vIdx}`}
                      className="px-5 py-3.5 space-y-1.5 hover:bg-surface-hover/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap min-w-0">
                          <span lang="en" className="text-sm font-extrabold text-main">
                            {item.word}
                          </span>
                          {item.pos && (
                            <span className="px-1.5 py-0.5 rounded-md bg-surface-hover border border-theme text-[0.65625rem] font-semibold text-sub">
                              {item.pos}
                            </span>
                          )}
                          {item.ipa && (
                            <span className="text-xs font-mono text-sub">{item.ipa}</span>
                          )}
                        </div>

                        {onWordClick && (
                          <button
                            type="button"
                            onClick={() => {
                              setPlayingWord(item.word);
                              onWordClick(item.word);
                              window.setTimeout(() => setPlayingWord(null), 900);
                            }}
                            className={`p-1.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                              isActiveWord
                                ? "bg-brand-tint border-brand/40 text-brand-text"
                                : "bg-surface-input border-theme text-sub hover:text-brand-text hover:bg-surface"
                            }`}
                            title={`Tra và nghe phát âm "${item.word}"`}
                            aria-label={`Tra từ ${item.word}`}
                          >
                            <Volume2 className="w-3.5 h-3.5 stroke-[2]" />
                          </button>
                        )}
                      </div>

                      {meaningText && (
                        <p className="text-xs sm:text-[0.8125rem] font-semibold text-main leading-relaxed">
                          {meaningText}
                        </p>
                      )}

                      {(item.detailMeaning || item.englishDef)?.trim() && (
                        <p className="text-[11px] sm:text-xs text-sub leading-relaxed">
                          {(item.detailMeaning || item.englishDef)?.trim()}
                        </p>
                      )}

                      {Array.isArray(item.collocations) && item.collocations.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {item.collocations.map((colloc, cIdx) => (
                            <button
                              key={`${colloc}-${cIdx}`}
                              type="button"
                              onClick={() => onWordClick?.(colloc)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-hover/80 border border-theme text-[11px] font-medium text-brand-text hover:border-brand/50 transition-colors cursor-pointer"
                              title={`Nghe cụm "${colloc}"`}
                              aria-label={`Nghe cụm ${colloc}`}
                            >
                              <Volume2 className="w-2.5 h-2.5 shrink-0 opacity-75" />
                              <span>{colloc}</span>
                            </button>
                          ))}
                        </div>
                      )}

                      {item.example && (
                        <p
                          lang="en"
                          className="pl-3 py-0.5 border-l-2 border-brand/45 text-xs text-sub font-medium italic leading-relaxed"
                        >
                          {item.example}
                        </p>
                      )}
                    </div>
                  );
                })}

                {grammarNotes && grammarNotes.length > 0 && (
                  <div className="px-5 py-4 space-y-3 bg-surface-hover/25">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-text">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Ghi chú ngữ pháp ({grammarNotes.length})</span>
                    </div>
                    <div className="space-y-3">
                      {grammarNotes.map((note, nIdx) => (
                        <div
                          key={nIdx}
                          className="p-3 rounded-xl bg-surface border border-theme space-y-1"
                        >
                          {note.title && (
                            <p className="text-xs sm:text-[0.8125rem] font-bold text-main">
                              {note.title}
                            </p>
                          )}
                          {note.explanation && (
                            <p className="text-xs text-sub leading-relaxed">{note.explanation}</p>
                          )}
                          {note.example && (
                            <p lang="en" className="text-xs text-brand-text font-medium italic pt-0.5">
                              E.g., {note.example}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      ) : (
        /* 3. TAB 3: CHUYÊN BIỆT GỢI Ý BÀI HỌC */
        <motion.div
          key="tips-tab-content"
          initial={{ opacity: 0, x: 6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -6 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="flex-1 flex flex-col min-h-0 overflow-hidden"
        >
          {/* Header gợi ý bài học */}
          <div className="flex items-center justify-between gap-2 px-5 pt-3 pb-2.5 border-b border-theme shrink-0">
            <div className="flex items-center gap-2 text-xs sm:text-[0.8125rem] font-bold text-main min-w-0">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="truncate">Bài học đề xuất</span>
            </div>

            {onShuffleRecommendations && (
              <button
                type="button"
                onClick={onShuffleRecommendations}
                className="inline-flex items-center gap-1.5 h-8 sm:h-7 px-3 rounded-full bg-surface-input hover:bg-surface border border-theme hover:border-theme-strong text-main text-xs font-semibold transition-colors cursor-pointer active:scale-95 shrink-0"
                title="Đổi danh sách gợi ý ngẫu nhiên"
              >
                <RefreshCw className="w-3 h-3 text-brand-text stroke-[2.2]" aria-hidden="true" />
                <span>Đổi gợi ý</span>
              </button>
            )}
          </div>

          {/* Danh sách bài học đề xuất Unboxed Hairline-Divided (Matching Dashboard) */}
          <div className="flex-1 overflow-y-auto hide-scrollbar divide-y divide-[var(--xp-border)] pb-20">
            {isLoadingRecommendations ? (
              <div className="p-4">
                <RecommendationCardsSkeleton count={3} />
              </div>
            ) : recommendedLessons && recommendedLessons.length > 0 ? (
              recommendedLessons.map((lesson) => {
                const isLessonCompleted =
                  completedLessonIds.includes(lesson.id) ||
                  completedLessonIds.includes(String(lesson.id));

                return (
                  <button
                    type="button"
                    key={lesson.id}
                    onClick={() => onSelectLesson && onSelectLesson(lesson.id)}
                    className="w-full text-left px-5 py-3.5 hover:bg-surface-hover transition-colors cursor-pointer group select-none flex gap-3.5 items-center min-h-[5.75rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-primary-ring)]"
                  >
                    {/* 1. Ảnh bìa bài học (LessonCoverImage) kích thước tỷ lệ 4:3 */}
                    <div className="w-[6rem] sm:w-[6.5rem] h-[4.375rem] sm:h-[4.625rem] shrink-0 rounded-xl overflow-hidden relative bg-surface-hover border border-theme">
                      <LessonCoverImage
                        lesson={lesson}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        showBadge={false}
                      />

                      <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full text-[0.625rem] font-sans font-bold uppercase tracking-wide bg-slate-900/80 text-white backdrop-blur-xs z-20">
                        {formatLevelBadge(lesson.level)}
                      </span>
                    </div>

                    {/* 2. Cột thông tin chi tiết bài học bên phải */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-brand-text truncate">
                          {lesson.category || "Giao tiếp"}
                        </span>

                        {isLessonCompleted && (
                          <span className="inline-flex items-center gap-1 text-[0.6875rem] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>Đã học</span>
                          </span>
                        )}
                      </div>

                      <h4 className="text-[0.84375rem] font-bold text-main group-hover:text-brand-text transition-colors line-clamp-2 leading-[1.35]">
                        {lesson.title}
                      </h4>

                      <div className="flex items-center justify-between gap-2 pt-0.5 text-xs font-sans">
                        <div className="flex items-center gap-2 tabular-nums text-sub font-medium min-w-0">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 stroke-[2]" />
                            <span>{lesson.duration || "3:00"}</span>
                          </span>
                          <span className="text-muted-theme">·</span>
                          <span className="flex items-center gap-1">
                            <Headphones className="w-3 h-3 stroke-[2]" />
                            <span>{lesson.totalSentences || lesson.segmentCount || lesson.transcript?.length || 10} câu</span>
                          </span>
                        </div>

                        {/* Nút Học pill bo tròn có viền */}
                        <div className="h-7 px-3 rounded-full bg-surface-input text-brand-text border border-theme text-xs font-semibold inline-flex items-center gap-1 group-hover:bg-brand group-hover:text-[var(--color-primary-contrast)] group-hover:border-brand transition-colors shrink-0">
                          <span>Học</span>
                          <ArrowRight className="w-3 h-3 stroke-[2.2] group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center text-muted-theme text-xs font-medium space-y-2">
                <BookOpen className="w-8 h-8 opacity-40 mx-auto" />
                <p>Không có bài học gợi ý nào khác.</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
}

export const InteractiveTranscriptSidebar = React.memo(InteractiveTranscriptSidebarComponent);
