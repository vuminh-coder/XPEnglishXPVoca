"use client";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Volume2, BookmarkPlus, X } from "lucide-react";

export interface WordLookupData {
  word: string;
  phonetic: string;
  pos: string;
  definitionVn: string;
}

export interface WordLookupCardProps {
  wordLookupData: WordLookupData | null;
  onSpeakWord: (word: string) => void;
  onSaveWord: () => void;
  onClose: () => void;
}

/**
 * Unboxed sticky hairline vocabulary lookup strip inside the video study rail.
 */
export function WordLookupCard({
  wordLookupData,
  onSpeakWord,
  onSaveWord,
  onClose,
}: WordLookupCardProps) {
  return (
    <AnimatePresence>
      {wordLookupData && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          className="sticky top-0 z-10 py-2.5 px-3 border-l-2 border-[#0059bb] dark:border-sky-400 border-b border-b-slate-200/80 dark:border-b-slate-800 bg-[#fffefb]/95 dark:bg-slate-950/95 backdrop-blur-md text-slate-900 dark:text-white space-y-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h4 className="text-sm font-black tracking-wide font-display text-[#0059bb] dark:text-sky-400 flex items-center gap-1.5 truncate">
                <BookOpen className="w-4 h-4 text-[#0059bb] dark:text-sky-400 shrink-0" />
                <span>{wordLookupData.word}</span>
              </h4>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 shrink-0">
                {wordLookupData.phonetic}
              </span>
              <button
                type="button"
                onClick={() => onSpeakWord(wordLookupData.word)}
                aria-label="Phát âm từ này"
                className="w-7 h-7 rounded-full border border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-300 hover:border-[#0059bb]/50 hover:text-[#0059bb] dark:hover:text-sky-400 cursor-pointer transition-colors flex items-center justify-center shrink-0"
                title="Phát âm từ này"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onSaveWord}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[#0059bb] dark:text-sky-400 hover:border-[#0059bb] text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer font-sans"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Lưu từ</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng tra từ"
                className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer transition-colors flex items-center justify-center"
                title="Đóng tra từ"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-snug">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1.5">
              {wordLookupData.pos}
            </span>
            {wordLookupData.definitionVn}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
