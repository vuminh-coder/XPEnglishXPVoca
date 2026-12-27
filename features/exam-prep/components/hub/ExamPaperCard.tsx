"use client";

import React from "react";
import {
  Headphones,
  BookOpen,
  Mic,
  PenTool,
  Check,
} from "lucide-react";
import { ExamPaper } from "@/features/exam-prep/data/exam-papers/types";
import { ExamPaperCatalogCard } from "@/features/exam-prep/data/examCatalogTaxonomy";
import { ExamPaperCover } from "./ExamPaperCover";

export interface ExamPaperCardProps {
  exam: ExamPaper | ExamPaperCatalogCard;
  onStartExam: (exam: ExamPaper | ExamPaperCatalogCard) => void;
  showProgress?: boolean;
}

export function ExamPaperCard({
  exam,
  onStartExam,
  showProgress = false,
}: ExamPaperCardProps) {
  const isIelts = exam.type.includes("IELTS");
  const isSpeakingWriting =
    exam.type === "TOEIC_SPEAKING_WRITING" ||
    exam.title.toLowerCase().includes("speaking") ||
    exam.title.toLowerCase().includes("writing");
  const isMini = exam.type === "TOEIC_MINI";
  const maxScoreLabel = isIelts ? "Band 9.0" : "990 Điểm";
  const catalogCard = exam as ExamPaperCatalogCard;
  const isCompleted = Boolean(showProgress && catalogCard.isCompleted);

  const brandLabel = isIelts
    ? "IELTS"
    : isMini
    ? "MINI"
    : isSpeakingWriting
    ? "S&W"
    : "TOEIC";

  const levelBadge =
    exam.level === "Beginner"
      ? "A2"
      : exam.level === "Intermediate"
      ? "B1–B2"
      : "C1";

  return (
    <button
      type="button"
      onClick={() => onStartExam(exam)}
      aria-label={`Vào thi ${exam.title}`}
      className="w-full text-left flex flex-col gap-2.5 group cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-[20px]"
    >
      {/* 1. CLEAN ARTWORK THUMBNAIL (Unboxed, zero text clutter on image) */}
      <ExamPaperCover exam={exam as ExamPaper} />

      {/* 2. EDITORIAL TYPOGRAPHY (Direct on warm paper, height-matched to ExamCategorySectionSkeleton) */}
      <div className="space-y-1 px-0.5 min-w-0">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-sub">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="font-semibold text-brand-text shrink-0">
              {brandLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{levelBadge}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {exam.supportedSkills.includes("LISTENING") && (
              <Headphones className="w-3.5 h-3.5 text-brand-text" strokeWidth={2} />
            )}
            {exam.supportedSkills.includes("READING") && (
              <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2} />
            )}
            {exam.supportedSkills.includes("SPEAKING") && (
              <Mic className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" strokeWidth={2} />
            )}
            {exam.supportedSkills.includes("WRITING") && (
              <PenTool className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" strokeWidth={2} />
            )}
          </div>
        </div>

        <h3 className="text-[0.90625rem] sm:text-[0.9375rem] font-bold text-main leading-snug line-clamp-2 min-h-[2.75em] group-hover:text-brand-text transition-colors font-display">
          {exam.title}
        </h3>

        <div className="flex items-center justify-between gap-1.5 text-[0.6875rem] sm:text-xs text-sub tabular-nums pt-0.5">
          <span className="truncate">
            {exam.timeLimitMinutes}p · {exam.totalQuestions} câu
          </span>
          {isCompleted ? (
            <span className="inline-flex items-center gap-0.5 font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
              <Check className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
              <span>
                {typeof catalogCard.bestScore === "number"
                  ? `${catalogCard.bestScore} đ`
                  : "Đã thi"}
              </span>
            </span>
          ) : (
            <span className="font-semibold text-amber-700 dark:text-amber-300 shrink-0 group-hover:text-brand-text transition-colors">
              {maxScoreLabel}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
