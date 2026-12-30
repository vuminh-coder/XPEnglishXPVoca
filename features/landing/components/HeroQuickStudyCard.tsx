"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Volume2, CheckCircle2, AlertCircle, RotateCw, ArrowRight } from "lucide-react";
import { speakLessonText, stopTTS } from "@/shared/utils/ttsEngine";

interface QuickStudySample {
  id: string;
  word: string;
  ipa: string;
  partOfSpeech: string;
  sentence: string;
  options: [string, string];
  correctIndex: 0 | 1;
  srsNote: string;
}

const SAMPLE_CARDS: readonly QuickStudySample[] = [
  {
    id: "resilient",
    word: "resilient",
    ipa: "/rɪˈzɪl.i.ənt/",
    partOfSpeech: "tính từ",
    sentence: "She stayed resilient even after two difficult setbacks.",
    options: [
      "Kiên cường, bền bỉ trước khó khăn",
      "Dễ nản lòng và bỏ cuộc sớm",
    ],
    correctIndex: 0,
    srsNote: "Đã lưu nhịp ôn đầu tiên: hệ thống nhắc lại sau 1 ngày.",
  },
  {
    id: "streamline",
    word: "streamline",
    ipa: "/ˈstriːm.laɪn/",
    partOfSpeech: "động từ",
    sentence: "We can streamline our weekly review by focusing on due words.",
    options: [
      "Kéo dài quy trình làm việc",
      "Tinh giản cho gọn và hiệu quả hơn",
    ],
    correctIndex: 1,
    srsNote: "Ghi nhận phản xạ nghĩa nhanh theo ngữ cảnh công việc.",
  },
  {
    id: "articulate",
    word: "articulate",
    ipa: "/ɑːrˈtɪk.jə.leɪt/",
    partOfSpeech: "động từ",
    sentence: "He learned to articulate his point clearly in daily meetings.",
    options: [
      "Diễn đạt rành mạch, dễ hiểu",
      "Tránh né câu hỏi trực tiếp",
    ],
    correctIndex: 0,
    srsNote: "Mẹo nhớ: tập đọc lại cả câu để giữ ngữ điệu tự nhiên.",
  },
];

