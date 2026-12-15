import React from "react";
import { Award, RotateCcw, BarChart3, BookOpen, Brain } from "lucide-react";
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
    icon: React.ReactNode;
  }> = [
    {
      id: "OVERVIEW",
      label: "1. Điểm Số",
      icon: <BarChart3 className="w-3.5 h-3.5 text-brand-text" />,
    },
    {
      id: "REVIEW",
      label: "2. Lời Giải",
      icon: <BookOpen className="w-3.5 h-3.5 text-emerald-text" />,
    },
    {
      id: "DIAGNOSTIC",
      label: "3. Lộ Trình AI",
      icon: <Brain className="w-3.5 h-3.5 text-ai-accent" />,
    },
  ];

  return (
    <div className="px-0.5 py-1 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <Award className="w-5 h-5 text-brand-text shrink-0" strokeWidth={2} />
        <div className="min-w-0">
          <div className="text-[0.65625rem] font-semibold text-brand-text uppercase tracking-wider font-sans truncate">
            Báo Cáo Kết Quả • Xem Lại Lời Giải
          </div>
          <h1 className="text-sm sm:text-base lg:text-lg font-extrabold text-main font-display truncate">
            {examTitle}
          </h1>
        </div>
      </div>

      {/* Desktop Inline Report Tabs + Primary Actions (since AppTopHeader is lg:hidden) */}
      <div className="hidden lg:flex items-center gap-3 shrink-0">
        {setReportTab && (
          <div className="p-1 rounded-xl bg-canvas-subtle border border-theme inline-flex items-center gap-1">
            {tabs.map((tab) => {
              const active = reportTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReportTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? "bg-surface text-main shadow-2xs"
                      : "text-sub hover:text-main"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={onReturnToHub}
          className="px-3.5 py-2 rounded-xl bg-surface border border-theme text-main text-xs font-semibold hover:bg-surface-hover cursor-pointer transition-colors flex items-center justify-center font-sans active:scale-95 shrink-0"
        >
          ← Danh Sách Đề
        </button>

        {selectedExam && onRetakeExam && (
          <button
            type="button"
            onClick={() => onRetakeExam(selectedExam)}
            className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover active:scale-95 text-[var(--color-primary-contrast)] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer font-display transition-all shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
            <span>Thi Lại</span>
          </button>
        )}
      </div>

      {/* Action buttons on mobile/tablet (< lg) */}
      <div className="flex lg:hidden items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onReturnToHub}
          className="min-h-[2.75rem] px-3 py-1.5 rounded-xl bg-surface-hover text-xs font-semibold text-main border border-theme flex items-center"
        >
          ← Đề
        </button>
        {selectedExam && onRetakeExam && (
          <button
            type="button"
            onClick={() => onRetakeExam(selectedExam)}
            className="min-h-[2.75rem] px-3.5 py-1.5 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs font-semibold flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Thi Lại</span>
          </button>
        )}
      </div>
    </div>
  );
}
