"use client";

import React, { RefObject, useId, useMemo, useState, useEffect } from "react";
import {
  Volume2,
  VolumeX,
  Sparkles,
  Languages,
  Copy,
  Check,
  ChevronDown,
} from "lucide-react";
import { motion } from "framer-motion";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { AiPersona, ConversationDifficulty, Message, Topic } from "../types";

function cleanBetterPhrasingText(raw?: string): string {
  if (!raw) return "";
  return raw
    .replace(/^["']|["']$/g, "")
    .replace(
      /^(A more natural way to say that (would be|is)|You could say|A better phrasing is|Try saying|Consider saying|More naturally),?:?\s*/i,
      ""
    )
    .replace(/^["']|["']$/g, "")
    .trim();
}

function isMeaningfulBetterPhrasing(
  userText: string,
  rawBetter?: string,
  hasError?: boolean
): boolean {
  const cleaned = cleanBetterPhrasingText(rawBetter);
  if (!cleaned || cleaned.length < 4) return false;
  const normUser = userText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const normBetter = cleaned
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normBetter || normBetter === normUser) return false;
  if (
    !hasError &&
    /^(could you share a bit more|can you provide more context|i'd love to order a fresh garden salad)/i.test(
      cleaned
    )
  ) {
    return false;
  }
  return true;
}

function AiSparkleAvatar({
  label,
  isActive = false,
}: {
  label: string;
  isActive?: boolean;
}) {
  const gradId = useId();

  return (
    <div
      data-testid="ai-sparkle-avatar"
      title={label}
      className="w-9 h-9 flex items-center justify-center shrink-0 mt-0.5 select-none overflow-visible"
    >
      <svg
        viewBox="1 1.5 22 21"
        fill="none"
        aria-hidden="true"
        className={`w-9 h-9 overflow-visible transition-transform duration-300 ${
          isActive ? "scale-110 animate-pulse" : ""
        }`}
      >
        <defs>
          <linearGradient id={gradId} x1="2" y1="21.5" x2="22" y2="2.5" gradientUnits="userSpaceOnUse">
            <stop offset="0%" className="text-[#0059bb] dark:text-sky-400" stopColor="currentColor" />
            <stop offset="55%" className="text-[#4f46e5] dark:text-indigo-400" stopColor="currentColor" />
            <stop offset="100%" className="text-[#8b5cf6] dark:text-violet-400" stopColor="currentColor" />
          </linearGradient>
        </defs>
        <path
          d="M10.5 4.5C10.9 10.1 13.4 12.6 19 13C13.4 13.4 10.9 15.9 10.5 21.5C10.1 15.9 7.6 13.4 2 13C7.6 12.6 10.1 10.1 10.5 4.5Z"
          fill={`url(#${gradId})`}
        />
        <path
          d="M19 2.5C19.15 4.5 20 5.35 22 5.5C20 5.65 19.15 6.5 19 8.5C18.85 6.5 18 5.65 16 5.5C18 5.35 18.85 4.5 19 2.5Z"
          fill={`url(#${gradId})`}
          opacity="0.92"
        />
      </svg>
    </div>
  );
}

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
  const [expandedAnalyses, setExpandedAnalyses] = useState<Record<string, boolean>>({});

  const toggleAnalysis = (msgId: string, currentlyOpen: boolean) => {
    setExpandedAnalyses((prev) => ({ ...prev, [msgId]: !currentlyOpen }));
  };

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
          {messages.length <= 1 && (
            <div className="mb-5 pb-4 border-b border-slate-200/75 dark:border-slate-800/80 flex items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {currentTopic.id === "free_talk"
                      ? "Trò chuyện tự do · Nói mọi chủ đề"
                      : "Tình huống nhập vai"}{" "}
                    ·{" "}
                    {effectiveDifficulty === "Beginner"
                      ? "Cơ bản"
                      : effectiveDifficulty === "Intermediate"
                      ? "Trung cấp"
                      : "Nâng cao"}
                    {currentPersona
                      ? ` · ${currentPersona.name}${
                          currentPersona.accent ? ` (${currentPersona.accent})` : ""
                        }`
                      : ""}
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
                  <AiSparkleAvatar
                    label={currentPersona ? `${currentPersona.name} · AI Tutor` : "XP AI Tutor"}
                    isActive={isCurrentSpeaking}
                  />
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

                  {!isAi && (() => {
                    const hasGrammarError = Boolean(msg.grammarCorrection?.hasError);
                    const hasBetter = isMeaningfulBetterPhrasing(
                      msg.text,
                      msg.betterPhrasing,
                      hasGrammarError
                    );
                    const analysis = msg.sentenceAnalysis;
                    const shouldRenderAnalysis = Boolean(analysis || hasGrammarError || hasBetter);
                    if (!shouldRenderAnalysis) return null;

                    const quality =
                      analysis?.quality ||
                      (hasGrammarError ? "has_error" : hasBetter ? "minor_issue" : "natural");
                    const isOpen =
                      expandedAnalyses[msg.id] !== undefined
                        ? expandedAnalyses[msg.id]
                        : quality === "has_error";

                    const statusBadge =
                      quality === "has_error"
                        ? {
                            dot: "bg-rose-500",
                            label: "Cần sửa lỗi",
                            color: "text-rose-600 dark:text-rose-400",
                          }
                        : quality === "minor_issue"
                        ? {
                            dot: "bg-amber-500",
                            label: "Gợi ý mượt hơn",
                            color: "text-amber-600 dark:text-amber-400",
                          }
                        : {
                            dot: "bg-emerald-500",
                            label: "Tự nhiên",
                            color: "text-emerald-600 dark:text-emerald-400",
                          };

                    return (
                      <div className="flex flex-col items-end space-y-1.5 max-w-md w-full">
                        <button
                          type="button"
                          onClick={() => toggleAnalysis(msg.id, isOpen)}
                          aria-expanded={isOpen}
                          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer select-none px-1 pt-0.5 max-w-full"
                          title={isOpen ? "Thu gọn phân tích câu" : "Xem AI phân tích câu vừa nói"}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusBadge.dot}`} />
                          <span className={`font-bold shrink-0 ${statusBadge.color}`}>
                            {statusBadge.label}
                          </span>
                          {analysis?.focusTopic && (
                            <>
                              <span className="text-slate-300 dark:text-slate-600 shrink-0">·</span>
                              <span className="truncate font-medium">{analysis.focusTopic}</span>
                            </>
                          )}
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 shrink-0 ${
                              isOpen ? "rotate-180 text-[#0059bb]" : ""
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="w-full text-left border-r-2 border-slate-200 dark:border-slate-700 pr-3 py-0.5 text-xs space-y-2 text-slate-700 dark:text-slate-300">
                            {analysis?.focusTopic && (
                              <p className="leading-relaxed">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  Ý câu bạn nói:{" "}
                                </span>
                                <span>{analysis.focusTopic}</span>
                              </p>
                            )}

                            {analysis?.feedback && (
                              <p className="leading-relaxed">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  Đánh giá:{" "}
                                </span>
                                <span>{analysis.feedback}</span>
                              </p>
                            )}

                            {hasGrammarError && msg.grammarCorrection && (
                              <div className="space-y-1">
                                <div className="flex items-center flex-wrap gap-1.5 text-xs">
                                  <span className="font-bold text-rose-600 dark:text-rose-400">
                                    Sửa ngữ pháp:
                                  </span>
                                  <span className="line-through text-rose-600 dark:text-rose-400 font-medium">
                                    {msg.grammarCorrection.original}
                                  </span>
                                  <span className="text-slate-400 font-bold">➔</span>
                                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                    {msg.grammarCorrection.corrected}
                                  </span>
                                </div>
                                {msg.grammarCorrection.explanation && (
                                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                    {msg.grammarCorrection.explanation
                                      .replace(/^\((.*)\)$/, "$1")
                                      .trim()}
                                  </p>
                                )}
                              </div>
                            )}

                            {hasBetter && msg.betterPhrasing && (
                              <div className="flex items-start justify-between gap-2 pt-0.5">
                                <p className="text-xs leading-relaxed select-text">
                                  <span className="font-bold text-[#0059bb] dark:text-sky-400">
                                    Gợi ý tự nhiên hơn:{" "}
                                  </span>
                                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                                    {cleanBetterPhrasingText(msg.betterPhrasing)}
                                  </span>
                                </p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const cleanText = cleanBetterPhrasingText(msg.betterPhrasing);
                                    if (cleanText) onSpeakText(cleanText);
                                  }}
                                  className="text-[#0059bb] dark:text-sky-400 hover:underline flex items-center gap-1 text-xs font-bold cursor-pointer shrink-0"
                                  title="Nghe phát âm câu mẫu"
                                >
                                  <Volume2 className="w-3.5 h-3.5" />
                                  <span>Nghe</span>
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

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
            <div className="flex items-start gap-2.5 sm:gap-3 justify-start">
              <AiSparkleAvatar
                label={currentPersona ? `${currentPersona.name} · Đang phản hồi` : "AI đang phản hồi"}
                isActive={true}
              />
              <div className="flex items-center gap-2.5 p-3 rounded-2xl rounded-tl-xs bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-800/40 text-purple-700 dark:text-purple-300 text-xs font-bold w-fit shadow-2xs">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                <span>AI đang suy nghĩ câu trả lời...</span>
              </div>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>
      </div>
    </div>
  );
}
