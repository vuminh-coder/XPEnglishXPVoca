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
            <span className="font-mono text-[0.8125rem] text-sub">
              {vocab.phonetic}
            </span>
          )}
          {isLearned ? (
            <span className="inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-emerald-text">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-accent" />
              Đã thuộc
            </span>
          ) : proficiency > 0 ? (
            <span className="inline-flex items-center gap-1 text-[0.6875rem] font-semibold text-amber-text">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-accent" />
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
          className="w-11 h-11 sm:w-8 sm:h-8 rounded-full border border-theme text-sub hover:border-brand/50 hover:text-brand-text flex items-center justify-center transition-colors cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onToggleFavorite(vocab.id)}
          aria-label={isFavorite ? `Bỏ yêu thích ${vocab.word}` : `Lưu yêu thích ${vocab.word}`}
          title={isFavorite ? "Bỏ yêu thích" : "Lưu yêu thích"}
          className={`w-11 h-11 sm:w-8 sm:h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
            isFavorite
              ? "border-amber-accent/40 bg-amber-tint text-amber-text"
              : "border-theme text-muted-theme hover:border-amber-accent/50 hover:text-amber-text"
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isFavorite ? "fill-amber-accent" : ""}`} />
        </button>

        <button
          type="button"
          onClick={() => onPractice(vocab.id)}
          className={`h-11 sm:h-8 px-3 rounded-lg border text-[0.75rem] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            isLearned
              ? "border-emerald-accent/40 bg-emerald-tint text-emerald-text hover:border-emerald-accent"
              : "border-theme bg-surface text-main hover:border-brand/50 hover:text-brand-text"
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
