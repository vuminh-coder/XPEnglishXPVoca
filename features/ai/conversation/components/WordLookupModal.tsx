"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, Bookmark, X } from "lucide-react";
import { WordLookupData } from "../types";

interface WordLookupModalProps {
  wordData: WordLookupData | null;
  onClose: () => void;
  onSpeak: (word: string) => void;
  onSaveWord: () => void;
}

export function WordLookupModal({
  wordData,
  onClose,
  onSpeak,
  onSaveWord,
}: WordLookupModalProps) {
  return (
    <AnimatePresence>
      {wordData && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="fixed left-2.5 right-2.5 bottom-[64px] sm:left-auto sm:right-6 sm:bottom-24 lg:right-[316px] xl:right-[332px] lg:bottom-24 z-[var(--z-modal)] sm:w-[19.375rem] p-3.5 rounded-2xl bg-surface/95 backdrop-blur-xl border border-theme shadow-2xl space-y-2 select-none"
        >
          {/* Top Row: Word, Phonetic, Meaning & Top Right Actions (Bookmark & Close) */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <h3 className="text-base font-bold text-brand-text capitalize font-display leading-tight">
                  {wordData.word}
                </h3>
                {wordData.ipa && (
                  <span className="text-xs font-mono text-sub font-medium">
                    {wordData.ipa.replace(/[()]/g, "")}
                  </span>
                )}
              </div>
              {wordData.meaning && (
                <p className="text-xs sm:text-sm font-semibold text-main mt-1 leading-snug">
                  {wordData.meaning.replace(/\s*\([^)]*\)/g, "")}
                </p>
              )}
            </div>

            {/* Action Buttons: Lưu Sổ Tay, Đóng (Mobile >= 36px touch targets, Desktop compact) */}
            <div className="flex items-center gap-1.5 shrink-0 -mt-0.5">
              <button
                type="button"
                onClick={onSaveWord}
                aria-label="Lưu vào Sổ tay từ vựng"
                className="w-9 h-9 lg:w-8 lg:h-8 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/50 text-amber-600 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-center transition-colors cursor-pointer active:scale-90 shadow-2xs"
                title="Lưu vào Sổ tay từ vựng"
              >
                <Bookmark className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng tra từ"
                className="w-9 h-9 lg:w-8 lg:h-8 rounded-lg bg-canvas-subtle hover:bg-surface-hover text-sub hover:text-main border border-theme flex items-center justify-center transition-colors cursor-pointer active:scale-90 shadow-2xs"
                title="Đóng"
              >
                <X className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom Row: Example Sentence & Speaker Icon in Bottom Corner */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-theme">
            <p className="text-xs text-sub leading-relaxed line-clamp-2 flex-1 min-w-0">
              {wordData.example || `Luyện tập phát âm chuẩn với "${wordData.word}"`}
            </p>
            <button
              type="button"
              onClick={() => onSpeak(wordData.word)}
              aria-label="Nghe phát âm chuẩn"
              className="w-9 h-9 lg:w-8 lg:h-8 rounded-lg bg-brand-tint hover:bg-brand-tint/80 text-brand-text border border-brand-subtle flex items-center justify-center transition-colors cursor-pointer active:scale-90 shadow-2xs shrink-0"
              title="Nghe phát âm chuẩn"
            >
              <Volume2 className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
