"use client";

import React from "react";
import { Volume2, Bookmark, Check, Zap } from "lucide-react";

export interface VocabItemData {
  id: string;
  word: string;
  pos: string;
  phonetic?: string;
  definitionVn: string;
  definition?: string;
  examples?: string[];
}

export interface VocabCardItemProps {
  vocab: VocabItemData;
  isLearned?: boolean;
  isFavorite?: boolean;
  proficiency?: number;
  onSpeak: (word: string) => void;
  onToggleFavorite: (id: string) => void;
  onPractice: (id: string) => void;
}

/**
 * Unboxed editorial dictionary row for a vocabulary entry inside a theme list.
 */
export function VocabCardItem({
  vocab,
  isLearned = false,
  isFavorite = false,
  proficiency = 0,
  onSpeak,
  onToggleFavorite,
  onPractice,
}: VocabCardItemProps) {
  return (
    <article className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-5 group transition-colors">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <h3 className="text-[16px] sm:text-[17px] font-bold tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors">
            {vocab.word}
          </h3>
          {vocab.pos && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400">
              {vocab.pos}
            </span>
          )}
          {vocab.phonetic && (
            <span className="font-mono text-[13px] text-slate-500 dark:text-slate-400">
              {vocab.phonetic}
            </span>
          )}
          {isLearned ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              Đã thuộc
            </span>
          ) : proficiency > 0 ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
              Đang học
            </span>
          ) : null}
        </div>

        <p className="text-[14px] font-semibold text-slate-800 dark:text-slate-200 leading-snug">
          {vocab.definitionVn}
        </p>

        {vocab.definition && (
          <p className="text-[12.5px] text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
            {vocab.definition}
          </p>
        )}

        {vocab.examples && vocab.examples.length > 0 && (
          <p className="mt-1.5 pl-3 border-l-2 border-slate-200 dark:border-slate-800 text-[12.5px] italic text-slate-600 dark:text-slate-400 leading-relaxed">
            “{vocab.examples[0]}”
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0 sm:pt-0.5">
        <button
          type="button"
          onClick={() => onSpeak(vocab.word)}
          aria-label={`Nghe phát âm ${vocab.word}`}
          title="Nghe phát âm"
          className="w-8 h-8 rounded-full border border-slate-200/90 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:border-[#0059bb]/50 dark:hover:border-sky-400/50 hover:text-[#0059bb] dark:hover:text-sky-400 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(vocab.id)}
          aria-label={isFavorite ? `Bỏ yêu thích ${vocab.word}` : `Lưu yêu thích ${vocab.word}`}
          title={isFavorite ? "Bỏ yêu thích" : "Lưu yêu thích"}
          className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
            isFavorite
              ? "border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/30 text-amber-500 dark:text-amber-400"
              : "border-slate-200/90 dark:border-slate-800 text-slate-400 dark:text-slate-500 hover:border-amber-300/70 hover:text-amber-500"
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isFavorite ? "fill-amber-400" : ""}`} />
        </button>

        <button
          type="button"
          onClick={() => onPractice(vocab.id)}
          className={`h-8 px-3 rounded-lg border text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            isLearned
              ? "border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:border-emerald-300"
              : "border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#0059bb]/50 dark:hover:border-sky-400/50 hover:text-[#0059bb] dark:hover:text-sky-400"
          }`}
        >
          {isLearned ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Đã thuộc</span>
            </>
          ) : (
            <>
              <Zap className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
              <span>Đánh dấu thuộc</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
