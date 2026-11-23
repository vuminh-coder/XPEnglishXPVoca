"use client";

import React from "react";
import { Send, ArrowUpRight } from "lucide-react";
import { AiSparkleAvatar } from "@/shared/components/ui";
import { VocabItemData } from "../shared/VocabCardItem";

export interface AiCoachPaneProps {
  themeName: string;
  aiQuestion: string;
  setAiQuestion: (question: string) => void;
  aiResponse: string | null;
  isAiLoading: boolean;
  onAiAsk: (queryText?: string) => void;
  vocabs?: VocabItemData[];
}

/**
 * Balanced 8/12 + 4/12 editorial AI Tutor workspace for contextual vocabulary inquiry.
 */
export function AiCoachPane({
  themeName,
  aiQuestion,
  setAiQuestion,
  aiResponse,
  isAiLoading,
  onAiAsk,
  vocabs = [],
}: AiCoachPaneProps) {
  const quickPrompts = [
    `Cho 3 ví dụ thực tế cho các từ trọng tâm trong chủ đề ${themeName}`,
    `Phân biệt ngữ cảnh sử dụng các từ dễ nhầm trong ${themeName}`,
    `Gợi ý mẹo ghi nhớ nhanh và phát âm chuẩn cho chủ đề ${themeName}`,
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim() || isAiLoading) return;
    onAiAsk();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
      {/* LEFT STAGE (8/12): AI Tutor Composer + Response */}
      <div className="lg:col-span-8 min-w-0 space-y-5">
        <div className="pb-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center gap-3">
          <AiSparkleAvatar size="md" isActive={isAiLoading} />
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
              Gia sư từ vựng AI
            </h2>
            <p className="text-[13px] text-slate-500 dark:text-slate-400">
              Giải thích sắc thái nghĩa, collocation và đặt câu theo ngữ cảnh cho chủ đề {themeName}.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <label
            htmlFor="vocab-ai-input"
            className="block text-[12.5px] font-semibold text-slate-700 dark:text-slate-300"
          >
            Đặt câu hỏi về chủ đề {themeName}
          </label>
          <textarea
            id="vocab-ai-input"
            rows={4}
            value={aiQuestion}
            onChange={(e) => setAiQuestion(e.target.value)}
            placeholder="Ví dụ: Phân biệt 'number' và 'digit', hoặc đặt câu giao tiếp trang trọng..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-[13.5px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] dark:focus:border-sky-400 resize-y transition-colors"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!aiQuestion.trim() || isAiLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0059bb] hover:bg-[#004696] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-[13px] font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isAiLoading ? "Đang phân tích..." : "Hỏi AI Tutor"}</span>
            </button>
          </div>
        </form>

        {isAiLoading ? (
          <div
            aria-live="polite"
            className="pl-4 border-l-2 border-[#0059bb]/40 dark:border-sky-400/40 space-y-2.5 py-1"
          >
            <div className="h-3.5 w-40 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
            <div className="h-3.5 w-full rounded bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
            <div className="h-3.5 w-5/6 rounded bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
            <div className="h-3.5 w-2/3 rounded bg-slate-200/60 dark:bg-slate-800 animate-pulse" />
          </div>
        ) : aiResponse ? (
          <div className="pl-4 border-l-2 border-[#0059bb] dark:border-sky-400 py-1 space-y-2.5">
            <div className="flex items-center gap-2">
              <AiSparkleAvatar size="sm" />
              <span className="text-[12px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400">
                Phản hồi từ XP Mentor
              </span>
            </div>
            <div className="text-[14px] leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
              {aiResponse}
            </div>
          </div>
        ) : (
          <div className="pl-4 border-l-2 border-slate-200 dark:border-slate-800 py-1 text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Nhập thắc mắc của bạn hoặc chọn nhanh một gợi ý hay một từ bên phải để AI phân tích ngữ cảnh sử dụng thực tế.
          </div>
        )}
      </div>

      {/* RIGHT RAIL (4/12): Quick Prompts & One-Click Theme Vocabulary Bank */}
      <aside className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-7 space-y-5 min-w-0 pt-5 lg:pt-0 border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Gợi ý câu hỏi nhanh
          </p>
          <div className="divide-y divide-slate-200/75 dark:divide-slate-800/80 border-y border-slate-200/75 dark:border-slate-800/80">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isAiLoading}
                onClick={() => onAiAsk(prompt)}
                className="w-full py-2.5 px-1 flex items-center justify-between gap-3 text-left text-[13px] font-medium text-slate-700 dark:text-slate-200 hover:text-[#0059bb] dark:hover:text-sky-400 disabled:opacity-50 transition-colors cursor-pointer group"
              >
                <span className="leading-snug">{prompt}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {vocabs.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Hỏi sâu theo từ ({vocabs.length} từ)
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-[210px] overflow-y-auto pr-1">
              {vocabs.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={isAiLoading}
                  onClick={() =>
                    onAiAsk(
                      `Giải thích cách dùng, phát âm và đặt 2 câu ví dụ thực tế với từ "${v.word}" (${v.definitionVn}) trong chủ đề ${themeName}.`
                    )
                  }
                  className="h-7 px-2.5 rounded-lg border border-slate-200/85 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#0059bb]/50 dark:hover:border-sky-400/50 hover:text-[#0059bb] dark:hover:text-sky-400 disabled:opacity-50 cursor-pointer transition-colors"
                >
                  {v.word}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
