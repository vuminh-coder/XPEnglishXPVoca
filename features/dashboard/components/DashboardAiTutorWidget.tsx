"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Loader2, Volume2 } from "lucide-react";
import { speakLessonText } from "@/shared/utils/ttsEngine";
import { FormattedAiText } from "@/shared/components/FormattedAiText";
import { useNotificationStore } from "@/stores/notificationStore";

export interface DashboardAiTutorWidgetProps {
  aiQuestion?: string;
  setAiQuestion?: (q: string) => void;
  isAiLoading?: boolean;
  aiAnswer?: string | null;
  handleQuickAskSubmit?: (e: React.FormEvent) => Promise<void>;
  onXpAwarded?: (
    xp: number,
    profile?: { totalXp?: number; level?: number; title?: string | null; coins?: number }
  ) => void;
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
        const xpEarned = typeof data.xpAwarded === "number" ? data.xpAwarded : 0;
        if (xpEarned > 0) {
          onXpAwarded?.(xpEarned, data.profile);
        } else if (data.xpCapReached) {
          useNotificationStore.getState().addToast({
            type: "info",
            title: "Đã đạt mốc +50 XP AI hôm nay",
            message: "Bạn vẫn có thể tiếp tục hỏi đáp với AI Tutor bình thường.",
          });
        }
      } else if (res.status === 429) {
        useNotificationStore.getState().addToast({
          type: "warning",
          title: "Gửi câu hỏi AI quá nhanh",
          message: data?.error || "Vui lòng đợi giây lát trước khi hỏi tiếp.",
        });
        setInternalAnswer(data?.error || "Hệ thống AI đang bận. Vui lòng thử lại sau giây lát.");
      } else {
        setInternalAnswer("Trợ lý AI hiện chưa phản hồi được. Bạn hãy thử gửi lại câu hỏi sau vài giây.");
      }
    } catch {
      setInternalAnswer("Kết nối mạng đang gián đoạn. Kiểm tra lại đường truyền rồi thử gửi lại câu hỏi.");
    } finally {
      setInternalLoading(false);
    }
  };

  const hasActiveResponse = Boolean(aiAnswer || isAiLoading);

  return (
    <div
      id="dashboard-ai-tutor-widget"
      className="flex flex-col justify-between space-y-3"
    >
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Bot className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-semibold text-main truncate">
            Hỏi nhanh AI
          </h3>
        </div>
      </div>

      {/* Form Input with Full Box Border */}
      <form onSubmit={handleInternalSubmit} className="space-y-2.5 shrink-0">
        <div>
          <label htmlFor="ai-prompt-input" className="block text-xs font-medium text-sub mb-1.5">
            Hỏi nhanh từ vựng, ngữ pháp hoặc dịch thuật
          </label>
          <div className="flex gap-2">
            <input
              id="ai-prompt-input"
              type="text"
              className="flex-1 min-w-0 h-10 px-3.5 text-sm font-normal rounded-lg bg-surface-input border border-theme-strong text-main focus:outline-none focus:border-brand focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-colors placeholder:text-muted-theme"
              placeholder="Ví dụ: phân biệt affect và effect"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
            />
            <button
              type="submit"
              aria-label="Gửi câu hỏi"
              disabled={isAiLoading || !aiQuestion.trim()}
              className={`h-10 px-4 rounded-lg font-semibold text-xs sm:text-sm flex items-center gap-1.5 shrink-0 transition-colors ${
                aiQuestion.trim()
                  ? "bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] cursor-pointer"
                  : "bg-canvas-subtle text-muted-theme border border-theme cursor-not-allowed"
              }`}
            >
              {isAiLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Gửi câu</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Concise Quick Prompt Suggestion Chips */}
        {!hasActiveResponse && (
          <div
            data-testid="ai-suggestion-chips"
            className="flex flex-wrap items-center gap-1.5 max-w-full"
          >
            {[
              "affect vs effect",
              "Mẹo nối âm TOEIC",
              "Hiện tại hoàn thành",
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setAiQuestion(chip)}
                className="min-h-[2.25rem] sm:min-h-0 px-3 py-1 rounded-lg bg-surface hover:bg-surface-hover border border-theme text-sub hover:text-main text-xs font-medium transition-colors cursor-pointer max-w-full text-left leading-tight"
              >
                {chip}
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Live Region for Loading & Answer Area (Borderless recessed paper well) */}
      <div role="status" aria-live="polite" className={hasActiveResponse ? "flex-1 flex flex-col min-h-0" : "sr-only"}>
        <AnimatePresence>
          {isAiLoading && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="p-4 rounded-xl bg-canvas-subtle space-y-2.5 flex-1 flex flex-col justify-center min-h-[8rem]"
            >
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-brand-text" aria-hidden="true" />
                <span className="text-xs font-semibold text-brand-text">
                  Trợ lý AI đang chuẩn bị giải thích...
                </span>
              </div>
              <div className="space-y-2 pt-1">
                <div className="h-3.5 w-full rounded bg-surface-hover animate-pulse" />
                <div className="h-3.5 w-4/5 rounded bg-surface-hover animate-pulse" />
              </div>
            </motion.div>
          )}

          {aiAnswer && !isAiLoading && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="p-4 rounded-xl bg-canvas-subtle text-sm font-normal text-main leading-[1.55] flex-1 min-h-0 max-h-[20rem] flex flex-col overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-theme pb-2 shrink-0">
                <span className="font-semibold text-brand-text flex items-center gap-1.5 text-xs">
                  <Bot className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
                  <span>Phản hồi từ AI</span>
                </span>
                <button
                  type="button"
                  onClick={() => speakLessonText(aiAnswer, { rate: 1.0 })}
                  className="min-h-[2.25rem] sm:min-h-0 px-2.5 py-1 rounded-lg bg-surface border border-theme text-brand-text hover:bg-surface-hover text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  title="Nghe phát âm"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Nghe</span>
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto pr-1 select-text pt-2 space-y-1 max-w-[64ch]">
                <FormattedAiText content={aiAnswer} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
});
