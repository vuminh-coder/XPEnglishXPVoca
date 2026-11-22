"use client";

import React, { useState } from "react";
import { BookOpen, Check } from "lucide-react";
import { ExamQuestion } from "@/features/exam-prep";

interface ReadingWorkspaceProps {
  question: ExamQuestion;
  currentQuestionIndex: number;
  totalQuestions: number;
  userChoice?: "A" | "B" | "C" | "D";
  onSelectAnswer: (choice: "A" | "B" | "C" | "D") => void;
}

export function ReadingWorkspace({
  question,
  currentQuestionIndex,
  totalQuestions,
  userChoice,
  onSelectAnswer
}: ReadingWorkspaceProps) {
  const [activePassageTab, setActivePassageTab] = useState<number>(1);
  const [isPassageExpandedMobile, setIsPassageExpandedMobile] = useState<boolean>(true);

  const samplePassageText = question.passageText || `[A] Climate change and global warming have emerged as the most pressingly formidable environmental challenges of the twenty-first century. Academic researchers across international institutes continuously monitor atmospheric carbon dioxide concentrations to project long-term weather anomaly patterns.

[B] Renewable energy infrastructure, particularly solar photovoltaics and offshore wind turbine arrays, has experienced exponential technological refinement over the preceding decade. Cost reductions have rendered clean power generation competitive with traditional fossil fuel extraction.

[C] Furthermore, governmental regulatory frameworks play a pivotal role in accelerating clean energy transitions through carbon taxation, subsidies for electric vehicle adoption, and strict industrial emissions caps.`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT COLUMN (6/12): UNBOXED PASSAGE HEADER + CLEAN SCROLLABLE READING SURFACE */}
      <div className="lg:col-span-6 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase font-display text-slate-900 dark:text-white">
            <BookOpen className="w-4 h-4 text-[#0059bb] dark:text-sky-400" strokeWidth={2} />
            <span>Bài Đọc ({question.partTitle})</span>
          </div>

          <button
            type="button"
            onClick={() => setIsPassageExpandedMobile(!isPassageExpandedMobile)}
            className="lg:hidden px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 cursor-pointer"
          >
            {isPassageExpandedMobile ? "Thu gọn ▲" : "Xem bài đọc ▼"}
          </button>
        </div>

        {/* TOEIC Part 7 Multi-Passage Underline Tabs */}
        {question.partNumber === 7 && (
          <div className="flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-2">
            <button
              type="button"
              onClick={() => setActivePassageTab(1)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activePassageTab === 1
                  ? "bg-[#0059bb] text-white"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              Email 1
            </button>
            <button
              type="button"
              onClick={() => setActivePassageTab(2)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activePassageTab === 2
                  ? "bg-[#0059bb] text-white"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              Invoice 2
            </button>
          </div>
        )}

        {/* Single Clean Passage Surface (no double nested box) */}
        <div className={`p-4 rounded-xl bg-slate-50/75 dark:bg-slate-900/70 text-slate-900 dark:text-slate-100 text-sm sm:text-[15px] font-normal leading-relaxed whitespace-pre-line max-h-[35vh] sm:max-h-[45vh] lg:max-h-[60vh] overflow-y-auto border border-slate-200/80 dark:border-slate-800 tracking-normal antialiased select-text font-sans ${
          !isPassageExpandedMobile ? "hidden lg:block" : "block"
        }`}>
          {samplePassageText}
        </div>
      </div>

      {/* RIGHT COLUMN (6/12): UNBOXED QUESTION PROMPT & BORDERED OPTION TILES */}
      <div className="lg:col-span-6 space-y-3.5">
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400 font-mono tabular-nums">
            Câu {currentQuestionIndex + 1}/{totalQuestions}
          </span>
        </div>

        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-display leading-snug">
          {question.questionText}
        </h3>

        <div className="space-y-2.5 pt-1">
          {question.options.map((opt) => {
            const isSelected = userChoice === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onSelectAnswer(opt.key)}
                className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-[13px] transition-colors cursor-pointer flex items-center justify-between group ${
                  isSelected
                    ? "bg-blue-50/85 dark:bg-blue-950/55 text-[#0059bb] dark:text-sky-200 border-[#0059bb] ring-1 ring-[#0059bb]/25 font-semibold"
                    : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200/90 dark:border-slate-800 hover:border-[#0059bb]/60 hover:bg-blue-50/30 dark:hover:bg-blue-950/30 font-medium"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold border shrink-0 transition-colors ${
                    isSelected
                      ? "bg-[#0059bb] text-white border-[#0059bb]"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 group-hover:border-[#0059bb]/60 group-hover:text-[#0059bb]"
                  }`}>
                    {opt.key}
                  </span>
                  <span className="leading-snug">{opt.text}</span>
                </div>
                {isSelected && <Check className="w-4 h-4 stroke-[2.5] shrink-0 text-[#0059bb] dark:text-sky-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
