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
          <h3 className="text-[1rem] sm:text-[1.0625rem] font-bold tracking-tight text-main group-hover:text-brand-text transition-colors">
            {vocab.word}
          </h3>
          {vocab.pos && (
            <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-brand-text">
              {vocab.pos}
            </span>
          )}
          {vocab.phonetic && (
            <span className="font-sans text-[0.8125rem] font-medium text-sub">
              {vocab.phonetic}
            </span>
          )}
          {isLearned ? (
            <span className="inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
              Đã thuộc
            </span>
          ) : proficiency > 0 ? (
            <span className="inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-amber-600 dark:text-amber-400">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400" />
              Đang học
            </span>
          ) : null}
        </div>

        <p className="text-[0.875rem] font-semibold text-main leading-snug">
          {vocab.definitionVn}
        </p>

        {vocab.definition && (
          <p className="text-[0.78125rem] text-sub leading-relaxed line-clamp-2">
            {vocab.definition}
          </p>
        )}

        {vocab.examples && vocab.examples.length > 0 && (
          <p className="mt-1.5 pl-3 border-l-2 border-theme text-[0.78125rem] italic text-sub leading-relaxed">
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
          className="w-9 h-9 rounded-full bg-surface-input border border-theme text-sub hover:bg-surface hover:border-brand/50 hover:text-brand-text flex items-center justify-center transition-colors cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(vocab.id)}
          aria-label={isFavorite ? `Bỏ yêu thích ${vocab.word}` : `Lưu yêu thích ${vocab.word}`}
          title={isFavorite ? "Bỏ yêu thích" : "Lưu yêu thích"}
          className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
            isFavorite
              ? "border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/30 text-amber-500 dark:text-amber-400"
              : "border-theme bg-surface-input text-muted-theme hover:bg-surface hover:border-amber-300/70 hover:text-amber-500"
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isFavorite ? "fill-amber-400" : ""}`} />
        </button>

        <button
          type="button"
          onClick={() => onPractice(vocab.id)}
          className={`h-9 px-3.5 rounded-full border text-xs font-semibold font-sans inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            isLearned
              ? "border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:border-emerald-300"
              : "border-theme bg-surface-input text-main hover:bg-surface hover:border-brand/50 hover:text-brand-text"
          }`}
        >
          {isLearned ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Đã thuộc</span>
            </>
          ) : (
            <>
              <Zap className="w-3.5 h-3.5 text-brand-text" />
              <span>Đánh dấu thuộc</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
