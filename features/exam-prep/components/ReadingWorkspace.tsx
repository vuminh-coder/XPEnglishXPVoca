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
  const [activePassageTab, setActivePassageTab] = useState<number>(0);
  const [prevQuestionId, setPrevQuestionId] = useState<string>(question.id);
  const [isPassageExpandedMobile, setIsPassageExpandedMobile] = useState<boolean>(true);

  if (question.id !== prevQuestionId) {
    setPrevQuestionId(question.id);
    setActivePassageTab(0);
  }

  const rawPassageText = question.passageText || `[A] Climate change and global warming have emerged as the most pressingly formidable environmental challenges of the twenty-first century. Academic researchers across international institutes continuously monitor atmospheric carbon dioxide concentrations to project long-term weather anomaly patterns.

[B] Renewable energy infrastructure, particularly solar photovoltaics and offshore wind turbine arrays, has experienced exponential technological refinement over the preceding decade. Cost reductions have rendered clean power generation competitive with traditional fossil fuel extraction.

[C] Furthermore, governmental regulatory frameworks play a pivotal role in accelerating clean energy transitions through carbon taxation, subsidies for electric vehicle adoption, and strict industrial emissions caps.`;

  const multiDocSegments = React.useMemo(() => {
    const parts = rawPassageText
      .split(/\n{2,}(?=---\s*\n|\[?(?:Document|Email|Invoice|Notice|Letter|Article|Advertisement|Passage)\s*[23]\b)/i)
      .map((seg) => seg.trim())
      .filter(Boolean);
    return parts.length >= 2 ? parts : [rawPassageText];
  }, [rawPassageText]);

  const activePassageContent =
    multiDocSegments[Math.min(activePassageTab, multiDocSegments.length - 1)] || rawPassageText;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT COLUMN (6/12): UNBOXED PASSAGE HEADER + CLEAN SCROLLABLE READING SURFACE */}
      <div className="lg:col-span-6 space-y-3">
        <div className="flex items-center justify-between border-b border-theme pb-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase font-display text-main">
            <BookOpen className="w-4 h-4 text-brand-text" strokeWidth={2} />
            <span>Bài Đọc ({question.partTitle})</span>
          </div>

          <button
            type="button"
            onClick={() => setIsPassageExpandedMobile(!isPassageExpandedMobile)}
            className="lg:hidden min-h-[2.75rem] px-3 py-1 rounded-lg bg-surface-hover text-xs font-semibold text-sub border border-theme cursor-pointer"
          >
            {isPassageExpandedMobile ? "Thu gọn ▲" : "Xem bài đọc ▼"}
          </button>
        </div>

        {/* Multi-Passage Tabs (rendered strictly when the passage actually contains 2+ documents) */}
        {multiDocSegments.length >= 2 && (
          <div role="tablist" aria-label="Chuyển đoạn văn" className="flex items-center gap-2 border-b border-theme pb-2">
            {multiDocSegments.map((_, docIdx) => (
              <button
                key={docIdx}
                type="button"
                role="tab"
                aria-selected={activePassageTab === docIdx}
                onClick={() => setActivePassageTab(docIdx)}
                className={`min-h-[2.75rem] lg:min-h-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activePassageTab === docIdx
                    ? "bg-brand text-[var(--color-primary-contrast)]"
                    : "text-sub hover:bg-surface-hover hover:text-main"
                }`}
              >
                Tài liệu {docIdx + 1}
              </button>
            ))}
          </div>
        )}

        {/* Single Clean Passage Surface (no double nested box) */}
        <div className={`p-4 rounded-xl bg-canvas-subtle text-main text-sm sm:text-[0.9375rem] font-normal leading-relaxed whitespace-pre-line max-h-[35vh] sm:max-h-[45vh] lg:max-h-[60vh] overflow-y-auto border border-theme tracking-normal antialiased select-text font-sans ${
          !isPassageExpandedMobile ? "hidden lg:block" : "block"
        }`}>
          {activePassageContent}
        </div>
      </div>

      {/* RIGHT COLUMN (6/12): UNBOXED QUESTION PROMPT & BORDERED OPTION TILES */}
      <div className="lg:col-span-6 space-y-3.5">
        <div className="flex items-center justify-between border-b border-theme pb-2.5">
          <span className="text-[0.6875rem] font-bold uppercase tracking-wider text-brand-text font-mono tabular-nums">
            Câu {currentQuestionIndex + 1}/{totalQuestions}
          </span>
        </div>

        <h3 className="text-sm sm:text-base font-bold text-main font-display leading-snug">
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
                className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-[0.8125rem] transition-colors cursor-pointer flex items-center justify-between group ${
                  isSelected
                    ? "bg-brand-tint text-brand-text border-brand ring-1 ring-[var(--color-primary-ring)] font-semibold"
                    : "bg-surface text-main border-theme hover:border-brand/60 hover:bg-brand-tint/40 font-medium"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold border shrink-0 transition-colors ${
                    isSelected
                      ? "bg-brand text-[var(--color-primary-contrast)] border-brand"
                      : "bg-canvas-subtle border-theme text-sub group-hover:border-brand/60 group-hover:text-brand-text"
                  }`}>
                    {opt.key}
                  </span>
                  <span className="leading-snug">{opt.text}</span>
                </div>
                {isSelected && <Check className="w-4 h-4 stroke-[2.5] shrink-0 text-brand-text" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
