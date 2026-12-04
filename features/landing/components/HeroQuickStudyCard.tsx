"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Volume2, CheckCircle2, AlertCircle, RotateCw } from "lucide-react";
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
    <motion.div
      data-testid="hero-quick-study-card"
      data-active-word={card.word}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="w-full rounded-2xl bg-surface border border-theme-strong p-5 sm:p-6 text-left space-y-5"
    >
      {/* Card Top Meta + Switch Control (Zero dot separator, crisp tabular count) */}
      <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-theme">
        <div className="text-xs font-semibold text-sub tabular-nums">
          Thử học ngay ({cardIndex + 1}/{SAMPLE_CARDS.length})
        </div>
        <button
          type="button"
          onClick={handleNextCard}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Đổi thẻ khác</span>
        </button>
      </div>

      {/* Headword + IPA + Audio Playback */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="font-display text-2xl sm:text-[1.75rem] font-bold tracking-tight text-main">
                {card.word}
              </span>
              <span className="text-sm font-medium text-sub">
                {card.ipa}
              </span>
              <span className="text-xs font-medium text-muted-theme">
                ({card.partOfSpeech})
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePlayAudio}
            className={`h-9 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
              isSpeaking
                ? "bg-brand-tint border-brand-subtle text-brand-text"
                : "bg-canvas-subtle border-theme text-main hover:bg-surface-hover"
            }`}
          >
            <Volume2 className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
            <span>{isSpeaking ? "Đang phát mẫu" : "Nghe phát âm"}</span>
          </button>
        </div>

        <p className="font-display text-[0.9375rem] sm:text-base text-main leading-[1.65] max-w-[60ch]">
          &ldquo;{card.sentence}&rdquo;
        </p>
      </div>

      {/* Direct 2-Choice Meaning Check (Rule #14 + Thumb-Zone Ergonomics) */}
      <div className="space-y-2.5">
        <div className="text-xs font-semibold text-sub">
          Chọn nghĩa đúng của từ trong câu trên:
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {card.options.map((optionLabel, idx) => {
            const isThisSelected = selectedOption === idx;
            const isOptionCorrect = idx === card.correctIndex;

            let btnStyle =
              "bg-canvas-subtle/65 border-theme text-main hover:bg-surface-hover hover:border-theme-strong";
            if (isAnswered) {
              if (isOptionCorrect) {
                btnStyle =
                  "bg-emerald-tint border-[var(--color-success)] text-emerald-text font-semibold";
              } else if (isThisSelected) {
                btnStyle =
                  "bg-crimson-tint border-[var(--color-danger)] text-crimson-text";
              } else {
                btnStyle = "bg-canvas-subtle/40 border-theme text-muted-theme opacity-75";
              }
            }

            return (
              <button
                key={optionLabel}
                type="button"
                onClick={() => setSelectedOption(idx)}
                aria-pressed={isThisSelected}
                className={`min-h-[2.875rem] px-3.5 py-2.5 rounded-lg border text-left text-[0.8125rem] font-medium transition-colors cursor-pointer flex items-center justify-between gap-2 ${btnStyle}`}
              >
                <span className="leading-snug">{optionLabel}</span>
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

      {/* Live Feedback & 1-Tap Study Entry */}
      {isAnswered && (
        <div
          role="status"
          className={`rounded-lg border px-3.5 py-3 text-xs space-y-2 ${
            isCorrect
              ? "bg-emerald-tint/80 border-theme text-emerald-text"
              : "bg-crimson-tint/80 border-theme text-crimson-text"
          }`}
        >
          <p className="font-semibold leading-relaxed">
            {isCorrect
              ? `Chính xác. ${card.srsNote}`
              : `Chưa đúng. Nghĩa phù hợp nhất là "${card.options[card.correctIndex]}".`}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-0.5">
            <Link
              href="/study/listening-speaking"
              className="text-xs font-semibold text-brand-text hover:underline"
            >
              Mở bài học nghe đầu tiên
            </Link>
            <button
              type="button"
              onClick={handleNextCard}
              className="text-xs font-semibold text-main hover:underline cursor-pointer"
            >
              Thử thẻ tiếp theo
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
