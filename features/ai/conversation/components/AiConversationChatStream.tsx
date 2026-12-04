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
      <span className="text-xs sm:text-sm font-normal leading-relaxed text-main select-text">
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
                    ? "font-bold text-brand-text hover:opacity-80"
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
                : "text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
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
            <div className="mb-2 pb-4 border-b border-theme flex items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="inline-flex flex-wrap items-center gap-1.5 text-xs font-bold text-brand-text">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {currentTopic.id === "free_talk"
                      ? "Trò chuyện tự do"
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
                <h1 className="text-lg sm:text-2xl font-extrabold text-main font-display tracking-tight">
                  {currentTopic.name}
                </h1>
                <p className="text-xs sm:text-sm text-sub font-medium leading-relaxed">
                  {currentTopic.description}
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-theme text-xs font-bold text-emerald-700 dark:text-emerald-400 shrink-0 shadow-2xs">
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
                  className={`space-y-1.5 max-w-[calc(100%-46px)] sm:max-w-[82%] min-w-0 ${
                    isAi ? "w-fit" : "items-end flex flex-col ml-auto w-fit"
                  }`}
                >
                  <div
                    className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed transition-all w-fit max-w-full break-words ${
                      isAi
                        ? "bg-surface border border-theme text-main rounded-tl-xs shadow-2xs"
                        : "bg-brand text-white shadow-xs rounded-tr-xs"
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
                          className="inline-flex items-center gap-1.5 text-xs text-sub hover:text-main hover:bg-surface-hover rounded-lg transition-colors cursor-pointer select-none px-2.5 min-h-[2.25rem] lg:min-h-[2rem] max-w-full"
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
                            className={`w-3.5 h-3.5 text-muted-theme transition-transform duration-150 shrink-0 ${
                              isOpen ? "rotate-180 text-brand-text" : ""
                            }`}
                          />
                        </button>

                        {isOpen && (
                          <div className="w-full text-left border-l-2 border-theme pl-3 py-0.5 lg:rounded-xl lg:bg-surface/95 lg:dark:bg-slate-900/75 lg:border lg:border-theme lg:p-3.5 lg:shadow-2xs text-xs space-y-2.5">
                            {/* Summary feedback (skip redundant focusTopic already shown in accordion header) */}
                            {analysis?.feedback && (
                              <p className="leading-relaxed text-sub">
                                <span className="font-bold text-main">Nhận xét: </span>
                                <span>{analysis.feedback}</span>
                              </p>
                            )}

                            {/* Structured Before → After Grammar Correction + Inline Audio (Unboxed on Mobile, Card on Desktop) */}
                            {hasGrammarError && msg.grammarCorrection && (
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-baseline gap-1.5 leading-relaxed">
                                  <span className="text-xs font-bold text-sub shrink-0">
                                    Câu gốc:
                                  </span>
                                  <span className="line-through text-rose-600/85 dark:text-rose-400/85 font-medium select-text">
                                    {msg.grammarCorrection.original}
                                  </span>
                                </div>

                                <div className="border-l-2 border-emerald-500 pl-2.5 py-0.5 lg:rounded-lg lg:bg-emerald-50/75 lg:dark:bg-emerald-950/30 lg:border lg:border-emerald-200/80 lg:dark:border-emerald-800/40 lg:px-2.5 lg:py-2 space-y-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                      Sửa chuẩn
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => onSpeakText(msg.grammarCorrection!.corrected)}
                                      className="min-h-[2.25rem] px-2 lg:min-h-0 lg:h-7 lg:px-2.5 rounded-lg lg:bg-white lg:dark:bg-emerald-950/70 lg:border lg:border-emerald-200 lg:dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50/80 lg:hover:bg-emerald-100/70 dark:hover:bg-emerald-900/60 inline-flex items-center gap-1 text-xs font-bold shrink-0 cursor-pointer transition-colors"
                                      title="Nghe câu sửa chuẩn"
                                    >
                                      <Volume2 className="w-3.5 h-3.5" />
                                      <span>Nghe</span>
                                    </button>
                                  </div>
                                  <p className="font-bold text-emerald-800 dark:text-emerald-200 lg:text-emerald-900 lg:dark:text-emerald-100 leading-relaxed select-text">
                                    {msg.grammarCorrection.corrected}
                                  </p>
                                </div>

                                {msg.grammarCorrection.explanation && (
                                  <p className="text-xs leading-relaxed text-sub">
                                    {msg.grammarCorrection.explanation
                                      .replace(/^\((.*)\)$/, "$1")
                                      .trim()}
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Natural phrasing block ONLY when distinct from corrected grammar sentence */}
                            {hasBetter && cleanedBetter && (
                              <div className="border-l-2 border-brand pl-2.5 py-0.5 lg:rounded-lg lg:bg-brand-tint/45 lg:border lg:border-brand-subtle lg:px-2.5 lg:py-2 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-brand-text">
                                    Gợi ý tự nhiên hơn
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onSpeakText(cleanedBetter)}
                                    className="min-h-[2.25rem] px-2 lg:min-h-0 lg:h-7 lg:px-2.5 rounded-lg lg:bg-surface lg:border lg:border-brand-subtle text-brand-text hover:bg-brand-tint inline-flex items-center gap-1 text-xs font-bold shrink-0 cursor-pointer transition-colors"
                                    title="Nghe phát âm câu mẫu"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                    <span>Nghe</span>
                                  </button>
                                </div>
                                <p className="text-xs font-semibold text-main leading-relaxed select-text">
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
