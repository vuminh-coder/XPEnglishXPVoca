"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Loader2, Volume2 } from "lucide-react";
import { speakLessonText } from "@/shared/utils/ttsEngine";
import { FormattedAiText } from "@/shared/components/FormattedAiText";

export interface DashboardAiTutorWidgetProps {
  aiQuestion?: string;
  setAiQuestion?: (q: string) => void;
  isAiLoading?: boolean;
  aiAnswer?: string | null;
  handleQuickAskSubmit?: (e: React.FormEvent) => Promise<void>;
  onXpAwarded?: (xp: number) => void;
}

export const DashboardAiTutorWidget = React.memo(function DashboardAiTutorWidget({
  aiQuestion: controlledQuestion,
  setAiQuestion: setControlledQuestion,
  isAiLoading: controlledLoading,
  aiAnswer: controlledAnswer,
  handleQuickAskSubmit: controlledSubmit,
  onXpAwarded,
}: DashboardAiTutorWidgetProps) {
  const [internalQuestion, setInternalQuestion] = useState("");
  const [internalAnswer, setInternalAnswer] = useState<string | null>(null);
  const [internalLoading, setInternalLoading] = useState(false);

  const aiQuestion = controlledQuestion ?? internalQuestion;
  const setAiQuestion = setControlledQuestion ?? setInternalQuestion;
  const isAiLoading = controlledLoading ?? internalLoading;
  const aiAnswer = controlledAnswer !== undefined ? controlledAnswer : internalAnswer;

  const handleInternalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (controlledSubmit) {
      await controlledSubmit(e);
      return;
    }
    if (!aiQuestion.trim() || isAiLoading) return;

    setInternalLoading(true);
    setInternalAnswer(null);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "quick_ask",
          messages: [
            {
              role: "user",
              text: aiQuestion,
            },
          ],
        }),
      });
      const data = await res.json();
      if (data.success && data.reply) {
        setInternalAnswer(data.reply);
        const xpEarned = data.xpAwarded || 10;
        onXpAwarded?.(xpEarned);
      } else {
        setInternalAnswer("AI Tutor đang bận. Vui lòng gửi lại câu hỏi sau giây lát.");
      }
    } catch {
      setInternalAnswer("Không có kết nối mạng. Vui lòng kiểm tra lại đường truyền.");
    } finally {
      setInternalLoading(false);
    }
  };

  const hasActiveResponse = Boolean(aiAnswer || isAiLoading);

  return (
    <div
      id="dashboard-ai-tutor-widget"
      className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-md shadow-slate-200/50 dark:shadow-black/40 flex flex-col justify-between ${
        hasActiveResponse ? "gap-2.5 flex-1" : "space-y-3"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-purple-600 dark:bg-purple-600/90 text-white flex items-center justify-center shrink-0 shadow-xs">
            <Bot className="w-4 h-4 stroke-[2.2]" />
          </span>
          <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-display truncate">
            Hỏi Đáp Nhanh Cùng AI Tutor
          </h3>
        </div>
      </div>

      {/* Form Input */}
      <form onSubmit={handleInternalSubmit} className="space-y-2.5 shrink-0">
        <div>
          <label
            htmlFor="ai-prompt-input"
            className="text-xs font-medium text-slate-600 dark:text-slate-400 block mb-1.5"
          >
            Hỏi nhanh từ vựng, ngữ pháp hoặc dịch thuật
          </label>
          <div className="flex gap-2">
            <input
              id="ai-prompt-input"
              type="text"
              className="flex-1 min-w-0 h-10 px-3.5 text-xs sm:text-sm font-medium rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white focus:outline-none focus:border-purple-600 dark:focus:border-purple-400 focus:ring-2 focus:ring-purple-500/15 transition-all placeholder:text-slate-400"
              placeholder="VD: Phân biệt 'affect' và 'effect'?"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
            />
            <button
              type="submit"
              aria-label="Gửi câu hỏi"
              disabled={isAiLoading || !aiQuestion.trim()}
              className={`h-10 px-3.5 sm:px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 shrink-0 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600 ${
                aiQuestion.trim()
                  ? "bg-purple-600 hover:bg-purple-700 text-white shadow-xs cursor-pointer"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed"
              }`}
            >
              {isAiLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Gửi câu hỏi</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Quick Prompt Suggestion Pills (wrap cleanly on all viewports so mobile pills are never clipped) */}
        {!hasActiveResponse && (
          <div
            data-testid="ai-suggestion-chips"
            className="flex flex-wrap items-center gap-1.5 max-w-full"
          >
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0 mr-0.5">
              Gợi ý:
            </span>
            {[
              "Phân biệt affect & effect",
              "Mẹo nghe nối âm TOEIC",
              "Thì Hiện tại hoàn thành",
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setAiQuestion(chip)}
                className="px-2.5 py-1 rounded-full bg-purple-50/75 hover:bg-purple-100/90 dark:bg-purple-950/35 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer max-w-full text-left leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
              >
                {chip}
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Live Region for Loading & Answer Area */}
      <div role="status" aria-live="polite" className={hasActiveResponse ? "flex-1 flex flex-col min-h-0" : "sr-only"}>
        <AnimatePresence>
          {isAiLoading && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 space-y-2.5 flex-1 flex flex-col justify-center min-h-[160px]"
            >
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400 animate-pulse" />
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400 font-display">
                  AI Tutor đang tư duy & giải nghĩa...
                </span>
              </div>
              <div className="space-y-2 pt-1">
                <div className="h-3.5 w-full rounded-md bg-slate-200/80 dark:bg-slate-800/80 animate-pulse" />
                <div className="h-3.5 w-4/5 rounded-md bg-slate-200/80 dark:bg-slate-800/80 animate-pulse" />
                <div className="h-3.5 w-2/3 rounded-md bg-slate-200/80 dark:bg-slate-800/80 animate-pulse" />
              </div>
            </motion.div>
          )}

          {aiAnswer && !isAiLoading && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-950/70 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed flex-1 min-h-0 max-h-[320px] flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/70 pb-2 shrink-0 sticky top-0 bg-slate-50/80 dark:bg-slate-950/70 backdrop-blur-xs z-10 -mx-1 px-1">
                <span className="font-extrabold text-purple-600 dark:text-purple-400 flex items-center gap-1.5 text-xs font-display">
                  <Bot className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>Phản hồi từ AI Tutor</span>
                </span>
                <button
                  type="button"
                  onClick={() => speakLessonText(aiAnswer, { rate: 1.0 })}
                  className="px-2 py-1 rounded-md text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 bg-purple-100/70 dark:bg-purple-950/60 border border-purple-200/70 dark:border-purple-800/70 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-600"
                  title="Nghe phát âm"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Nghe</span>
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto pr-1 select-text pt-2 space-y-1">
                <FormattedAiText content={aiAnswer} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});
