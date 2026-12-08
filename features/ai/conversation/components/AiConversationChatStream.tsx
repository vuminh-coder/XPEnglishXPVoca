"use client";

import React, { RefObject, useMemo, useState, useEffect } from "react";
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
import { AiSparkleAvatar } from "@/shared/components/ui/AiSparkleIcon";
import { AiPersona, ConversationDifficulty, Message, Topic } from "../types";
import { AI_CONVERSATION_PRE_START_XP_NOTICE } from "@/shared/constants/aiConversationXp";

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

function normalizeComparableEnglish(text?: string): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isMeaningfulBetterPhrasing(
  userText: string,
  rawBetter?: string,
  hasError?: boolean,
  correctedText?: string
): boolean {
  const cleaned = cleanBetterPhrasingText(rawBetter);
  if (!cleaned || cleaned.length < 4) return false;
  const normUser = normalizeComparableEnglish(userText);
  const normCorrected = normalizeComparableEnglish(correctedText);
  const normBetter = normalizeComparableEnglish(cleaned);
  if (!normBetter || normBetter === normUser) return false;
  if (normCorrected) {
    if (normBetter === normCorrected) return false;
    // Skip near-identical rephrases (e.g. changing only 'quite' -> 'pretty' with >85% word overlap)
    const wordsC = normCorrected.split(" ");
    const wordsB = normBetter.split(" ");
    const setC = new Set(wordsC);
    const shared = wordsB.filter((w) => setC.has(w)).length;
    const overlapRatio = shared / Math.max(wordsC.length, wordsB.length, 1);
    if (overlapRatio > 0.85) return false;
  }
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
      <span className="font-display text-[0.9375rem] sm:text-base font-normal leading-[1.65] text-main select-text">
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
                title="Nhấp tra nghĩa và nghe phát âm"
                className={`cursor-pointer transition-colors ${
                  isTarget
                    ? "font-semibold text-brand-text underline decoration-brand-subtle underline-offset-4 hover:opacity-80"
                    : "hover:text-brand-text"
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
      <div className="lg:hidden flex flex-col border-b border-theme px-3 py-1 gap-1 shrink-0 select-none bg-surface">
        <div className="flex items-center justify-between gap-1.5 min-w-0">
          {headerLeftMobileContent ? (
            headerLeftMobileContent
          ) : (
            <span className="text-xs font-bold text-main">
              {currentTopic.name}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-theme min-w-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">{headerRightMobileContent}</div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Tắt âm thanh phát" : "Bật âm thanh phát"}
            className={`h-9 px-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer shrink-0 ${
              soundEnabled
                ? "text-brand-text hover:bg-brand-tint"
                : "text-crimson-text hover:bg-crimson-tint"
            }`}
            title={soundEnabled ? "Tắt âm thanh phát" : "Bật âm thanh phát"}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 shrink-0" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" />
            )}
            <span className="hidden min-[360px]:inline">
              {soundEnabled ? "Bật âm" : "Tắt âm"}
            </span>
          </button>
        </div>
      </div>

      {/* Borderless Centered Conversation Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 scrollbar-thin overscroll-contain">
        <div className="w-full max-w-3xl mx-auto flex flex-col min-h-full py-4 sm:py-6 space-y-4 sm:space-y-5">
          {messages.length <= 1 && (
            <div className="mb-2 pb-4 border-b border-theme space-y-1.5 text-left">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-brand-text">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {currentTopic.id === "free_talk"
                      ? "Trò chuyện tự do"
                      : "Tình huống nhập vai"}
                  </span>
                </span>
                <span className="text-sub">
                  Cấp độ{" "}
                  {effectiveDifficulty === "Beginner"
                    ? "Cơ bản"
                    : effectiveDifficulty === "Intermediate"
                    ? "Trung cấp"
                    : "Nâng cao"}
                </span>
                {currentPersona && (
                  <span className="text-sub">
                    {currentPersona.name}
                    {currentPersona.accent ? ` (${currentPersona.accent})` : ""}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-main font-display tracking-tight leading-[1.28]">
                {currentTopic.name}
              </h1>
              <p className="text-sm text-sub font-normal leading-[1.55] max-w-[60ch]">
                {currentTopic.description}
              </p>
              <p className="text-xs font-medium text-brand-text pt-0.5">
                {AI_CONVERSATION_PRE_START_XP_NOTICE}
              </p>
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
                    label={currentPersona ? `${currentPersona.name} (Trợ lý AI)` : "Trợ lý AI"}
                    isActive={isCurrentSpeaking}
                  />
                )}

                <div
                  className={`space-y-1.5 max-w-[calc(100%-46px)] sm:max-w-[82%] min-w-0 ${
                    isAi ? "w-fit" : "items-end flex flex-col ml-auto w-fit"
                  }`}
                >
                  <div
                    className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed transition-all w-fit max-w-full break-words ${
                      isAi
                        ? "bg-surface border border-theme text-main rounded-tl-xs shadow-2xs"
                        : "bg-brand text-[var(--color-primary-contrast)] shadow-xs rounded-tr-xs"
                    }`}
                  >
                    {isAi ? (
                      renderInteractiveText(msg.text)
                    ) : (
                      <p className="leading-relaxed break-words">{msg.text}</p>
                    )}
                  </div>

                  {isAi && isTranslated && msg.vietnameseTranslation && (
                    <motion.div
                      initial={{ opacity: 0, y: -2 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-sub flex items-start gap-1.5 px-1 pt-0.5 leading-relaxed"
                    >
                      <span className="font-semibold text-brand-text shrink-0">
                        Dịch:
                      </span>
                      <span className="font-normal text-main">
                        {msg.vietnameseTranslation}
                      </span>
                    </motion.div>
                  )}

                  {!isAi && (() => {
                    const hasGrammarError = Boolean(msg.grammarCorrection?.hasError);
                    const cleanedBetter = cleanBetterPhrasingText(msg.betterPhrasing);
                    const hasBetter = isMeaningfulBetterPhrasing(
                      msg.text,
                      msg.betterPhrasing,
                      hasGrammarError,
                      msg.grammarCorrection?.corrected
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
                            dot: "bg-[var(--color-danger-text)]",
                            label: "Cần sửa lỗi",
                            color: "text-crimson-text",
                          }
                        : quality === "minor_issue"
                        ? {
                            dot: "bg-[var(--color-warning-text)]",
                            label: "Gợi ý mượt hơn",
                            color: "text-amber-text",
                          }
                        : {
                            dot: "bg-[var(--color-success-text)]",
                            label: "Tự nhiên",
                            color: "text-emerald-text",
                          };

                    return (
                      <div className="flex flex-col items-end space-y-1.5 max-w-md w-full">
                        <button
                          type="button"
                          onClick={() => toggleAnalysis(msg.id, isOpen)}
                          aria-expanded={isOpen}
                          className="inline-flex items-center gap-2 text-xs text-sub hover:text-main hover:bg-surface-hover rounded-lg transition-colors cursor-pointer select-none px-2.5 min-h-[2.25rem] lg:min-h-[2rem] max-w-full"
                          title={isOpen ? "Thu gọn phân tích câu" : "Xem AI phân tích câu vừa nói"}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusBadge.dot}`} />
                          <span className={`font-semibold shrink-0 ${statusBadge.color}`}>
                            {statusBadge.label}
                          </span>
                          {analysis?.focusTopic && (
                            <span className="truncate font-normal pl-2 border-l border-theme">
                              {analysis.focusTopic}
                            </span>
                          )}
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-muted-theme transition-transform duration-150 shrink-0 ${
                              isOpen ? "rotate-180 text-brand-text" : ""
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="w-full text-left border-l-2 border-theme pl-3 py-0.5 lg:rounded-xl lg:bg-surface lg:border lg:border-theme lg:p-3.5 text-xs space-y-2.5">
                            {analysis?.feedback && (
                              <p className="leading-[1.55] text-sub">
                                <span className="font-semibold text-main">Nhận xét: </span>
                                <span>{analysis.feedback}</span>
                              </p>
                            )}

                            {hasGrammarError && msg.grammarCorrection && (
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-baseline gap-1.5 leading-relaxed">
                                  <span className="text-xs font-semibold text-sub shrink-0">
                                    Câu gốc:
                                  </span>
                                  <span className="line-through text-crimson-text font-normal select-text font-display">
                                    {msg.grammarCorrection.original}
                                  </span>
                                </div>

                                <div className="border-l-2 border-[var(--color-success)] pl-2.5 py-0.5 lg:rounded-lg lg:bg-emerald-tint/65 lg:border lg:border-theme lg:px-2.5 lg:py-2 space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-emerald-text">
                                      Sửa chuẩn
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => onSpeakText(msg.grammarCorrection!.corrected)}
                                      className="min-h-[2.25rem] px-2 lg:min-h-0 lg:h-7 lg:px-2.5 rounded-lg lg:bg-surface lg:border lg:border-theme text-emerald-text hover:bg-surface-hover inline-flex items-center gap-1 text-xs font-semibold shrink-0 cursor-pointer transition-colors"
                                      title="Nghe câu sửa chuẩn"
                                    >
                                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                                      <span>Nghe</span>
                                    </button>
                                  </div>
                                  <p className="font-semibold font-display text-emerald-text leading-[1.6] select-text">
                                    {msg.grammarCorrection.corrected}
                                  </p>
                                </div>

                                {msg.grammarCorrection.explanation && (
                                  <p className="text-xs leading-[1.55] text-sub">
                                    {msg.grammarCorrection.explanation
                                      .replace(/^\((.*)\)$/, "$1")
                                      .trim()}
                                  </p>
                                )}
                              </div>
                            )}

                            {hasBetter && cleanedBetter && (
                              <div className="border-l-2 border-brand pl-2.5 py-0.5 lg:rounded-lg lg:bg-brand-tint/45 lg:border lg:border-brand-subtle lg:px-2.5 lg:py-2 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-semibold text-brand-text">
                                    Gợi ý tự nhiên hơn
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onSpeakText(cleanedBetter)}
                                    className="min-h-[2.25rem] px-2 lg:min-h-0 lg:h-7 lg:px-2.5 rounded-lg lg:bg-surface lg:border lg:border-brand-subtle text-brand-text hover:bg-brand-tint inline-flex items-center gap-1 text-xs font-semibold shrink-0 cursor-pointer transition-colors"
                                    title="Nghe phát âm câu mẫu"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Nghe</span>
                                  </button>
                                </div>
                                <p className="text-xs font-medium font-display text-main leading-[1.6] select-text">
                                  {cleanedBetter}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {isAi && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5 select-none text-xs">
                      <button
                        type="button"
                        onClick={() => handlePlayMessage(msg.id, msg.text)}
                        className={`min-h-[2.25rem] lg:min-h-[2rem] px-2.5 lg:px-2 py-1 rounded-lg hover:bg-surface-hover font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isCurrentSpeaking
                            ? "text-brand-text font-bold"
                            : "text-sub hover:text-brand-text"
                        }`}
                        title="Nghe AI phát âm lại câu này"
                      >
                        <Volume2
                          className={`w-3.5 h-3.5 text-brand-text ${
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
                          className={`min-h-[2.25rem] lg:min-h-[2rem] px-2.5 lg:px-2 py-1 rounded-lg hover:bg-surface-hover font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                            isTranslated
                              ? "text-brand-text font-bold"
                              : "text-sub hover:text-brand-text"
                          }`}
                          title={isTranslated ? "Ẩn bản dịch tiếng Việt" : "Xem bản dịch tiếng Việt"}
                        >
                          <Languages className="w-3.5 h-3.5 text-brand-text" strokeWidth={2} />
                          <span>{isTranslated ? "Ẩn dịch" : "Xem bản dịch"}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleCopyText(msg.text, msg.id)}
                        className="min-h-[2.25rem] lg:min-h-[2rem] px-2.5 lg:px-2 py-1 rounded-lg hover:bg-surface-hover font-semibold text-sub hover:text-main flex items-center gap-1 cursor-pointer transition-colors"
                        title="Sao chép nội dung câu"
                      >
                        {copiedMsgId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-text" strokeWidth={2.2} />
                            <span className="text-emerald-text text-xs">Đã chép</span>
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
                label={currentPersona ? `${currentPersona.name} đang phản hồi` : "AI đang phản hồi"}
                isActive={true}
              />
              <div className="flex items-center gap-2.5 p-3 rounded-2xl rounded-tl-xs bg-brand-tint/70 border border-brand-subtle text-brand-text text-xs font-semibold w-fit">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
                <span>Gia sư đang soạn câu phản hồi...</span>
              </div>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>
      </div>
    </div>
  );
}
