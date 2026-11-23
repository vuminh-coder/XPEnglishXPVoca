"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Volume2, X } from "lucide-react";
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
          className={`pt-3 mt-1 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2 text-left font-sans ${className}`}
        >
          {/* Hàng 1: Từ vựng + IPA + Từ loại bên trái | Nút Phát âm & Đóng bên phải */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
              <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white font-display capitalize">
                {selectedWord.word}
              </h4>
              {selectedWord.ipa && (
                <span className="font-mono text-xs sm:text-[13px] font-semibold text-[#0059bb] dark:text-sky-400">
                  {selectedWord.ipa}
                </span>
              )}
              {selectedWord.pos && (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  · {selectedWord.pos}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onSpeak(selectedWord.word)}
                className="h-8 px-3 rounded-xl bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:text-[#0059bb] dark:hover:text-sky-400 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
                <span>Phát âm</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng tra từ"
                title="Đóng tra từ"
                className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Hàng 2: Nghĩa tiếng Việt & Giải thích chi tiết (không lồng khối) */}
          {isLoading && !selectedWord.meaning ? (
            <div className="space-y-1.5 py-0.5">
              <div className="h-4 w-44 rounded bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
              <div className="h-3 w-64 rounded bg-slate-200/50 dark:bg-slate-800/70 animate-pulse" />
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-xs sm:text-[13.5px] font-bold text-slate-900 dark:text-white leading-snug">
                {selectedWord.meaning || selectedWord.word}
              </p>
              {selectedWord.detailMeaning && (
                <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                  {selectedWord.detailMeaning}
                </p>
              )}
            </div>
          )}

          {/* Hàng 3: Câu ví dụ / Ngữ cảnh (cùng style Quote Bar với Bản dịch) */}
          {selectedWord.example && (
            <div className="pl-3 pr-2.5 py-1.5 border-l-2 border-[#0059bb]/70 dark:border-sky-400/70 bg-[#0059bb]/5 dark:bg-sky-500/10 rounded-r-lg text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed break-words">
              <span className="font-bold text-[#0059bb] dark:text-sky-400 mr-1.5">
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
