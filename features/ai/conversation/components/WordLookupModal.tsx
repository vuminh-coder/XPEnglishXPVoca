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
          className="fixed left-3 right-3 bottom-[225px] sm:left-auto sm:right-6 sm:bottom-24 lg:right-[316px] xl:right-[332px] lg:bottom-24 z-50 sm:w-[310px] p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 shadow-xl space-y-2 select-none"
        >
          {/* Top Row: Word, Phonetic, Meaning & Top Right Actions (Bookmark & Close) */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <h3 className="text-base font-bold text-[#0059bb] dark:text-sky-400 capitalize font-display leading-tight">
                  {wordData.word}
                </h3>
                {wordData.ipa && (
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 font-medium">
                    {wordData.ipa.replace(/[()]/g, "")}
                  </span>
                )}
              </div>
              {wordData.meaning && (
                <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 leading-snug">
                  {wordData.meaning.replace(/\s*\([^)]*\)/g, "")}
                </p>
              )}
            </div>

            {/* Action Buttons: Lưu Sổ Tay, Đóng (Có viền đồng bộ) */}
            <div className="flex items-center gap-1.5 shrink-0 -mt-0.5">
              <button
                type="button"
                onClick={onSaveWord}
                className="w-7 h-7 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/50 text-amber-600 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-center transition-colors cursor-pointer active:scale-90 shadow-2xs"
                title="Lưu vào Sổ tay từ vựng"
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/60 dark:hover:bg-slate-700/60 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-slate-200/90 dark:border-slate-700 flex items-center justify-center transition-colors cursor-pointer active:scale-90 shadow-2xs"
                title="Đóng"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom Row: Example Sentence & Speaker Icon in Bottom Corner */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 flex-1 min-w-0">
              {wordData.example || `Luyện tập phát âm chuẩn với "${wordData.word}"`}
            </p>
            <button
              type="button"
              onClick={() => onSpeak(wordData.word)}
              className="w-7 h-7 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/50 text-[#0059bb] dark:text-sky-300 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center transition-colors cursor-pointer active:scale-90 shadow-2xs shrink-0"
              title="Nghe phát âm chuẩn"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
