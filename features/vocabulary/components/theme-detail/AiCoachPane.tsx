"use client";

import React from "react";
import { Send, ArrowUpRight } from "lucide-react";
import { AiSparkleAvatar } from "@/shared/components/ui";
import { ShimmerText } from "@/shared/components/feedback/SkeletonLoaders";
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

  const dynamicPlaceholder =
    vocabs.length >= 2
      ? `Ví dụ: Phân biệt '${vocabs[0].word}' và '${vocabs[1].word}', hoặc đặt câu mẫu...`
      : vocabs.length === 1
      ? `Ví dụ: Đặt câu giao tiếp tự nhiên với từ '${vocabs[0].word}'...`
      : `Đặt câu hỏi về sắc thái nghĩa hoặc cách dùng từ trong chủ đề ${themeName}...`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuestion.trim() || isAiLoading) return;
    onAiAsk();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (aiQuestion.trim() && !isAiLoading) {
        onAiAsk();
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
      {/* LEFT STAGE (8/12): AI Tutor Composer + Response */}
      <div className="lg:col-span-8 min-w-0 space-y-5">
        <div className="pb-3.5 border-b border-theme flex items-center gap-3">
          <AiSparkleAvatar size="md" isActive={isAiLoading} />
          <div className="min-w-0">
            <h2 className="text-xl sm:text-[1.375rem] font-extrabold tracking-tight text-main font-display">
              Gia sư từ vựng AI
            </h2>
            <p className="text-sm sm:text-[0.9375rem] text-sub">
              Giải thích sắc thái nghĩa, collocation và đặt câu theo ngữ cảnh cho chủ đề {themeName}.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2">
          <label
            htmlFor="vocab-ai-input"
            className="block text-sm font-semibold text-sub"
          >
            Đặt câu hỏi về chủ đề {themeName}
          </label>
          <div className="rounded-[22px] bg-surface-input border border-theme focus-within:bg-surface focus-within:border-brand transition-colors p-3 pl-4 space-y-2">
            <textarea
              id="vocab-ai-input"
              rows={2}
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={dynamicPlaceholder}
              className="w-full bg-transparent text-base font-sans text-main placeholder:text-muted-theme focus:outline-none resize-none leading-relaxed"
            />
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="hidden sm:inline text-xs sm:text-[0.8125rem] text-muted-theme font-sans">
                Enter để gửi · Shift+Enter xuống dòng
              </span>
              <button
                type="submit"
                disabled={!aiQuestion.trim() || isAiLoading}
                className="ml-auto inline-flex items-center gap-2 h-9 px-4 rounded-full bg-brand hover:bg-brand-hover text-white text-sm font-semibold font-sans disabled:bg-surface disabled:text-muted-theme disabled:border disabled:border-theme disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{isAiLoading ? "Đang phân tích..." : "Hỏi AI Tutor"}</span>
              </button>
            </div>
          </div>
        </form>

        {isAiLoading ? (
          <div
            aria-live="polite"
            className="rounded-[20px] bg-surface-input border border-theme p-4 space-y-2.5"
          >
            <ShimmerText className="h-3.5 w-40 rounded" />
            <ShimmerText className="h-3.5 w-full rounded" />
            <ShimmerText className="h-3.5 w-5/6 rounded" />
            <ShimmerText className="h-3.5 w-2/3 rounded opacity-75" />
          </div>
        ) : aiResponse ? (
          <div className="rounded-[20px] bg-surface-input border border-theme p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center gap-2">
              <AiSparkleAvatar size="sm" />
              <span className="text-sm font-bold font-sans text-brand-text">
                Phản hồi từ XP Mentor
              </span>
            </div>
            <div className="text-[0.9375rem] sm:text-base leading-relaxed font-sans text-main whitespace-pre-line">
              {aiResponse}
            </div>
          </div>
        ) : (
          <div className="pl-4 border-l-2 border-theme py-1 text-sm sm:text-[0.9375rem] text-sub leading-relaxed">
            Nhập thắc mắc của bạn hoặc chọn nhanh một gợi ý hay từ vựng sẵn có để AI phân tích ngữ cảnh sử dụng thực tế.
          </div>
        )}
      </div>

      {/* RIGHT RAIL (4/12): Quick Prompts & One-Click Theme Vocabulary Bank */}
      <aside className="lg:col-span-4 lg:border-l lg:border-theme lg:pl-7 space-y-5 min-w-0 pt-5 lg:pt-0 border-t lg:border-t-0 border-theme">
        <div className="space-y-2">
          <p className="text-xs sm:text-[0.8125rem] font-bold uppercase tracking-wider text-muted-theme">
            Gợi ý câu hỏi nhanh
          </p>
          <div className="divide-y divide-[var(--xp-border)] border-y border-theme">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isAiLoading}
                onClick={() => onAiAsk(prompt)}
                className="w-full py-2.5 px-1 flex items-center justify-between gap-3 text-left text-sm font-medium font-sans text-sub hover:text-brand-text disabled:opacity-50 transition-colors cursor-pointer group"
              >
                <span className="leading-snug">{prompt}</span>
                <ArrowUpRight className="w-4 h-4 text-muted-theme group-hover:text-brand-text shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {vocabs.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-xs sm:text-[0.8125rem] font-bold uppercase tracking-wider text-muted-theme">
              Hỏi sâu theo từ ({vocabs.length} từ)
            </p>
            <div className="flex flex-wrap gap-2 max-h-[14rem] overflow-y-auto pr-1">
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
                  className="h-8 sm:h-9 px-3.5 rounded-full border border-theme bg-surface-input text-[0.8125rem] sm:text-sm font-semibold font-sans text-sub hover:bg-surface hover:border-brand/50 hover:text-brand-text disabled:opacity-50 cursor-pointer transition-colors"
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
