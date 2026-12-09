"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookmarkPlus, Check, Volume2, X } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";
import { useSaveVocabularyWord } from "@/shared/hooks/useSaveVocabularyWord";
import type { DeepWordDefinition } from "@/features/vocabulary/data/deepDictionary";

export interface StudioWordDictionarySectionProps {
  selectedWord: DeepWordDefinition | null;
  isLoading?: boolean;
  onClose: () => void;
  onSpeak: (word: string) => void;
  className?: string;
}

/**
 * Khối tra từ điển nội tuyến không viền hộp (Unboxed Editorial Grammar),
 * đồng bộ cho cả Dictation và Shadowing (Audio & Video).
 */
export const StudioWordDictionarySection: React.FC<StudioWordDictionarySectionProps> = ({
  selectedWord,
  isLoading = false,
  onClose,
  onSpeak,
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { saveWordToNotebook, isWordSaved, isSavingWord } = useSaveVocabularyWord();
  const alreadySaved = isWordSaved(selectedWord?.word);

  useEffect(() => {
    if (!selectedWord) return;
    const el = containerRef.current;
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [selectedWord]);

  return (
    <AnimatePresence>
      {selectedWord && (
        <motion.section
          ref={containerRef}
          aria-label={`Tra từ điển: ${selectedWord.word}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className={`pt-3 mt-1 border-t border-theme space-y-2 text-left font-sans ${className}`}
        >
          {/* Hàng 1: Từ vựng + IPA + Từ loại bên trái | Nút Phát âm & Đóng bên phải */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
              <h4
                lang="en"
                className="text-sm sm:text-[0.9375rem] font-bold text-main font-display capitalize"
              >
                {selectedWord.word}
              </h4>
              {selectedWord.ipa && (
                <span className="font-mono text-xs sm:text-[0.8125rem] font-semibold text-brand-text">
                  {selectedWord.ipa}
                </span>
              )}
              {selectedWord.pos && (
                <span className="text-xs font-medium text-sub">
                  · {selectedWord.pos}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (!selectedWord || alreadySaved || isSavingWord) return;
                  void saveWordToNotebook({
                    word: selectedWord.word,
                    phonetic: selectedWord.ipa || undefined,
                    pos: selectedWord.pos || "vocabulary",
                    definitionVn:
                      selectedWord.meaning ||
                      selectedWord.detailMeaning ||
                      selectedWord.word,
                  });
                }}
                disabled={alreadySaved || isSavingWord}
                aria-label={alreadySaved ? "Từ đã lưu vào Sổ tay SM-2" : "Lưu từ vào Sổ tay SM-2"}
                className={`h-11 sm:h-8 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                  alreadySaved
                    ? "bg-emerald-tint border-emerald-accent/30 text-emerald-text cursor-default"
                    : "bg-surface-hover hover:bg-surface border-theme text-brand-text hover:border-brand"
                }`}
              >
                {alreadySaved ? (
                  <Check className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <BookmarkPlus className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{alreadySaved ? "Đã lưu" : "Lưu từ"}</span>
              </button>
              <button
                type="button"
                onClick={() => onSpeak(selectedWord.word)}
                className="h-11 sm:h-8 px-3 rounded-xl bg-surface-hover hover:bg-surface border border-theme text-main hover:text-brand-text text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              >
                <Volume2 className="w-3.5 h-3.5 text-brand-text shrink-0" />
                <span>Phát âm</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng tra từ"
                title="Đóng tra từ"
                className="w-11 h-11 sm:w-8 sm:h-8 rounded-xl text-muted-theme hover:text-main hover:bg-surface-hover transition-colors inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hàng 2: Nghĩa tiếng Việt & Giải thích chi tiết (không lồng khối) */}
          {isLoading && !selectedWord.meaning ? (
            <div className="space-y-1.5 py-0.5">
              <ShimmerBox className="h-4 w-44 rounded" />
              <ShimmerBox className="h-3 w-64 rounded" />
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-xs sm:text-[0.84375rem] font-bold text-main leading-snug">
                {selectedWord.meaning || selectedWord.word}
              </p>
              {selectedWord.detailMeaning && (
                <p className="text-xs text-sub font-medium leading-relaxed">
                  {selectedWord.detailMeaning}
                </p>
              )}
            </div>
          )}

          {/* Hàng 3: Câu ví dụ / Ngữ cảnh (cùng style Quote Bar với Bản dịch) */}
          {selectedWord.example && (
            <div className="pl-3 pr-2.5 py-1.5 border-l-2 border-brand/70 bg-brand-tint rounded-r-lg text-xs text-main font-medium leading-relaxed break-words">
              <span className="font-bold text-brand-text mr-1.5">
                Ví dụ:
              </span>
              {selectedWord.example}
            </div>
          )}
        </motion.section>
      )}
    </AnimatePresence>
  );
};
