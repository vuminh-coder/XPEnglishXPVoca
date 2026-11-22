"use client";

import React from "react";
import {
  Headphones,
  BookOpen,
  Mic,
  PenTool,
} from "lucide-react";
import { ExamPaper } from "@/features/exam-prep/data/exam-papers/types";
import { ExamPaperCover } from "./ExamPaperCover";

export interface ExamPaperCardProps {
  exam: ExamPaper;
  onStartExam: (exam: ExamPaper) => void;
}

export function ExamPaperCard({ exam, onStartExam }: ExamPaperCardProps) {
  const isIelts = exam.type.includes("IELTS");
  const isSpeakingWriting =
    exam.type === "TOEIC_SPEAKING_WRITING" ||
    exam.title.toLowerCase().includes("speaking") ||
    exam.title.toLowerCase().includes("writing");
  const isMini = exam.type === "TOEIC_MINI";
  const maxScoreLabel = isIelts ? "Band 9.0" : "990 Điểm";

  const brandLabel = isIelts
    ? "IELTS"
    : isMini
    ? "MINI SPEED"
    : isSpeakingWriting
    ? "SPEAK & WRITE"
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
      className="w-full text-left flex flex-col gap-2.5 group cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] rounded-xl"
    >
      {/* 1. CLEAN ARTWORK THUMBNAIL (Unboxed, zero text clutter on image) */}
      <ExamPaperCover exam={exam} />

      {/* 2. EDITORIAL TYPOGRAPHY (Direct on warm paper, matching Reading / Dictation) */}
      <div className="space-y-1 px-0.5 min-w-0">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="font-semibold text-[#0059bb] dark:text-sky-400 shrink-0">
              {brandLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{levelBadge}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {exam.supportedSkills.includes("LISTENING") && (
              <Headphones className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" strokeWidth={2} />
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

        <h3 className="text-[14.5px] sm:text-[15px] font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors font-display">
          {exam.title}
        </h3>

        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums pt-0.5">
          <span className="truncate">
            {exam.timeLimitMinutes} phút · {exam.totalQuestions} câu
          </span>
          <span className="font-semibold text-amber-700 dark:text-amber-300 shrink-0 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors">
            {maxScoreLabel}
          </span>
        </div>
      </div>
    </button>
  );
}
