"use client";

import React from "react";
import { BookOpen, Link2, Puzzle } from "lucide-react";

const MACRO_TABS = [
  { id: "vocab", label: "Ôn từ", Icon: BookOpen },
  { id: "word-link", label: "Nối từ", Icon: Link2 },
  { id: "sentence", label: "Ghép câu", Icon: Puzzle },
] as const;

/**
 * Framed header skeleton for `/vocabulary` (`Luyện Từ & Câu`).
 * Keeps `<h1>Luyện Từ & Câu</h1>`, subtitle, underline macro tabs (`Ôn từ | Nối từ | Ghép câu`),
 * and bottom baseline hairline visible immediately.
 */
export function VocabularyHeaderSkeleton() {
  return (
    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-x-6 gap-y-3 border-b border-theme">
      <div className="min-w-0 space-y-1 pb-1 sm:pb-3.5">
        <div className="flex items-baseline gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-extrabold text-main font-display tracking-tight">
            Luyện Từ &amp; Câu
          </h1>
          <span className="text-xs font-medium text-sub tabular-nums">
            11 chủ đề · 219 bài (A1–C2)
          </span>
        </div>
        <p className="text-xs sm:text-sm text-sub">
          Trắc nghiệm, Flashcard 3D, Gõ chính tả &amp; Phát âm chuẩn IPA theo chủ đề
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Chế độ thực hành Từ & Câu"
        className="inline-flex items-center gap-5 sm:gap-6 shrink-0"
      >
        {MACRO_TABS.map(({ id, label, Icon }, idx) => (
          <span
            key={id}
            role="tab"
            aria-selected={idx === 0}
            className={`relative pb-3 text-xs sm:text-sm flex items-center gap-1.5 select-none ${
              idx === 0 ? "text-main font-extrabold" : "text-sub font-semibold"
            }`}
          >
            <Icon
              className={`w-3.5 h-3.5 shrink-0 ${
                idx === 0 ? "text-brand-text" : "text-muted-theme"
              }`}
              aria-hidden="true"
            />
            <span>{label}</span>
            {idx === 0 && (
              <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-brand" />
            )}
          </span>
        ))}
      </div>
    </header>
  );
}
