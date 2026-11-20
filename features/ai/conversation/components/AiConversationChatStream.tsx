"use client";

import React, { RefObject, useMemo, useState, useEffect } from "react";
import {
  Bot,
  Volume2,
  VolumeX,
  Sparkles,
  Languages,
  Copy,
  Check,
} from "lucide-react";
import { motion } from "framer-motion";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { AiPersona, ConversationDifficulty, Message, Topic } from "../types";

interface AiConversationChatStreamProps {
  messages: Message[];
  currentTopic: Topic;
  currentPersona?: AiPersona;
  effectiveDifficulty?: ConversationDifficulty;
  isAiTyping: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  showTranslations: Record<string, boolean>;
  onToggleTranslation: (msgId: string) => void;
  onWordClick: (word: string) => void;
  onSpeakText: (text: string) => void;
  isSpeaking?: boolean;
  user: any;
  chatBottomRef: RefObject<HTMLDivElement | null>;
  headerLeftMobileContent?: React.ReactNode;
  headerRightMobileContent?: React.ReactNode;
}

export function AiConversationChatStream({
  messages,
  currentTopic,
  currentPersona,
  effectiveDifficulty = "Beginner",
  isAiTyping,
  soundEnabled,
  onToggleSound,
  showTranslations,
  onToggleTranslation,
  onWordClick,
  onSpeakText,
  isSpeaking = false,
  user,
  chatBottomRef,
  headerLeftMobileContent,
  headerRightMobileContent,
}: AiConversationChatStreamProps) {
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSpeaking) {
      setSpeakingMsgId(null);
    }
  }, [isSpeaking]);

  const handlePlayMessage = (msgId: string, text: string) => {
    setSpeakingMsgId(msgId);
    onSpeakText(text);
  };

  const handleCopyText = (text: string, msgId: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedMsgId(msgId);
      setTimeout(() => setCopiedMsgId(null), 2000);
    } catch {}
  };

  const targetWordsSet = useMemo(() => {
    const set = new Set<string>();
    if (currentTopic?.suggestedWords) {
      for (const sw of currentTopic.suggestedWords) {
        set.add(sw.word.toLowerCase());
      }
    }
    return set;
  }, [currentTopic]);

  const renderInteractiveText = (text: string) => {
    const words = text.split(" ");

    return (
      <span className="text-xs sm:text-sm font-normal leading-relaxed text-slate-800 dark:text-slate-100 select-text">
        {words.map((chunk, idx) => {
          const match = chunk.match(/^([^a-zA-Z0-9']*)([a-zA-Z0-9']+)([^a-zA-Z0-9']*)$/);
          const isLast = idx === words.length - 1;

          if (!match) {
            return (
              <React.Fragment key={idx}>
                <span>{chunk}</span>
                {!isLast && " "}
              </React.Fragment>
            );
          }

          const [, prefix, coreWord, suffix] = match;
          const isTarget = targetWordsSet.has(coreWord.toLowerCase());

          return (
            <React.Fragment key={idx}>
              {prefix}
              <span
                onClick={() => onWordClick(coreWord)}
                title="Nhấp tra nghĩa & nghe phát âm"
                className={`cursor-pointer transition-colors ${
                  isTarget
                    ? "font-bold text-[#0059bb] dark:text-sky-400 hover:opacity-80"
                    : "hover:text-[#0059bb] dark:hover:text-sky-400"
                }`}
              >
                {coreWord}
              </span>
              {suffix}
              {!isLast && " "}
            </React.Fragment>
          );
        })}
      </span>
    );
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 min-w-0">
      {/* Mobile Sub-Header Strip (< lg) */}
      <div className="lg:hidden flex flex-col border-b border-slate-200/80 dark:border-slate-800 px-3 py-2 gap-1.5 shrink-0 select-none bg-white dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2 min-w-0">
          {headerLeftMobileContent ? (
            headerLeftMobileContent
          ) : (
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              {currentTopic.name}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100/80 dark:border-slate-800/60">
          <div className="flex items-center gap-1.5">{headerRightMobileContent}</div>

          <button
            type="button"
            onClick={onToggleSound}
            className={`h-7 px-2.5 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer shrink-0 ${
              soundEnabled
                ? "text-[#0059bb] hover:bg-blue-50 dark:text-sky-400 dark:hover:bg-blue-950/40"
                : "text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            }`}
            title={soundEnabled ? "Tắt âm thanh phát" : "Bật âm thanh phát"}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>{soundEnabled ? "Bật âm" : "Tắt âm"}</span>
          </button>
        </div>
      </div>

      {/* Borderless Centered Conversation Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 scrollbar-thin overscroll-contain">
        <div
          className={`w-full max-w-3xl mx-auto flex flex-col min-h-full py-5 sm:py-7 ${
            messages.length <= 1 ? "justify-center" : "space-y-4 sm:space-y-5"
          }`}
        >
          {messages.length === 1 && (
            <div className="mb-5 pb-4 border-b border-slate-200/75 dark:border-slate-800/80 flex items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    Tình huống nhập vai ·{" "}
                    {effectiveDifficulty === "Beginner"
                      ? "Cơ bản"
                      : effectiveDifficulty === "Intermediate"
                      ? "Trung cấp"
                      : "Nâng cao"}
                    {currentPersona ? ` · ${currentPersona.name}` : ""}
                  </span>
                </div>
                <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 dark:text-white font-display tracking-tight">
                  {currentTopic.name}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {currentTopic.description}
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-bold text-emerald-700 dark:text-emerald-400 shrink-0 shadow-2xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Sẵn sàng hội thoại
              </span>
            </div>
          )}

          {messages.map((msg, idx) => {
            const isAi = msg.role === "ai";
            const isTranslated = showTranslations[msg.id];
            const isCurrentSpeaking = speakingMsgId === msg.id && isSpeaking;

            return (
              <div
                key={`${msg.id || "msg"}_${idx}`}
                className={`flex items-start gap-2.5 sm:gap-3 ${isAi ? "justify-start" : "justify-end"}`}
              >
                {isAi && (
                  <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 text-[#0059bb] dark:text-sky-400 flex items-center justify-center shrink-0 mt-0.5 border border-slate-200/90 dark:border-slate-700 shadow-2xs">
                    <Bot className="w-4 h-4 stroke-[2]" />
                  </div>
                )}

                <div
                  className={`space-y-1.5 max-w-[90%] sm:max-w-[82%] ${
                    isAi ? "w-fit" : "items-end flex flex-col ml-auto w-fit"
                  }`}
                >
                  <div
                    className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed transition-all w-fit ${
                      isAi
                        ? "bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 text-slate-900 dark:text-white rounded-tl-xs shadow-2xs"
                        : "bg-[#0059bb] text-white shadow-xs rounded-tr-xs"
                    }`}
                  >
                    {isAi ? (
                      renderInteractiveText(msg.text)
                    ) : (
                      <p className="leading-relaxed">{msg.text}</p>
                    )}
                  </div>

                  {isAi && isTranslated && msg.vietnameseTranslation && (
                    <motion.div
                      initial={{ opacity: 0, y: -2 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-1.5 px-1 pt-0.5 leading-relaxed"
                    >
                      <span className="font-semibold text-[#0059bb] dark:text-sky-400 shrink-0">
                        Dịch:
                      </span>
                      <span className="font-normal text-slate-700 dark:text-slate-300">
                        {msg.vietnameseTranslation}
                      </span>
                    </motion.div>
                  )}

                  {!isAi && (msg.grammarCorrection?.hasError || msg.betterPhrasing) && (
                    <div className="p-2.5 sm:p-3 rounded-2xl bg-slate-100/90 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 text-xs space-y-2 text-left w-full max-w-md">
                      {msg.grammarCorrection?.hasError && (
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                            <span>Sửa ngữ pháp:</span>
                          </div>
                          <div className="flex items-center flex-wrap gap-1.5 text-xs">
                            <span className="line-through text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-lg border border-rose-200/60 dark:border-rose-900/30 font-medium">
                              {msg.grammarCorrection.original}
                            </span>
                            <span className="text-slate-400 dark:text-slate-500 font-bold">➔</span>
                            <span className="font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-lg border border-emerald-200/60 dark:border-emerald-900/30">
                              {msg.grammarCorrection.corrected}
                            </span>
                          </div>
                          {msg.grammarCorrection.explanation && (
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 pt-0.5">
                              {msg.grammarCorrection.explanation.replace(/^\((.*)\)$/, "$1").trim()}
                            </p>
                          )}
                        </div>
                      )}

                      {msg.betterPhrasing && (
                        <div
                          className={`space-y-1.5 ${
                            msg.grammarCorrection?.hasError
                              ? "pt-2 border-t border-slate-200/60 dark:border-slate-800"
                              : ""
                          }`}
                        >
                          <div className="flex items-center gap-1 text-xs font-semibold text-[#0059bb] dark:text-sky-400">
                            <Sparkles className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
                            <span>Diễn đạt tự nhiên hơn:</span>
                          </div>
                          <div className="flex items-start justify-between gap-2 pt-0.5">
                            <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed select-text">
                              {msg.betterPhrasing
                                .replace(/^["']|["']$/g, "")
                                .replace(
                                  /^(A more natural way to say that (would be|is)|You could say|A better phrasing is|Try saying|Consider saying),?\s*/i,
                                  ""
                                )
                                .replace(/^["']|["']$/g, "")
                                .trim()}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                const cleanText = msg.betterPhrasing
                                  ?.replace(/^["']|["']$/g, "")
                                  .replace(
                                    /^(A more natural way to say that (would be|is)|You could say|A better phrasing is|Try saying|Consider saying),?\s*/i,
                                    ""
                                  )
                                  .replace(/^["']|["']$/g, "")
                                  .trim();
                                if (cleanText) onSpeakText(cleanText);
                              }}
                              className="px-2 py-1 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/50 text-[#0059bb] dark:text-sky-400 flex items-center gap-1 text-xs font-semibold cursor-pointer transition-colors shrink-0"
                              title="Nghe phát âm câu mẫu tự nhiên"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Nghe mẫu</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {isAi && (
                    <div className="flex items-center gap-3.5 pt-0.5 px-1 select-none text-xs">
                      <button
                        type="button"
                        onClick={() => handlePlayMessage(msg.id, msg.text)}
                        className={`font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isCurrentSpeaking
                            ? "text-[#0059bb] dark:text-sky-400 font-bold"
                            : "text-slate-500 hover:text-[#0059bb] dark:text-slate-400 dark:hover:text-sky-300"
                        }`}
                        title="Nghe AI phát âm lại câu này"
                      >
                        <Volume2
                          className={`w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 ${
                            isCurrentSpeaking ? "animate-pulse" : ""
                          }`}
                          strokeWidth={2}
                        />
                        <span>{isCurrentSpeaking ? "Đang phát..." : "Nghe lại"}</span>
                      </button>

                      {msg.vietnameseTranslation && (
                        <button
                          type="button"
                          onClick={() => onToggleTranslation(msg.id)}
                          className={`font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                            isTranslated
                              ? "text-[#0059bb] dark:text-sky-400 font-bold"
                              : "text-slate-500 hover:text-[#0059bb] dark:text-slate-400 dark:hover:text-sky-300"
                          }`}
                          title={isTranslated ? "Ẩn bản dịch tiếng Việt" : "Xem bản dịch tiếng Việt"}
                        >
                          <Languages className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" strokeWidth={2} />
                          <span>{isTranslated ? "Ẩn dịch" : "Xem bản dịch"}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleCopyText(msg.text, msg.id)}
                        className="font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex items-center gap-1 cursor-pointer transition-colors"
                        title="Sao chép nội dung câu"
                      >
                        {copiedMsgId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" strokeWidth={2.2} />
                            <span className="text-emerald-600 dark:text-emerald-400 text-xs">Đã chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
                            <span className="text-xs">Sao chép</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {!isAi && (
                  <UserAvatar
                    avatar={(user as any)?.avatar}
                    avatarUrl={(user as any)?.avatarUrl}
                    imageUrl={user?.imageUrl}
                    emoji={user?.avatarEmoji}
                    name={user?.fullName || user?.username || user?.email}
                    size="w-8 h-8"
                    className="mt-0.5 shrink-0"
                  />
                )}
              </div>
            );
          })}

          {isAiTyping && (
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-800/40 text-purple-700 dark:text-purple-300 text-xs font-bold w-fit shadow-2xs">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
              <span>AI đang suy nghĩ câu trả lời...</span>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>
      </div>
    </div>
  );
}
