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
      icon: <BarChart3 className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />,
    },
    {
      id: "REVIEW",
      label: "2. Lời Giải",
      icon: <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
    },
    {
      id: "DIAGNOSTIC",
      label: "3. Lộ Trình AI",
      icon: <Brain className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />,
    },
  ];

  return (
    <div className="px-0.5 py-1 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <Award className="w-5 h-5 text-[#0059bb] dark:text-sky-400 shrink-0" strokeWidth={2} />
        <div className="min-w-0">
          <div className="text-[10.5px] font-semibold text-[#0059bb] dark:text-sky-400 uppercase tracking-wider font-sans truncate">
            Báo Cáo Kết Quả • Xem Lại Lời Giải
          </div>
          <h1 className="text-sm sm:text-base lg:text-lg font-extrabold text-slate-900 dark:text-white font-display truncate">
            {examTitle}
          </h1>
        </div>
      </div>

      {/* Desktop Inline Report Tabs + Primary Actions (since AppTopHeader is lg:hidden) */}
      <div className="hidden lg:flex items-center gap-3 shrink-0">
        {setReportTab && (
          <div className="p-1 rounded-xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 inline-flex items-center gap-1">
            {tabs.map((tab) => {
              const active = reportTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReportTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    active
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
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
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors flex items-center justify-center font-sans active:scale-95 shrink-0"
        >
          ← Danh Sách Đề
        </button>

        {selectedExam && onRetakeExam && (
          <button
            type="button"
            onClick={() => onRetakeExam(selectedExam)}
            className="px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004696] active:scale-95 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer font-display transition-all shrink-0"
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
          className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700"
        >
          ← Đề
        </button>
        {selectedExam && onRetakeExam && (
          <button
            type="button"
            onClick={() => onRetakeExam(selectedExam)}
            className="px-3 py-1.5 rounded-xl bg-[#0059bb] text-white text-[11px] font-semibold flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Thi Lại</span>
          </button>
        )}
      </div>
    </div>
  );
}