export function HeroQuickStudyCard() {
  const [cardIndex, setCardIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const card = SAMPLE_CARDS[cardIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === card.correctIndex;

  const handlePlayAudio = () => {
    try {
      stopTTS();
      setIsSpeaking(true);
      speakLessonText(`${card.word}. ${card.sentence}`, {
        accent: "en-US",
        rate: 0.94,
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
      setTimeout(() => setIsSpeaking(false), 3200);
    } catch {
      setIsSpeaking(false);
    }
  };

  const handleNextCard = () => {
    stopTTS();
    setIsSpeaking(false);
    setSelectedOption(null);
    setCardIndex((prev) => (prev + 1) % SAMPLE_CARDS.length);
  };

  return (
    <div
      data-testid="hero-quick-study-card"
      data-active-word={card.word}
      className="w-full border-y border-theme divide-y divide-[var(--xp-border)] text-left"
    >
      {/* Row 1: Quiet Unboxed Meta Bar + Card Switch */}
      <div className="py-3 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-sub tabular-nums">
          <span className="w-2 h-2 rounded-full bg-brand shrink-0" aria-hidden="true" />
          <span>
            Thử học ngay ({cardIndex + 1}/{SAMPLE_CARDS.length})
          </span>
        </div>
        <button
          type="button"
          onClick={handleNextCard}
          className="min-h-11 sm:min-h-8 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Đổi thẻ khác</span>
        </button>
      </div>

      {/* Row 2: Clean Sans Headword + Audio Trigger + Left-Accent Context Sentence */}
      <div className="py-4 sm:py-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 min-w-0">
            <span className="font-sans text-2xl sm:text-[1.75rem] font-extrabold tracking-tight text-main leading-none">
              {card.word}
            </span>
            <span className="text-sm font-mono font-medium text-sub">
              {card.ipa}
            </span>
            <span className="text-xs font-medium text-muted-theme">
              · {card.partOfSpeech}
            </span>
          </div>

          <button
            type="button"
            onClick={handlePlayAudio}
            className={`h-9 px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
              isSpeaking
                ? "bg-brand-tint text-brand-text"
                : "bg-surface-input border border-theme hover:border-theme-strong text-main hover:bg-surface-hover"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
            <span>{isSpeaking ? "Đang phát mẫu" : "Nghe phát âm"}</span>
          </button>
        </div>

        <p
          lang="en"
          className="pl-3.5 py-0.5 border-l-2 border-brand/65 text-[0.9375rem] sm:text-base font-medium text-main leading-relaxed max-w-[58ch]"
        >
          &ldquo;{card.sentence}&rdquo;
        </p>
      </div>

      {/* Row 3: Unboxed Hairline Choice Rows (Matching Studio & List Grammar) */}
      <div className="py-3.5 space-y-2">
        <div className="text-xs font-semibold text-sub">
          Chọn nghĩa đúng của từ trong câu trên:
        </div>
        <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
          {card.options.map((optionLabel, idx) => {
            const isThisSelected = selectedOption === idx;
            const isOptionCorrect = idx === card.correctIndex;
            const letterBadge = idx === 0 ? "A" : "B";

            let rowClass =
              "border-l-transparent text-main hover:bg-surface-hover/70 hover:border-l-[var(--color-primary)]";
            let badgeClass =
              "bg-surface-hover text-sub group-hover:bg-brand-tint group-hover:text-brand-text";

            if (isAnswered) {
              if (isOptionCorrect) {
                rowClass =
                  "bg-emerald-tint/55 border-l-[var(--color-success)] text-emerald-text font-semibold";
                badgeClass = "bg-emerald-tint text-emerald-text";
              } else if (isThisSelected) {
                rowClass =
                  "bg-crimson-tint/55 border-l-[var(--color-danger)] text-crimson-text";
                badgeClass = "bg-crimson-tint text-crimson-text";
              } else {
                rowClass = "border-l-transparent text-muted-theme opacity-65";
                badgeClass = "bg-surface-hover text-muted-theme";
              }
            }

            return (
              <button
                key={optionLabel}
                type="button"
                onClick={() => setSelectedOption(idx)}
                aria-pressed={isThisSelected}
                className={`w-full min-h-[3.125rem] py-3 px-2.5 sm:px-3 border-l-[3px] text-left text-[0.875rem] font-medium transition-colors cursor-pointer flex items-center justify-between gap-3 group ${rowClass}`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${badgeClass}`}
                  >
                    {letterBadge}
                  </span>
                  <span className="leading-snug">{optionLabel}</span>
                </span>
                {isAnswered && isOptionCorrect && (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-text" aria-hidden="true" />
                )}
                {isAnswered && isThisSelected && !isOptionCorrect && (
                  <AlertCircle className="w-4 h-4 shrink-0 text-crimson-text" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 4: Live SM-2 Feedback & 1-Tap Study Entry */}
      {isAnswered && (
        <div
          role="status"
          className={`py-3.5 px-3 border-l-[3px] text-xs space-y-1.5 ${
            isCorrect
              ? "bg-emerald-tint/45 border-l-[var(--color-success)] text-emerald-text"
              : "bg-crimson-tint/45 border-l-[var(--color-danger)] text-crimson-text"
          }`}
        >
          <p className="font-semibold leading-relaxed">
            {isCorrect
              ? `Chính xác. ${card.srsNote}`
              : `Chưa đúng. Nghĩa phù hợp nhất là "${card.options[card.correctIndex]}".`}
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-0.5">
            <Link
              href="/study/listening-speaking"
              className="min-h-11 sm:min-h-0 inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline"
            >
              <span>Mở bài học nghe đầu tiên</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleNextCard}
              className="min-h-11 sm:min-h-0 inline-flex items-center text-xs font-semibold text-main hover:underline cursor-pointer"
            >
              Thử thẻ tiếp theo
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
