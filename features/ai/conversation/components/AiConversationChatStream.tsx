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
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { AiSparkleAvatar } from "@/shared/components/ui/AiSparkleIcon";
import { AiPersona, ConversationDifficulty, Message, Topic } from "../types";
import { AI_CONVERSATION_PRE_START_XP_NOTICE } from "@/shared/constants/aiConversationXp";
import { diffCorrectedSentence } from "../utils/inlineDiff";
import {
  extractSingleSentenceExplanation,
  isReplyLikeBetterPhrasing,
  stripSurroundingQuotes,
} from "../utils/sentenceAnalysisHelpers";

function cleanBetterPhrasingText(raw?: string): string {
  if (!raw) return "";
  return stripSurroundingQuotes(
    raw.replace(
      /^(A more natural way to say that (would be|is)|You could say|A better phrasing is|Try saying|Consider saying|More naturally),?:?\s*/i,
      ""
    )
  );
}

function isMeaningfulBetterPhrasing(
  userText: string,
  rawBetter?: string,
  _hasError?: boolean,
  correctedText?: string,
  aiReplyText?: string
): boolean {
  const cleaned = cleanBetterPhrasingText(rawBetter);
  if (!cleaned) return false;
  return !isReplyLikeBetterPhrasing(userText, cleaned, aiReplyText, correctedText);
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
  user?: any;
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
  const [activeActionMsgId, setActiveActionMsgId] = useState<string | null>(null);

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
    (currentTopic.suggestedWords || []).forEach((sw) => {
      sw.word
        .toLowerCase()
        .split(/\s+/)
        .forEach((part) => {
          if (part.length > 2) set.add(part.replace(/[^a-z']/g, ""));
        });
    });
    return set;
  }, [currentTopic]);

  const renderInteractiveText = (text: string) => {
    const tokens = text.split(" ");
    return (
      <span>
        {tokens.map((chunk, idx) => {
          const isLast = idx === tokens.length - 1;
          const match = chunk.match(/^([^a-zA-Z0-9']*)([a-zA-Z0-9']+)([^a-zA-Z0-9']*)$/);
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
                onClick={(e) => {
                  const isMobileViewport =
                    typeof window !== "undefined" && window.innerWidth < 768;
                  if (isMobileViewport) return;
                  e.stopPropagation();
                  onWordClick(coreWord);
                }}
                title="Nhấp tra nghĩa và nghe phát âm"
                className={`cursor-pointer transition-colors ${
                  isTarget
                    ? "font-medium underline decoration-[var(--messenger-divider)] underline-offset-4 hover:text-brand-text"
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
    <div className="flex flex-col flex-1 min-h-0 min-w-0 font-sans">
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
            className={`h-9 px-2.5 rounded-full text-xs font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer shrink-0 ${
              soundEnabled
                ? "text-brand-text hover:bg-brand-tint"
                : "text-crimson-text hover:bg-crimson-tint"
            }`}
            title={soundEnabled ? "Tắt âm thanh phát" : "Bật âm thanh phát"}
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden min-[360px]:inline">
              {soundEnabled ? "Bật âm" : "Tắt âm"}
            </span>
          </button>
        </div>
      </div>

      {/* Messenger Chat Stream */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 bg-[var(--messenger-page-bg)] scrollbar-thin overscroll-contain">
        <div className="w-full max-w-3xl mx-auto flex flex-col min-h-full py-4 sm:py-6 font-sans">
          {messages.length <= 1 && (
            <div className="mb-4 pb-4 border-b border-theme space-y-1.5 text-left font-sans">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-brand-text">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {currentTopic.id === "free_talk"
                      ? "Trò chuyện tự do"
                      : "Tình huống nhập vai"}
                  </span>
                </span>
                <span className="text-[var(--messenger-muted)]">
                  Cấp độ{" "}
                  {effectiveDifficulty === "Beginner"
                    ? "Cơ bản"
                    : effectiveDifficulty === "Intermediate"
                    ? "Trung cấp"
                    : "Nâng cao"}
                </span>
                {currentPersona && (
                  <span className="text-[var(--messenger-muted)]">
                    {currentPersona.name}
                    {currentPersona.accent ? ` (${currentPersona.accent})` : ""}
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-main font-sans tracking-tight leading-[1.3]">
                {currentTopic.name}
              </h1>
              <p className="text-[15px] text-[var(--messenger-muted)] font-normal leading-[1.4] max-w-[60ch]">
                {currentTopic.description}
              </p>
              <p className="text-xs font-medium text-brand-text pt-0.5">
                {AI_CONVERSATION_PRE_START_XP_NOTICE}
              </p>
            </div>
          )}

          {messages.map((msg, idx) => {
            const isAi = msg.role === "ai";
            const samePrev = idx > 0 && messages[idx - 1].role === msg.role;
            const sameNext = idx < messages.length - 1 && messages[idx + 1].role === msg.role;
            const rowMarginClass = idx === 0 ? "mt-0" : samePrev ? "mt-[2px]" : "mt-[16px]";
            const isTranslated = showTranslations[msg.id];
            const isCurrentSpeaking = speakingMsgId === msg.id && isSpeaking;
            const isActionOpen = activeActionMsgId === msg.id;

            const bubbleRadiusClass = isAi
              ? samePrev && sameNext
                ? "rounded-[18px] rounded-tl-[4px] rounded-bl-[4px]"
                : !samePrev && sameNext
                ? "rounded-[18px] rounded-bl-[4px]"
                : samePrev && !sameNext
                ? "rounded-[18px] rounded-tl-[4px]"
                : "rounded-[18px]"
              : samePrev && sameNext
              ? "rounded-[18px] rounded-tr-[4px] rounded-br-[4px]"
              : !samePrev && sameNext
              ? "rounded-[18px] rounded-br-[4px]"
              : samePrev && !sameNext
              ? "rounded-[18px] rounded-tr-[4px]"
              : "rounded-[18px]";

            if (isAi) {
              const showAiAvatar = !sameNext && !(isAiTyping && idx === messages.length - 1);
              return (
                <div
                  key={`${msg.id || "msg"}_${idx}`}
                  data-msg-role="ai"
                  className={`group flex flex-wrap md:flex-nowrap items-end gap-x-2 gap-y-1 w-full font-sans ${rowMarginClass}`}
                >
                  <div className="w-7 h-7 shrink-0 flex items-end justify-center">
                    {showAiAvatar && (
                      <AiSparkleAvatar
                        size="sm"
                        label={currentPersona ? `${currentPersona.name} (Trợ lý AI)` : "Trợ lý AI"}
                        isActive={isCurrentSpeaking}
                      />
                    )}
                  </div>

                  <div
                    onClick={() =>
                      setActiveActionMsgId((prev) => (prev === msg.id ? null : msg.id))
                    }
                    className={`max-w-[80%] md:max-w-[65%] w-fit min-w-0 px-[12px] py-[8px] bg-[var(--messenger-ai-bg)] text-[var(--messenger-ai-text)] text-[15px] leading-[1.4] font-normal font-sans break-words cursor-pointer md:cursor-default ${bubbleRadiusClass}`}
                  >
                    <div>{renderInteractiveText(msg.text)}</div>
                    {isTranslated && msg.vietnameseTranslation && (
                      <div className="mt-2 pt-2 border-t border-[var(--messenger-divider)] text-[15px] leading-[1.4] text-[var(--messenger-muted)] font-normal">
                        {msg.vietnameseTranslation}
                      </div>
                    )}
                  </div>

                  <div
                    className={`${
                      isActionOpen
                        ? "flex opacity-100 pointer-events-auto"
                        : "hidden md:flex md:opacity-0 md:pointer-events-none"
                    } items-center shrink-0 transition-opacity duration-150 md:group-hover:opacity-100 md:group-hover:pointer-events-auto md:group-focus-within:opacity-100 md:group-focus-within:pointer-events-auto`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayMessage(msg.id, msg.text);
                      }}
                      aria-label={isCurrentSpeaking ? "Đang phát câu AI" : "Nghe câu AI"}
                      title={isCurrentSpeaking ? "Đang phát..." : "Nghe câu AI"}
                      className={`w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer bg-transparent hover:bg-surface-hover ${
                        isCurrentSpeaking
                          ? "text-brand-text"
                          : "text-[var(--messenger-muted)] hover:text-main"
                      }`}
                    >
                      <Volume2
                        className={`w-4 h-4 ${isCurrentSpeaking ? "animate-pulse" : ""}`}
                        aria-hidden="true"
                      />
                    </button>

                    {msg.vietnameseTranslation && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleTranslation(msg.id);
                        }}
                        aria-label={
                          isTranslated ? "Ẩn bản dịch tiếng Việt" : "Dịch sang tiếng Việt"
                        }
                        aria-pressed={Boolean(isTranslated)}
                        title={isTranslated ? "Ẩn bản dịch" : "Xem bản dịch"}
                        className={`w-11 h-11 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer bg-transparent hover:bg-surface-hover ${
                          isTranslated
                            ? "text-brand-text"
                            : "text-[var(--messenger-muted)] hover:text-main"
                        }`}
                      >
                        <Languages className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyText(msg.text, msg.id);
                      }}
                      aria-label={copiedMsgId === msg.id ? "Đã sao chép câu AI" : "Sao chép câu AI"}
                      title={copiedMsgId === msg.id ? "Đã sao chép" : "Sao chép câu AI"}
                      className="w-11 h-11 rounded-full inline-flex items-center justify-center text-[var(--messenger-muted)] hover:text-main hover:bg-surface-hover transition-colors cursor-pointer bg-transparent"
                    >
                      {copiedMsgId === msg.id ? (
                        <Check
                          className="w-4 h-4 text-[var(--messenger-error-add)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              );
            }

            const correctedText = msg.grammarCorrection?.corrected?.trim() || "";
            const originalText = (msg.grammarCorrection?.original || msg.text || "").trim();
            const hasGrammarError = Boolean(msg.grammarCorrection?.hasError);
            const hasFixableDiff = Boolean(
              correctedText && (hasGrammarError || correctedText !== originalText)
            );
            const nextAiMsg = messages
              .slice(idx + 1)
              .find((candidate) => candidate.role === "ai");
            const cleanedBetter = cleanBetterPhrasingText(msg.betterPhrasing);
            const hasBetter = isMeaningfulBetterPhrasing(
              msg.text,
              msg.betterPhrasing,
              hasGrammarError,
              correctedText,
              nextAiMsg?.text
            );
            const analysis = msg.sentenceAnalysis;
            const quality =
              analysis?.quality ||
              (hasGrammarError
                ? "has_error"
                : hasFixableDiff || hasBetter
                ? "minor_issue"
                : "natural");

            const fixTarget = hasFixableDiff
              ? correctedText
              : quality !== "natural" && hasBetter
              ? cleanedBetter
              : "";
            const fixOrigin = hasFixableDiff ? originalText : msg.text.trim();
            const showFixControl = Boolean(fixTarget && quality !== "natural");
            const isOpen = Boolean(expandedAnalyses[msg.id]);
            const showUserAvatar = !sameNext;

            return (
              <div
                key={`${msg.id || "msg"}_${idx}`}
                data-msg-role="user"
                className={`flex flex-col items-end w-full font-sans ${rowMarginClass}`}
              >
                <div className="flex items-end justify-end gap-2 w-full">
                  <div
                    className={`max-w-[80%] md:max-w-[65%] w-fit px-[12px] py-[8px] bg-[var(--messenger-user-bg)] text-[var(--messenger-user-text)] text-[15px] leading-[1.4] font-normal font-sans break-words ${bubbleRadiusClass}`}
                  >
                    {msg.text}
                  </div>

                  <div className="w-7 h-7 shrink-0 flex items-end justify-center">
                    {showUserAvatar && (
                      <UserAvatar
                        avatar={(user as any)?.avatar}
                        avatarUrl={(user as any)?.avatarUrl}
                        imageUrl={user?.imageUrl}
                        emoji={user?.avatarEmoji}
                        name={user?.fullName || user?.username || user?.email}
                        size="w-7 h-7"
                      />
                    )}
                  </div>
                </div>

                {showFixControl && (
                  <div className="w-full pr-9 flex flex-col items-end mt-1">
                    <div className="max-w-[80%] md:max-w-[65%] w-fit flex flex-col items-end">
                      <button
                        type="button"
                        onClick={() => toggleAnalysis(msg.id, isOpen)}
                        aria-expanded={isOpen}
                        className="inline-flex items-center gap-1 py-1 text-[13px] leading-[1.4] text-[var(--messenger-muted)] hover:text-main transition-colors cursor-pointer select-none bg-transparent border-0"
                      >
                        <span>Xem sửa lỗi</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen && (() => {
                        const diffSegments = diffCorrectedSentence(fixOrigin, fixTarget);
                        const singleSentenceExplanation = extractSingleSentenceExplanation(
                          msg.grammarCorrection?.explanation,
                          analysis?.feedback
                        );

                        return (
                          <div className="w-fit max-w-full bg-[var(--messenger-fix-bg)] rounded-[14px] p-[12px] text-left font-sans">
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className="text-[15px] leading-[1.4] font-normal font-sans text-[var(--messenger-ai-text)] select-text min-w-0 flex-1 break-words"
                                aria-label={fixTarget}
                                data-corrected-sentence={fixTarget}
                              >
                                {diffSegments.map((seg, segIdx) => (
                                  <React.Fragment key={`${msg.id}-diff-${segIdx}`}>
                                    {seg.spaceBefore ? " " : ""}
                                    {seg.type === "del" ? (
                                      <del
                                        title="Từ bỏ"
                                        className="text-[var(--messenger-error-del)] line-through decoration-[1.5px]"
                                      >
                                        {seg.text}
                                      </del>
                                    ) : seg.type === "add" ? (
                                      <ins
                                        title="Từ thêm"
                                        className="text-[var(--messenger-error-add)] underline decoration-[1.5px] underline-offset-2 font-medium"
                                      >
                                        {seg.text}
                                      </ins>
                                    ) : (
                                      <span>{seg.text}</span>
                                    )}
                                  </React.Fragment>
                                ))}
                              </p>

                              <button
                                type="button"
                                onClick={() => onSpeakText(fixTarget)}
                                aria-label="Nghe câu đã sửa"
                                title="Nghe câu đã sửa"
                                className="w-11 h-11 -my-2.5 -mr-2 rounded-full inline-flex items-center justify-center text-[var(--messenger-muted)] hover:text-main hover:bg-surface-hover shrink-0 transition-colors cursor-pointer bg-transparent"
                              >
                                <Volume2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>

                            {singleSentenceExplanation && (
                              <p className="mt-1.5 text-[13px] leading-[1.4] text-[var(--messenger-muted)] font-normal">
                                {singleSentenceExplanation}
                              </p>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {isAiTyping && (
            <div
              className={`flex items-end gap-2 w-full font-sans ${
                messages.length > 0 && messages[messages.length - 1].role === "ai"
                  ? "mt-[2px]"
                  : "mt-[16px]"
              }`}
            >
              <div className="w-7 h-7 shrink-0 flex items-end justify-center">
                <AiSparkleAvatar
                  size="sm"
                  label={currentPersona ? `${currentPersona.name} đang phản hồi` : "AI đang phản hồi"}
                  isActive={true}
                />
              </div>
              <div className="max-w-[80%] md:max-w-[65%] w-fit px-[12px] py-[8px] rounded-[18px] bg-[var(--messenger-ai-bg)] text-[var(--messenger-ai-text)] text-[15px] leading-[1.4] font-normal flex items-center gap-2">
                <div className="flex items-center gap-1" aria-hidden="true">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--messenger-muted)] animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--messenger-muted)] animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--messenger-muted)] animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
                <span>Đang nhập...</span>
              </div>
            </div>
          )}
          <div ref={chatBottomRef} />
        </div>
      </div>
    </div>
  );
}
