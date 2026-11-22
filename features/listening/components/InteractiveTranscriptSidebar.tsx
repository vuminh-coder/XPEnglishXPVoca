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

export interface KeyVocabItem {
  word: string;
  ipa?: string;
  meaning?: string;
  example?: string;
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
  showTimestamps?: boolean;
  showProgressHeader?: boolean;
  practiceMode?: "listening" | "shadowing";
  initialShowAllTexts?: boolean;
}

function InteractiveTranscriptSidebarComponent({
  transcript = [],
  currentIndex = 0,
  completedSentences = {},
  sentenceScores,
  onSelectSentence,
  onReplaySentence,
  onNextSentence,
  onResetProgress,
  keyVocabularies = [],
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
  // Tabs: "transcript" (Phụ đề) vs "tips" (Gợi ý bài học)
  const [activeTab, setActiveTab] = useState<"transcript" | "tips">("transcript");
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
        scrollParent.scrollTo({ top: Math.max(0, targetScroll), behavior: "smooth" });
      }
    }
  }, [currentIndex, activeTab]);

  return (
    <div
      className={`w-full h-full bg-transparent flex flex-col overflow-hidden font-sans ${className}`}
    >
      {/* 1. TOP TABS: PHỤ ĐỀ vs GỢI Ý BÀI HỌC (Dashboard Underline Tab Grammar) */}
      <div className="flex items-center border-b border-slate-200/80 dark:border-slate-800/80 px-5 pt-2.5 gap-6 sm:gap-7 shrink-0">
        {/* Tab 1: Phụ đề */}
        <button
          type="button"
          onClick={() => setActiveTab("transcript")}
          className={`pb-2.5 text-sm flex items-center gap-2 cursor-pointer select-none transition-colors border-b-2 -mb-px ${
            activeTab === "transcript"
              ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
              : "border-transparent font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          }`}
        >
          <ListOrdered className="w-4 h-4 shrink-0" />
          <span>Phụ đề</span>
        </button>

        {/* Tab 2: Gợi ý bài học */}
        <button
          type="button"
          onClick={() => setActiveTab("tips")}
          className={`pb-2.5 text-sm flex items-center gap-2 cursor-pointer select-none transition-colors border-b-2 -mb-px ${
            activeTab === "tips"
              ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400 font-extrabold"
              : "border-transparent font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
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
            <div className="space-y-2 px-5 pt-3.5 pb-3 border-b border-slate-200/75 dark:border-slate-800/80 shrink-0">
              {/* Dòng 1: [ 1/14 ] bên trái, [ ↺ Đặt lại tiến độ   Hiện câu ] bên phải */}
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xl sm:text-2xl font-extrabold font-mono tracking-tight text-slate-900 dark:text-white leading-none block tabular-nums">
                    {completedCount}/{totalCount}
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block mt-1">
                    Tiến độ
                  </span>
                </div>

                <div className="flex items-center gap-3.5 text-xs text-slate-600 dark:text-slate-400 pt-0.5">
                  {onResetProgress && (
                    <button
                      type="button"
                      onClick={onResetProgress}
                      className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer font-semibold"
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
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Hiện câu</span>
                    <button
                      type="button"
                      onClick={handleToggleShowAllTexts}
                      className={`w-8.5 h-4.5 rounded-full p-0.5 transition-colors duration-200 ease-in-out flex items-center cursor-pointer ${
                        showAllTexts
                          ? "bg-[#0059bb] dark:bg-sky-500 justify-end"
                          : "bg-slate-200 dark:bg-slate-700 justify-start"
                      }`}
                    >
                      <motion.div
                        layout
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className="w-3.5 h-3.5 rounded-full bg-white"
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Dòng 2: Thanh tiến độ Dashboard Royal Blue */}
              <div className="h-1.5 w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="h-full bg-[#0059bb] dark:bg-sky-400 rounded-full"
                />
              </div>
            </div>
          )}

          {/* DANH SÁCH CÁC CÂU TRONG BÀI — UNBOXED HAIRLINE-DIVIDED FLOW MATCHING DASHBOARD */}
          <div className="flex-1 overflow-y-auto hide-scrollbar divide-y divide-slate-200/75 dark:divide-slate-800/80 pb-24">
            {isLoadingSentences ? (
              <TranscriptSentencesSkeleton count={transcript.length || 6} />
            ) : (
              transcript.map((sentence, idx) => {
                const isCurrent = idx === currentIndex;
                const isCompleted = !!completedSentences[idx];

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
                          : "bg-[#0059bb]/6 dark:bg-sky-500/10 border-l-[#0059bb] dark:border-l-sky-400"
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
                            <div className="w-5.5 h-5.5 rounded-full border-2 border-[#0059bb] dark:border-sky-400 flex items-center justify-center text-[#0059bb] dark:text-sky-400 shrink-0 bg-blue-50/70 dark:bg-blue-950/40">
                              <Headphones className="w-3 h-3 stroke-[2.2]" />
                            </div>
                          )}

                          {/* Số thứ tự câu #idx */}
                          <span
                            className={`text-sm font-mono font-bold ${
                              isCompleted
                                ? "text-emerald-700 dark:text-emerald-300"
                                : "text-slate-900 dark:text-white"
                            }`}
                          >
                            #{idx + 1}
                          </span>

                          {/* Huy hiệu thời gian Timestamp */}
                          {showTimestamps && timeText && (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{timeText}</span>
                            </span>
                          )}

                          {/* Trạng thái câu unboxed inline */}
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          {sentenceScores && sentenceScores[idx] !== undefined ? (
                            <span
                              className={`text-[11px] font-bold font-sans ${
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
                            <span className="text-[11px] font-bold font-sans text-emerald-600 dark:text-emerald-400">
                              {practiceMode === "shadowing" ? "Đã đạt" : "Đã chép đúng"}
                            </span>
                          ) : (
                            <span className="text-[11px] font-bold font-sans text-[#0059bb] dark:text-sky-400">
                              Đang học
                            </span>
                          )}
                        </div>

                        {/* Nút hành động góc phải */}
                        <div
                          className={`flex items-center gap-1 shrink-0 ${
                            isCompleted
                              ? "text-emerald-700 dark:text-emerald-300"
                              : "text-slate-400 dark:text-slate-500"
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
                                  : "hover:text-[#0059bb] dark:hover:text-sky-400 hover:bg-white/80 dark:hover:bg-slate-800"
                              }`}
                              title="Nghe lại câu này"
                            >
                              <RotateCcw className="w-3.5 h-3.5 stroke-[2]" />
                            </button>
                          )}
                          <div
                            className={`p-0.5 ${
                              isCompleted
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-[#0059bb] dark:text-sky-400"
                            }`}
                          >
                            <ChevronRight className="w-4 h-4 stroke-[2.2]" />
                          </div>
                        </div>
                      </div>

                      {/* Nội dung câu */}
                      {isCompleted || effectiveShowAllTexts ? (
                        <>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed pt-0.5 break-words">
                            {sentence.text}
                          </p>

                          {cleanTranslation && (
                            <div className="pl-3.5 pr-2 py-1.5 border-l-2 border-[#0059bb]/65 dark:border-sky-400/65 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 font-medium leading-relaxed break-words">
                              {cleanTranslation}
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="pt-0.5 select-none">
                          <div className="text-slate-300 dark:text-slate-600 text-xs font-mono tracking-widest leading-loose">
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
                          <span className="text-sm font-mono font-semibold text-slate-700 dark:text-slate-300">
                            #{idx + 1}
                          </span>

                          {showTimestamps && timeText && (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                              <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{timeText}</span>
                            </span>
                          )}

                          {sentenceScores && sentenceScores[idx] !== undefined ? (
                            <span
                              className={`text-[11px] font-sans font-bold ${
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
                              <span className="text-[11px] font-sans font-bold text-emerald-600 dark:text-emerald-400">
                                · Đã đạt
                              </span>
                            )
                          )}
                        </div>

                        <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500 shrink-0">
                          {onReplaySentence && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onReplaySentence(idx);
                              }}
                              className="p-1.5 rounded-xl hover:text-slate-800 dark:hover:text-white hover:bg-white/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Nghe lại câu này"
                            >
                              <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" />
                            </button>
                          )}
                          <div className="p-0.5">
                            <ChevronRight className="w-4 h-4 stroke-[1.75]" />
                          </div>
                        </div>
                      </div>

                      <p className="text-sm font-normal text-slate-700 dark:text-slate-300 leading-relaxed pt-0.5 break-words">
                        {sentence.text}
                      </p>

                      {cleanTranslation && (
                        <div className="pl-3.5 pr-2 py-1.5 border-l-2 border-[#0059bb]/65 dark:border-sky-400/65 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 font-medium leading-relaxed break-words">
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
                    className="px-5 py-3.5 border-l-[3px] border-l-transparent hover:bg-white/65 dark:hover:bg-slate-800/40 space-y-2 cursor-pointer group transition-colors select-none"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {sentenceScores && sentenceScores[idx] !== undefined && sentenceScores[idx] < 80 ? (
                          <div className="w-5.5 h-5.5 rounded-full border-2 border-rose-400 dark:border-rose-500 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 text-[10px] font-black">
                            ✕
                          </div>
                        ) : (
                          <div className="w-5.5 h-5.5 rounded-full border-2 border-slate-300 dark:border-slate-600 group-hover:border-[#0059bb] transition-colors shrink-0" />
                        )}

                        <span className="text-sm font-mono font-semibold text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                          #{idx + 1}
                        </span>

                        {showTimestamps && timeText && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{timeText}</span>
                          </span>
                        )}

                        {sentenceScores && sentenceScores[idx] !== undefined && sentenceScores[idx] < 80 && (
                          <span className="text-[11px] font-sans font-bold text-rose-600 dark:text-rose-400">
                            · Chưa đạt {sentenceScores[idx]}đ
                          </span>
                        )}

                        {idx === 0 && !effectiveShowAllTexts && (!sentenceScores || sentenceScores[idx] === undefined) && (
                          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400">
                            · Mới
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
                          className="p-1.5 rounded-xl text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 hover:bg-white/80 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          title="Nghe câu này"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    </div>

                    <div>
                      {effectiveShowAllTexts ? (
                        <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed break-words">
                          {sentence.text}
                        </p>
                      ) : (
                        <div className="text-slate-300 dark:text-slate-600 text-xs font-mono tracking-widest leading-loose select-none">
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
                      <div className="pl-3.5 pr-2 py-1.5 border-l-2 border-[#0059bb]/65 dark:border-sky-400/65 text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 font-medium leading-relaxed break-words">
                        {cleanTranslation}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      ) : (
        /* 3. TAB 2: CHUYÊN BIỆT GỢI Ý BÀI HỌC */
        <motion.div
          key="tips-tab-content"
          initial={{ opacity: 0, x: 6 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -6 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="flex-1 flex flex-col min-h-0 overflow-hidden"
        >
          {/* Header gợi ý bài học */}
          <div className="flex items-center justify-between px-5 pt-3.5 pb-3 border-b border-slate-200/75 dark:border-slate-800/80 shrink-0">
            <div className="flex items-center gap-2 text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Bài học đề xuất</span>
            </div>

            {onShuffleRecommendations && (
              <button
                type="button"
                onClick={onShuffleRecommendations}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer active:scale-95"
                title="Đổi danh sách gợi ý ngẫu nhiên"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 stroke-[2.2]" />
                <span>Đổi gợi ý</span>
              </button>
            )}
          </div>

          {/* Danh sách bài học đề xuất Unboxed Hairline-Divided (Matching Dashboard) */}
          <div className="flex-1 overflow-y-auto hide-scrollbar divide-y divide-slate-200/75 dark:divide-slate-800/80 pb-20">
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
                  <div
                    key={lesson.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectLesson && onSelectLesson(lesson.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectLesson?.(lesson.id);
                      }
                    }}
                    className="px-5 py-3.5 hover:bg-white/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group select-none flex gap-3.5 items-center min-h-[92px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0059bb]"
                  >
                    {/* 1. Ảnh bìa bài học (LessonCoverImage) kích thước tỷ lệ 4:3 */}
                    <div className="w-[96px] sm:w-[104px] h-[70px] sm:h-[74px] shrink-0 rounded-xl overflow-hidden relative bg-slate-100 dark:bg-slate-800 border border-slate-200/75 dark:border-slate-700/60">
                      <LessonCoverImage
                        lesson={lesson}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        showBadge={false}
                      />

                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md text-[9.5px] font-mono font-bold uppercase tracking-wider bg-slate-900/75 text-white backdrop-blur-xs z-20">
                        {formatLevelBadge(lesson.level)}
                      </span>
                    </div>

                    {/* 2. Cột thông tin chi tiết bài học bên phải */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400 truncate">
                          {lesson.category || "Giao tiếp"}
                        </span>

                        {isLessonCompleted ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                            <Check className="w-3 h-3 stroke-[3]" />
                            <span>Đã học</span>
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 shrink-0">
                            Mới
                          </span>
                        )}
                      </div>

                      <h4 className="text-[13.5px] font-bold text-slate-900 dark:text-white group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors line-clamp-2 leading-[1.35]">
                        {lesson.title}
                      </h4>

                      <div className="flex items-center justify-between pt-0.5 text-xs font-mono">
                        <div className="flex items-center gap-2 tabular-nums text-slate-500 dark:text-slate-400 font-semibold">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 stroke-[2]" />
                            <span>{lesson.duration || "3:00"}</span>
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">·</span>
                          <span className="flex items-center gap-1">
                            <Headphones className="w-3 h-3 stroke-[2]" />
                            <span>{lesson.transcript?.length || 10} câu</span>
                          </span>
                        </div>

                        {/* Nút Học chuẩn Dashboard Tonal Action */}
                        <div className="px-3 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-[#0059bb] dark:text-sky-300 border border-blue-200/80 dark:border-blue-800/70 text-xs font-bold flex items-center gap-1 group-hover:bg-[#0059bb] group-hover:text-white dark:group-hover:bg-sky-500 dark:group-hover:text-white transition-colors shrink-0">
                          <span>Học</span>
                          <ArrowRight className="w-3.5 h-3.5 stroke-[2.2] group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs font-medium space-y-2">
                <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto" />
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
