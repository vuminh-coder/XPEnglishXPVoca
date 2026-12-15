"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";
import {
  Volume2,
  Bookmark,
  Eye,
  EyeOff,
  RotateCcw,
  Check,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  Maximize2,
  CheckCircle2,
  X,
} from "lucide-react";
import { getVocabIllustration } from "../../utils/wordImageMapper";
import { getSemanticThemeIcon } from "../../utils/themeSemanticIcons";

export interface FlashcardVocabData {
  id: string;
  word: string;
  pos: string;
  phonetic?: string;
  definitionVn: string;
  definition?: string;
  examples?: string[];
  exampleTranslations?: string[];
  synonyms?: string[];
  antonyms?: string[];
}

export interface FlashcardStudioPaneProps {
  activeVocab: FlashcardVocabData;
  currentIndex: number;
  totalVocabs: number;
  isFlipped: boolean;
  setIsFlipped: (flipped: boolean | ((prev: boolean) => boolean)) => void;
  isWordMasked: boolean;
  setIsWordMasked: (masked: boolean | ((prev: boolean) => boolean)) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSpeak: (word: string) => void;
  onMarkLearned: (id: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onShuffle: () => void;
  theme?: {
    id?: string;
    name?: string;
    nameEn?: string;
    icon?: string;
    color?: string;
  };
  vocabs?: FlashcardVocabData[];
  onSelectWord?: (index: number) => void;
  learnedVocabIds?: Set<string>;
}

function getMaskedWord(word: string) {
  if (!word) return "";
  return word
    .split("")
    .map((char, i) => (i === 0 || i === word.length - 1 || char === " " ? char : "_ "))
    .join("");
}

function formatPos(pos?: string): { labelVn: string; labelEn: string } {
  if (!pos) return { labelVn: "Từ vựng", labelEn: "VOCAB" };
  const p = pos.toLowerCase().trim();
  switch (p) {
    case "noun":
    case "n":
      return { labelVn: "Danh từ", labelEn: "Noun" };
    case "verb":
    case "v":
      return { labelVn: "Động từ", labelEn: "Verb" };
    case "adjective":
    case "adj":
      return { labelVn: "Tính từ", labelEn: "Adjective" };
    case "adverb":
    case "adv":
      return { labelVn: "Trạng từ", labelEn: "Adverb" };
    case "interjection":
    case "int":
      return { labelVn: "Thán từ", labelEn: "Interjection" };
    case "preposition":
    case "prep":
      return { labelVn: "Giới từ", labelEn: "Preposition" };
    case "conjunction":
    case "conj":
      return { labelVn: "Liên từ", labelEn: "Conjunction" };
    case "pronoun":
    case "pron":
      return { labelVn: "Đại từ", labelEn: "Pronoun" };
    default:
      return { labelVn: pos, labelEn: pos.toUpperCase() };
  }
}

function parseDefinitionVn(definitionVn?: string): { main: string; note?: string } {
  if (!definitionVn) return { main: "" };
  const match = definitionVn.match(/^(.*?)\s*\((.*?)\)\s*$/);
  if (match) {
    const main = match[1].trim();
    return {
      main: main.charAt(0).toUpperCase() + main.slice(1),
      note: match[2].trim(),
    };
  }
  return { main: definitionVn.charAt(0).toUpperCase() + definitionVn.slice(1) };
}

export function FlashcardStudioPane({
  activeVocab,
  currentIndex,
  totalVocabs,
  isFlipped,
  setIsFlipped,
  isWordMasked,
  setIsWordMasked,
  isFavorite,
  onToggleFavorite,
  onSpeak,
  onMarkLearned,
  onPrev,
  onNext,
  onShuffle,
  theme,
  vocabs = [],
  onSelectWord,
  learnedVocabIds = new Set(),
}: FlashcardStudioPaneProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [showFullImageModal, setShowFullImageModal] = useState(false);
  const lightboxContainerRef = useRef<HTMLDivElement>(null);
  const closeLightboxBtnRef = useRef<HTMLButtonElement>(null);

  const isLearned = learnedVocabIds.has(activeVocab.id);
  const illustrationUrl = getVocabIllustration(activeVocab.word, theme);
  const imageError = failedUrl === illustrationUrl;

  useDialogA11y({
    isOpen: showFullImageModal && !imageError,
    onClose: () => setShowFullImageModal(false),
    containerRef: lightboxContainerRef,
    initialFocusRef: closeLightboxBtnRef,
  });
  const posInfo = formatPos(activeVocab.pos);
  const parsedVn = parseDefinitionVn(activeVocab.definitionVn);
  const progressPercent = Math.round(((currentIndex + 1) / Math.max(1, totalVocabs)) * 100);

  return (
    <div className="select-none">
      {/* 2-Column Editorial Stage: 8/12 Interactive Card + 4/12 Visual & Word Navigator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
        {/* LEFT COLUMN (8/12) */}
        <div className="lg:col-span-8 space-y-4 min-w-0">
          {/* Unboxed Progress & Utility Bar */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                Từ {currentIndex + 1} / {totalVocabs}
                {isLearned && (
                  <span className="ml-2 text-emerald-700 dark:text-emerald-300 font-semibold">
                    · Đã thuộc
                  </span>
                )}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsWordMasked(!isWordMasked)}
                  title="Ẩn bớt ký tự để kiểm tra trí nhớ (M)"
                  className={`h-8 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isWordMasked
                      ? "bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300"
                      : "bg-canvas-subtle border-theme text-sub hover:border-brand/40"
                  }`}
                >
                  {isWordMasked ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                  <span>{isWordMasked ? "Hiện từ" : "Ẩn ký tự"}</span>
                </button>

                <button
                  type="button"
                  onClick={onShuffle}
                  title="Trộn ngẫu nhiên thẻ (S)"
                  aria-label="Trộn ngẫu nhiên thẻ"
                  className="h-8 px-2.5 rounded-lg bg-canvas-subtle border border-theme text-sub hover:border-brand/40 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Trộn</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavorite(activeVocab.id)}
                  title={isFavorite ? "Bỏ lưu khỏi sổ từ (F)" : "Lưu vào sổ từ (F)"}
                  className={`h-8 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isFavorite
                      ? "bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300"
                      : "bg-canvas-subtle border-theme text-sub hover:border-brand/40"
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      isFavorite ? "fill-amber-500 text-amber-500" : ""
                    }`}
                  />
                  <span>{isFavorite ? "Đã lưu" : "Lưu từ"}</span>
                </button>
              </div>
            </div>

            <div className="h-1 w-full bg-surface-hover rounded-full overflow-hidden">
              <div
                className="h-full bg-brand transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* 3D Perspective Flashcard */}
          <div className="perspective-[1500px] w-full">
            <motion.div
              animate={{ rotateY: isFlipped ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 75, damping: 16 }}
              className="relative w-full min-h-[20rem] sm:min-h-[20.625rem] rounded-2xl cursor-pointer select-none [transform-style:preserve-3d]"
              onClick={() => setIsFlipped(!isFlipped)}
            >
              {/* FRONT SIDE: Active Recall (English only) */}
              <div
                className="absolute inset-0 bg-surface rounded-2xl p-4 sm:p-8 flex flex-col justify-between text-center border border-theme [backface-visibility:hidden]"
                style={{ transform: "rotateY(0deg)" }}
              >
                <div className="w-full flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-brand-text truncate">
                    {posInfo.labelVn} ·{" "}
                    <span className="font-mono text-muted-theme">{posInfo.labelEn}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-muted-theme font-medium shrink-0">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Nhấn để lật <span className="hidden sm:inline">(Space)</span></span>
                  </span>
                </div>

                <div className="my-auto py-3 sm:py-4 space-y-2.5 sm:space-y-3">
                  <h2 className="text-2xl min-[375px]:text-3xl sm:text-5xl font-black text-main font-display tracking-tight capitalize select-text break-words">
                    {isWordMasked ? getMaskedWord(activeVocab.word) : activeVocab.word}
                  </h2>

                  <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
                    {activeVocab.phonetic && (
                      <span className="text-sub text-base sm:text-lg font-mono">
                        {activeVocab.phonetic}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSpeak(activeVocab.word);
                      }}
                      className="h-8 px-3 rounded-lg bg-canvas-subtle border border-theme hover:border-brand text-brand-text text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      title="Phát âm từ vựng (P)"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Phát âm</span>
                    </button>
                  </div>
                </div>

                <div className="w-full pt-3 border-t border-theme flex items-center justify-between gap-3 text-xs text-muted-theme">
                  <span className="uppercase tracking-wider font-semibold text-[0.6875rem] shrink-0">
                    Ngữ cảnh
                  </span>
                  {activeVocab.examples?.[0] ? (
                    <span className="text-sub font-medium truncate text-right">
                      &ldquo;{activeVocab.examples[0]}&rdquo;
                    </span>
                  ) : (
                    <span>Chạm thẻ để xem nghĩa & ví dụ</span>
                  )}
                </div>
              </div>

              {/* BACK SIDE: Unboxed Bilingual Definitions & Hairline Examples */}
              <div
                className="absolute inset-0 bg-surface text-main rounded-2xl p-4 sm:p-8 flex flex-col justify-between text-left border border-theme [backface-visibility:hidden]"
                style={{ transform: "rotateY(180deg)" }}
              >
                <div className="w-full flex items-center justify-between border-b border-theme pb-2 sm:pb-2.5 text-xs shrink-0">
                  <span className="font-bold uppercase tracking-wider text-sub truncate">
                    Nghĩa & Ví dụ · {posInfo.labelVn}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-muted-theme font-medium shrink-0">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Lật lại</span>
                  </span>
                </div>

                <div className="my-auto py-2.5 sm:py-3 space-y-2.5 sm:space-y-3 overflow-y-auto flex-1 min-h-0 pr-1 no-scrollbar">
                  <div>
                    <h3 className="text-xl sm:text-3xl font-black text-brand-text font-display break-words">
                      {parsedVn.main}
                    </h3>
                    {parsedVn.note && (
                      <p className="text-xs sm:text-sm text-sub mt-0.5">
                        ({parsedVn.note})
                      </p>
                    )}
                    {activeVocab.definition && (
                      <p className="text-xs sm:text-sm text-sub leading-relaxed mt-1">
                        {activeVocab.definition}
                      </p>
                    )}
                  </div>

                  {activeVocab.examples && activeVocab.examples.length > 0 && (
                    <div className="border-t border-slate-200/75 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800">
                      {activeVocab.examples.slice(0, 2).map((ex, idx) => (
                        <div key={idx} className="py-2 space-y-0.5">
                          <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-semibold flex items-center justify-between gap-2">
                            <span>{ex}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSpeak(ex);
                              }}
                              aria-label="Nghe câu ví dụ"
                              title="Nghe câu ví dụ"
                              className="p-1 rounded text-muted-theme hover:text-brand-text transition-colors shrink-0 cursor-pointer"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {activeVocab.exampleTranslations?.[idx] && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {activeVocab.exampleTranslations[idx]}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="w-full pt-2 sm:pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2.5 sm:gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSpeak(activeVocab.word);
                    }}
                    className="h-9 sm:h-8 px-3 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-xs font-semibold text-sub inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-brand-text" />
                    <span>Nghe lại</span>
                  </button>
                  <span className="text-xs sm:text-[0.6875rem] text-muted-theme font-mono min-w-0 truncate">
                    {activeVocab.word} {activeVocab.phonetic || ""}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Single Action Row below Card (Rule 18: 1 Primary CTA) */}
          <div className="flex items-center justify-between gap-2 sm:gap-2.5 pt-1">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Từ trước"
              className="h-9 min-w-[2.25rem] px-3 sm:px-3.5 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme hover:border-brand-subtle text-xs sm:text-sm font-semibold text-sub inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Từ trước</span>
            </button>

            <button
              type="button"
              onClick={() => onMarkLearned(activeVocab.id)}
              className={`h-9 px-3.5 sm:px-4 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                isLearned
                  ? "bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                  : "bg-brand hover:bg-brand-hover text-white"
              }`}
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>{isLearned ? "Đã thuộc từ này" : "Đánh dấu đã thuộc"}</span>
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Tiếp theo"
              className="h-9 min-w-[2.25rem] px-3 sm:px-3.5 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme hover:border-brand-subtle text-xs sm:text-sm font-semibold text-sub inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span className="hidden sm:inline">Tiếp theo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden lg:flex items-center justify-center flex-wrap gap-x-5 gap-y-1 pt-1 text-[0.71875rem] text-slate-400 dark:text-slate-500">
            <span><kbd className="font-mono font-semibold text-slate-500 dark:text-slate-400">Space</kbd> lật thẻ</span>
            <span><kbd className="font-mono font-semibold text-slate-500 dark:text-slate-400">← →</kbd> đổi từ</span>
            <span><kbd className="font-mono font-semibold text-slate-500 dark:text-slate-400">P</kbd> phát âm</span>
            <span><kbd className="font-mono font-semibold text-slate-500 dark:text-slate-400">M</kbd> ẩn ký tự</span>
            <span><kbd className="font-mono font-semibold text-slate-500 dark:text-slate-400">F</kbd> lưu từ</span>
          </div>
        </div>

        {/* RIGHT RAIL (4/12): Visual Showcase + Word Jump Navigator */}
        <aside className="lg:col-span-4 lg:border-l lg:border-theme lg:pl-7 space-y-4 min-w-0">
          <div className="space-y-2">
            <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full rounded-xl overflow-hidden bg-canvas-subtle border border-theme group">
              {!imageError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={illustrationUrl}
                  src={illustrationUrl}
                  alt={activeVocab.word}
                  onError={() => setFailedUrl(illustrationUrl)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-sub">
                  {theme ? getSemanticThemeIcon(theme) : null}
                  <span className="text-xs font-semibold capitalize">
                    {activeVocab.word}
                  </span>
                </div>
              )}

              {!imageError && (
                <button
                  type="button"
                  onClick={() => setShowFullImageModal(true)}
                  aria-label="Phóng to ảnh minh họa"
                  title="Phóng to ảnh"
                  className="absolute top-2.5 right-2.5 w-11 h-11 sm:w-8 sm:h-8 inline-flex items-center justify-center rounded-lg bg-surface/85 hover:bg-surface border border-theme text-main backdrop-blur-xs transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                {activeVocab.word}
              </span>
              {isLearned ? (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Đã thuộc</span>
                </span>
              ) : (
                <span>Chưa thuộc</span>
              )}
            </div>
          </div>

          {/* Quick Word Jump Index (wired to existing onSelectWord prop) */}
          {vocabs.length > 0 && onSelectWord && (
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
              <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Danh sách thẻ ({vocabs.length} từ)
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-[15.625rem] overflow-y-auto pr-1">
                {vocabs.map((item, idx) => {
                  const isCurrent = idx === currentIndex;
                  const itemLearned = learnedVocabIds.has(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectWord(idx)}
                      className={`h-7 px-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer truncate max-w-[8.75rem] ${
                        isCurrent
                          ? "bg-brand border-brand text-white"
                          : itemLearned
                          ? "bg-emerald-50/85 dark:bg-emerald-950/45 border-emerald-300/90 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300"
                          : "bg-surface border-theme text-sub hover:border-brand-subtle"
                      }`}
                    >
                      {item.word}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Clean Image Lightbox */}
      {showFullImageModal && !imageError && (
        <div
          className="fixed inset-0 z-[700] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowFullImageModal(false)}
        >
          <div
            ref={lightboxContainerRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="flashcard-lightbox-title"
            tabIndex={-1}
            className="relative max-w-2xl w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl focus:outline-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={illustrationUrl}
              alt={activeVocab.word}
              className="w-full max-h-[70vh] object-cover"
            />
            <div className="p-4 flex items-center justify-between gap-3 text-white">
              <div>
                <h4
                  id="flashcard-lightbox-title"
                  className="text-base font-bold font-display capitalize"
                >
                  {activeVocab.word}
                </h4>
                <p className="text-xs text-slate-400">{activeVocab.definitionVn}</p>
              </div>
              <button
                ref={closeLightboxBtnRef}
                type="button"
                onClick={() => setShowFullImageModal(false)}
                aria-label="Đóng ảnh"
                className="h-8 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Đóng</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
