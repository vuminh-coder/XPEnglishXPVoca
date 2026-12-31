import React from "react";
import { Award, RotateCcw, BarChart3, BookOpen, Target } from "lucide-react";
import { ExamPaper } from "@/features/exam-prep/data/exam-papers/types";

export interface ResultMicroHeroBarProps {
  examTitle: string;
  onReturnToHub: () => void;
  selectedExam?: ExamPaper | null;
  onRetakeExam?: (exam: ExamPaper) => void;
  reportTab?: "OVERVIEW" | "REVIEW" | "DIAGNOSTIC";
  setReportTab?: (tab: "OVERVIEW" | "REVIEW" | "DIAGNOSTIC") => void;
}

export function ResultMicroHeroBar({
  examTitle,
  onReturnToHub,
  selectedExam,
  onRetakeExam,
  reportTab = "OVERVIEW",
  setReportTab,
}: ResultMicroHeroBarProps) {
  const tabs: Array<{
    id: "OVERVIEW" | "REVIEW" | "DIAGNOSTIC";
    label: string;
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  }> = [
    {
      id: "OVERVIEW",
      label: "1. Điểm số",
      Icon: BarChart3,
    },
    {
      id: "REVIEW",
      label: "2. Lời giải",
      Icon: BookOpen,
    },
    {
      id: "DIAGNOSTIC",
      label: "3. Lộ trình",
      Icon: Target,
    },
  ];

  return (
    <div className="px-0.5 py-1 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <Award className="w-5 h-5 text-brand-text shrink-0" strokeWidth={1.85} aria-hidden="true" />
        <div className="min-w-0">
          <div className="text-xs font-semibold text-brand-text font-sans truncate">
            Báo cáo kết quả bài thi
          </div>
          <h1 className="text-base sm:text-xl lg:text-[1.375rem] font-bold text-main font-display tracking-tight truncate">
            {examTitle}
          </h1>
        </div>
      </div>

      {/* Desktop Inline Report Tabs + Secondary Actions */}
      <div className="hidden lg:flex items-center gap-2.5 shrink-0">
        {setReportTab && (
          <div
            role="tablist"
            aria-label="Chế độ xem kết quả"
            className="p-1 rounded-full bg-canvas-subtle border border-theme inline-flex items-center gap-1"
          >
            {tabs.map(({ id, label, Icon }) => {
              const active = reportTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setReportTab(id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? "bg-surface text-main shadow-2xs"
                      : "text-sub hover:text-main"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${active ? "text-brand-text" : "text-sub"}`}
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={onReturnToHub}
          className="px-4 py-2 rounded-full bg-surface-input border border-theme text-main text-xs font-semibold hover:bg-surface hover:border-theme-strong cursor-pointer transition-colors flex items-center justify-center font-sans shrink-0"
        >
          ← Danh sách đề
        </button>

        {selectedExam && onRetakeExam && (
          <button
            type="button"
            onClick={() => onRetakeExam(selectedExam)}
            className="px-4 py-2 rounded-full bg-surface-input border border-brand-subtle hover:bg-brand-tint text-brand-text text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer font-sans transition-colors shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <span>Thi lại</span>
          </button>
        )}
      </div>

      {/* Action buttons on mobile/tablet (< lg) */}
      <div className="flex lg:hidden items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onReturnToHub}
          className="px-3 py-1.5 rounded-full bg-surface-input text-xs font-semibold text-main border border-theme"
        >
          ← Đề
        </button>
        {selectedExam && onRetakeExam && (
          <button
            type="button"
            onClick={() => onRetakeExam(selectedExam)}
            className="px-3.5 py-1.5 rounded-full bg-surface-input border border-brand-subtle text-brand-text text-xs font-semibold flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.85} aria-hidden="true" />
            <span>Thi lại</span>
          </button>
        )}
      </div>
    </div>
  );
}
