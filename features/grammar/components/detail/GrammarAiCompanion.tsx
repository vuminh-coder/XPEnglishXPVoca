"use client";

import React, { useEffect, useRef } from "react";
import { ArrowUpRight, Loader2, RotateCcw, Send, X } from "lucide-react";
import { AiSparkleAvatar } from "@/shared/components/ui/AiSparkleIcon";
import { GrammarChatMessage } from "../../types/grammarTypes";

export interface GrammarAiCompanionProps {
  topicName: string;
  chatMessages: GrammarChatMessage[];
  chatInput: string;
  setChatInput: (val: string) => void;
  chatLoading: boolean;
  onSendMessage: (text: string) => void;
  onClearChat?: () => void;
  prompts: string[];
  className?: string;
}

export function GrammarAiCompanion({
  topicName,
  chatMessages,
  chatInput,
  setChatInput,
  chatLoading,
  onSendMessage,
  onClearChat,
  prompts,
  className = "",
}: GrammarAiCompanionProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!chatInput && textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.overflowY = "hidden";
    }
  }, [chatInput]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setChatInput(e.target.value);
    const el = e.target;
    el.style.height = "auto";
    const nextHeight = Math.min(Math.max(el.scrollHeight, 22), 88);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > 88 ? "auto" : "hidden";
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (chatInput.trim() && !chatLoading) {
      onSendMessage(chatInput);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <aside
      aria-label="Trợ lý AI Tutor ngữ pháp"
      className={`space-y-4 ${className}`}
    >
      {/* Unboxed Header with 4-point Diamond Mark matching AI Conversation */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-theme">
        <div className="flex items-center gap-2.5 min-w-0">
          <AiSparkleAvatar label="AI Tutor" isActive={chatLoading} size="sm" />
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-main font-display">
              AI Tutor · Ngữ pháp
            </h2>
            <p className="text-xs text-sub truncate">
              Hỏi đáp trực tiếp về {topicName}
            </p>
          </div>
        </div>

        {chatMessages.length > 0 && onClearChat && (
          <button
            type="button"
            onClick={onClearChat}
            title="Xóa đoạn hội thoại"
            aria-label="Xóa hội thoại AI Tutor"
            className="min-h-8 sm:min-h-7 px-3 rounded-full text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Mới</span>
          </button>
        )}
      </div>

      {/* Conversation History OR Unboxed Editorial Hairline Prompt Links */}
      {chatMessages.length === 0 ? (
        <div className="space-y-1.5">
          <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme">
            Gợi ý câu hỏi nhanh
          </p>
          <div className="divide-y divide-[var(--xp-border)] border-t border-theme">
            {prompts.map((promptText, idx) => (
              <button
                key={`${promptText}-${idx}`}
                type="button"
                disabled={chatLoading}
                onClick={() => onSendMessage(promptText)}
                className="w-full min-h-[44px] py-2.5 flex items-center justify-between gap-2 text-left text-xs sm:text-[0.8125rem] font-medium text-sub hover:text-brand-text cursor-pointer transition-colors group disabled:opacity-50"
              >
                <span className="leading-snug">{promptText}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-muted-theme group-hover:text-brand-text shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[22.5rem] overflow-y-auto pr-1">
          {chatMessages.map((msg, idx) => {
            const isUser = msg.role === "user";
            return (
              <div
                key={idx}
                className={`flex ${isUser ? "justify-end" : "justify-start items-end gap-2"}`}
              >
                {!isUser && <AiSparkleAvatar label="AI Tutor" size="sm" className="shrink-0" />}
                <div
                  className={`max-w-[86%] text-xs sm:text-[0.8125rem] leading-relaxed whitespace-pre-wrap rounded-[18px] px-3.5 py-2 ${
                    isUser
                      ? "bg-brand text-[var(--color-primary-contrast)] font-normal"
                      : "bg-surface-input text-main"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {chatLoading && (
            <div className="flex items-center gap-2 text-xs text-sub">
              <AiSparkleAvatar label="AI Tutor" isActive size="sm" />
              <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-text" />
              <span>AI Tutor đang phân tích...</span>
            </div>
          )}
        </div>
      )}

      {/* Subtle inline follow-up suggestions when thread is active */}
      {chatMessages.length > 0 && !chatLoading && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {prompts.slice(0, 2).map((promptText, idx) => (
            <button
              key={`mini-${idx}`}
              type="button"
              onClick={() => onSendMessage(promptText)}
              className="min-h-8 px-3 py-1 rounded-full bg-surface-input hover:bg-surface-hover border border-theme text-xs font-medium text-sub hover:text-brand-text cursor-pointer transition-colors"
            >
              {promptText}
            </button>
          ))}
        </div>
      )}

      {/* Messenger-Style Single-Row Auto-Grow Pill Composer */}
      <div className="space-y-2 pt-3 border-t border-theme">
        <label
          htmlFor="grammar-ai-input"
          className="block text-xs font-semibold text-sub"
        >
          Đặt câu hỏi ngữ pháp
        </label>
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <div className="flex-1 min-w-0 min-h-[40px] sm:min-h-[38px] rounded-[20px] bg-surface-input border border-theme focus-within:bg-surface focus-within:border-brand focus-within:ring-2 focus-within:ring-[var(--color-primary-ring)] pl-4 pr-2 py-[8px] flex items-center gap-1.5 transition-all">
            <textarea
              ref={textareaRef}
              id="grammar-ai-input"
              rows={1}
              value={chatInput}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={chatLoading}
              placeholder="Hỏi AI Tutor về cấu trúc, mẹo TOEIC..."
              className="flex-1 min-w-0 min-h-[22px] max-h-[88px] py-0 text-base sm:text-sm leading-[22px] bg-transparent border-0 text-main placeholder:text-muted-theme focus:outline-none resize-none overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            />
            {chatInput && !chatLoading && (
              <button
                type="button"
                onClick={() => {
                  setChatInput("");
                  if (textareaRef.current) {
                    textareaRef.current.style.height = "auto";
                    textareaRef.current.style.overflowY = "hidden";
                  }
                  textareaRef.current?.focus();
                }}
                aria-label="Xóa câu hỏi"
                title="Xóa câu hỏi"
                className="w-6 h-6 rounded-full inline-flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={!chatInput.trim() || chatLoading}
            aria-label={chatLoading ? "Đang gửi câu hỏi" : "Gửi câu hỏi"}
            title="Gửi câu hỏi (Enter)"
            className="w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-brand hover:bg-brand-hover disabled:bg-surface-input disabled:border disabled:border-theme disabled:text-muted-theme text-[var(--color-primary-contrast)] inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed active:scale-95"
          >
            {chatLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4 stroke-[2]" aria-hidden="true" />
            )}
          </button>
        </form>
      </div>
    </aside>
  );
}
