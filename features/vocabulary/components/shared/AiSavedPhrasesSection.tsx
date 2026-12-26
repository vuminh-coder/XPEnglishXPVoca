"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Volume2 } from "lucide-react";
import { speakLessonText } from "@/shared/utils/ttsEngine";
import { AiSavedDisplayItem } from "../../utils/aiSavedVocabUtils";

export interface AiSavedPhrasesSectionProps {
  items: AiSavedDisplayItem[];
}

const DEFAULT_VISIBLE_ITEMS = 6;

/**
 * Unboxed flat editorial grid displaying deduplicated words & phrases saved from AI Conversation.
 */
export function AiSavedPhrasesSection({ items }: AiSavedPhrasesSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  if (items.length === 0) return null;

  const dueCount = items.filter((item) => item.isDue).length;
  const visibleItems = expanded ? items : items.slice(0, DEFAULT_VISIBLE_ITEMS);

  const handlePlayPhrase = (text: string, id: string) => {
    if (!text) return;
    setSpeakingId(id);
    speakLessonText(text, {
      lessonId: "vocabulary_ai_saved",
      accent: "en-US",
      rate: 0.95,
      onEnd: () => setSpeakingId((curr) => (curr === id ? null : curr)),
      onError: () => setSpeakingId((curr) => (curr === id ? null : curr)),
    });
  };

  return (
    <section
      aria-label="Sổ tay từ vựng từ Hội thoại AI"
      className="pt-6 border-t border-theme space-y-4 animate-section-reveal"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <Sparkles
            className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0"
            aria-hidden="true"
          />
          <h2 className="text-base sm:text-lg font-bold font-sans text-main tracking-tight">
            Từ vựng &amp; Mẫu câu từ Hội thoại AI
          </h2>
          <span className="text-xs font-medium font-sans text-sub tabular-nums">
            · {items.length} mục
            {dueCount > 0 ? ` · ${dueCount} đến hạn ôn` : ""}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {items.length > DEFAULT_VISIBLE_ITEMS && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="h-9 px-3.5 rounded-full bg-surface-input border border-theme hover:bg-surface text-xs font-semibold font-sans text-main cursor-pointer transition-colors"
            >
              {expanded ? "Thu gọn" : `Xem tất cả (${items.length})`}
            </button>
          )}
          <Link
            href="/review"
            className="h-9 px-4 rounded-full bg-purple-50 dark:bg-purple-950/35 border border-purple-200/80 dark:border-purple-800/50 text-purple-700 dark:text-purple-300 text-xs font-semibold font-sans inline-flex items-center gap-1.5 hover:bg-purple-100/75 dark:hover:bg-purple-950/55 transition-colors whitespace-nowrap"
          >
            <span>Ôn tập SM-2</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {visibleItems.map((item) => {
          const isSpeaking = speakingId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-[20px] bg-surface border border-theme hover:border-brand/40 px-4 py-3.5 flex items-start justify-between gap-3 transition-colors"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[0.9375rem] font-semibold font-sans text-main leading-snug line-clamp-2">
                  {item.wordText}
                  {item.phonetic && (
                    <span className="ml-1.5 text-xs font-normal font-sans text-muted-theme">
                      {item.phonetic}
                    </span>
                  )}
                </p>

                {item.subtitle?.kind === "meaning" ? (
                  <p className="text-xs font-sans text-sub leading-relaxed line-clamp-2">
                    {item.subtitle.text}
                  </p>
                ) : item.subtitle?.kind === "original" ? (
                  <p className="text-xs font-sans text-sub leading-relaxed line-clamp-1">
                    <span className="text-muted-theme">Thay cho:</span>{" "}
                    {item.subtitle.text}
                  </p>
                ) : (
                  <p className="text-xs font-sans text-muted-theme flex items-center gap-1.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        item.isDue
                          ? "bg-purple-500 dark:bg-purple-400"
                          : "bg-slate-300 dark:bg-slate-600"
                      }`}
                      aria-hidden="true"
                    />
                    <span>
                      {item.isDue ? "Đến hạn ôn tập SM-2" : "Đã lưu lịch SM-2"}
                    </span>
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => handlePlayPhrase(item.wordText, item.id)}
                aria-label={`Nghe phát âm ${item.wordText}`}
                title="Nghe phát âm"
                className={`w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                  isSpeaking
                    ? "bg-brand-tint text-brand-text"
                    : "bg-surface-input hover:bg-brand-tint text-sub hover:text-brand-text"
                }`}
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
