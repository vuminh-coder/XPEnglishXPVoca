"use client";

import React, { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import RoadmapActionCard from "./cards/RoadmapActionCard";
import RecommendationActionCard from "./cards/RecommendationActionCard";
import {
  Send,
  Mic,
  MicOff,
  Volume2,
  Copy,
  Check,
  Compass,
  BookmarkCheck,
  BookOpen,
  Languages,
  ArrowRight,
} from "lucide-react";
import { AiSparkleAvatar } from "@/shared/components/ui/AiSparkleIcon";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

const INTERNAL_URL_BASE = "https://internal.xpenglish.invalid";
const CONTROL_CHAR_PATTERN = /[\u0000-\u001F\u007F]/;

export function sanitizeMarkdownHref(rawHref: unknown): string | null {
  if (typeof rawHref !== "string") return null;
  const trimmed = rawHref.trim();
  if (!trimmed || CONTROL_CHAR_PATTERN.test(trimmed)) return null;

  // Block protocol-relative URLs (//evil.com), backslash variants (/\evil.com), and whitespace-obfuscated schemes
  if (
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    trimmed.startsWith("\\")
  ) {
    return null;
  }

  const compactScheme = trimmed.replace(/\s+/g, "").toLowerCase();
  if (/^(javascript|data|vbscript|file|blob):/.test(compactScheme)) {
    return null;
  }

  if (trimmed.startsWith("/")) {
    try {
      const parsedRelative = new URL(trimmed, INTERNAL_URL_BASE);
      if (parsedRelative.origin !== INTERNAL_URL_BASE) {
        return null;
      }
      return `${parsedRelative.pathname}${parsedRelative.search}${parsedRelative.hash}`;
    } catch {
      return null;
    }
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (!parsed.hostname || parsed.username || parsed.password) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

// ─── High-End Markdown Renderer with List, Blockquote, Link Support ───
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const tokenRegex = /(\*\*(.+?)\*\*)|(\*(.+?)\*)|(`(.+?)`)|(\[([^\]]+)\]\(([^)]+)\))/g;
  let lastIndex = 0;
  let match;
  const nodes: React.ReactNode[] = [];
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[1]) {
      // **bold**
      nodes.push(
        <strong key={`${keyPrefix}-b-${tokenIdx}`} className="font-bold text-main">
          {match[2]}
        </strong>
      );
    } else if (match[3]) {
      // *italic*
      nodes.push(
        <em key={`${keyPrefix}-i-${tokenIdx}`} className="italic">
          {match[4]}
        </em>
      );
    } else if (match[5]) {
      // `code`
      nodes.push(
        <code
          key={`${keyPrefix}-c-${tokenIdx}`}
          className="px-1 py-0.5 rounded bg-canvas-subtle text-brand-text text-[0.71875rem] font-mono border border-theme"
        >
          {match[6]}
        </code>
      );
    } else if (match[7]) {
      // [link](url)
      const safeHref = sanitizeMarkdownHref(match[9]);
      if (safeHref) {
        nodes.push(
          <a
            key={`${keyPrefix}-a-${tokenIdx}`}
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-text hover:underline font-semibold"
          >
            {match[8]}
          </a>
        );
      } else {
        nodes.push(
          <span key={`${keyPrefix}-a-${tokenIdx}`} className="font-semibold text-main">
            {match[8]}
          </span>
        );
      }
    }

    lastIndex = match.index + match[0].length;
    tokenIdx++;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function renderMarkdown(text: string): React.ReactNode {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      elements.push(<div key={`sp-${i}`} className="h-1" />);
      continue;
    }

    // Blockquote: > quote
    if (trimmed.startsWith("> ")) {
      elements.push(
        <div
          key={`q-${i}`}
          className="my-1 pl-2.5 py-1 border-l-2 border-brand text-sub italic text-[0.75rem] bg-brand-tint/50 rounded-r"
        >
          {renderInline(trimmed.slice(2), `q-${i}`)}
        </div>
      );
      continue;
    }

    // Bullet list: - or *
    if (/^[-*]\s+/.test(trimmed)) {
      const content = trimmed.replace(/^[-*]\s+/, "");
      elements.push(
        <div key={`li-${i}`} className="flex items-start gap-1.5 my-0.5 pl-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0 mt-1.5" />
          <div className="flex-1 text-[0.8125rem] leading-snug">{renderInline(content, `li-${i}`)}</div>
        </div>
      );
      continue;
    }

    // Numbered list: 1. 2. etc.
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      elements.push(
        <div key={`nl-${i}`} className="flex items-start gap-1.5 my-0.5 pl-0.5">
          <span className="font-bold text-brand-text shrink-0 text-[0.75rem]">
            {numMatch[1]}.
          </span>
          <div className="flex-1 text-[0.8125rem] leading-snug">{renderInline(numMatch[2], `nl-${i}`)}</div>
        </div>
      );
      continue;
    }

    // Regular line
    elements.push(
      <p key={`p-${i}`} className="text-[0.8125rem] leading-relaxed">
        {renderInline(rawLine, `p-${i}`)}
      </p>
    );
  }

  return <div className="space-y-1">{elements}</div>;
}

export default function SmartChatConversation() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    messages,
    isLoading,
    sendMessage,
    triggerRoadmapCard,
    triggerRecommendationCard,
    fetchDbRecommendations,
    dbData,
    setIsOpen,
  } = useAiChatbotStore();

  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [voiceLang, setVoiceLang] = useState<"en-US" | "vi-VN">("en-US");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    fetchDbRecommendations(pathname);
  }, [pathname, fetchDbRecommendations]);

  const toggleRecording = () => {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      // Fallback message in input placeholder rather than intrusive alert()
      setInput("Trình duyệt chưa hỗ trợ Web Speech API.");
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = voiceLang;
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => setIsRecording(true);
      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join("");
        setInput(transcript);
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsRecording(false);
    }
  };

  const toggleVoiceLang = () => {
    setVoiceLang((prev) => (prev === "en-US" ? "vi-VN" : "en-US"));
  };

  const handleSpeak = (id: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = text
      .replace(/[*_#`~>]/g, "")
      .replace(/\[.*?\]\(.*?\)/g, "");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;

    const hasVietnamese = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(
      cleanText
    );
    utterance.lang = hasVietnamese ? "vi-VN" : "en-US";

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;
    const textToSend = input.trim();
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    sendMessage(textToSend, pathname);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickCommand = (id: string) => {
    switch (id) {
      case "roadmap":
        triggerRoadmapCard();
        break;
      case "recommendation":
        triggerRecommendationCard();
        break;
      case "srs":
        sendMessage("Tôi muốn kiểm tra từ vựng cần ôn tập hôm nay", pathname);
        break;
      case "grammar":
        setInput("Giải thích ngữ pháp: ");
        textareaRef.current?.focus();
        break;
    }
  };

  const isRoadmapCardDisplayed = messages.some(
    (msg) => msg.cardType === "welcome" || msg.cardType === "roadmap"
  );

  // Quick Action Commands — flat inline editorial actions
  const QUICK_COMMANDS = [
    ...(!isRoadmapCardDisplayed
      ? [
          {
            id: "roadmap",
            label: "Lộ trình hôm nay",
            icon: <Compass className="w-3 h-3 text-brand-text" />,
          },
        ]
      : []),
    {
      id: "recommendation",
      label: "Gợi ý bài học",
      icon: <AiSparkleAvatar label="Gợi ý bài học" size="sm" iconClassName="w-3.5 h-3.5" />,
    },
    {
      id: "srs",
      label: "Ôn từ vựng SRS",
      icon: <BookmarkCheck className="w-3 h-3 text-brand-text" />,
    },
    {
      id: "grammar",
      label: "Hỏi ngữ pháp",
      icon: <BookOpen className="w-3 h-3 text-brand-text" />,
    },
  ];

  return (
    <div className="flex flex-col h-full bg-surface">
      {/* 1. Flat Unboxed Conversational Stream (full drawer width, zero concentric card boxes) */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3.5 hide-scrollbar">
        {messages.map((msg) => {
          const isAi = msg.role === "ai";
          const isCardMessage =
            msg.cardType === "welcome" ||
            msg.cardType === "roadmap" ||
            msg.cardType === "recommendation";
          const showBubbleFollowUps =
            msg.cardType !== "welcome" &&
            msg.suggestedActions &&
            msg.suggestedActions.length > 0;

          if (!isAi) {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] bg-brand text-[var(--color-primary-contrast)] px-4 py-2 rounded-[20px] text-[0.8125rem] leading-relaxed whitespace-pre-wrap font-medium">
                  {msg.text}
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="space-y-1.5 text-main">
              {/* Rich text rendered directly on warm canvas */}
              <div className="text-[0.8125rem] leading-relaxed font-medium">
                {renderMarkdown(msg.text)}
              </div>

              {/* Embedded Unboxed Action Sections */}
              {msg.cardType === "welcome" && <RoadmapActionCard data={dbData} />}
              {msg.cardType === "roadmap" && (
                <RoadmapActionCard data={msg.cardData || dbData} />
              )}
              {msg.cardType === "recommendation" && (
                <RecommendationActionCard data={msg.cardData || dbData?.recommendations} />
              )}

              {/* Clean Follow-Up Text Links */}
              {showBubbleFollowUps && (
                <div className="pt-1.5 flex flex-wrap gap-x-3.5 gap-y-1">
                  {msg.suggestedActions!.map((act, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        if (act.prompt) {
                          sendMessage(act.prompt, pathname);
                        } else if (act.path) {
                          setIsOpen(false);
                          router.push(act.path);
                        }
                      }}
                      className="text-xs font-semibold text-brand-text hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>
                        {act.label
                          .replace(
                            /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu,
                            ""
                          )
                          .trim()}
                      </span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  ))}
                </div>
              )}

              {/* Subtle Audio & Copy utility strictly on text replies */}
              {!isCardMessage && (
                <div className="pt-0.5 flex items-center gap-1 text-muted-theme">
                  <button
                    type="button"
                    onClick={() => handleSpeak(msg.id, msg.text)}
                    aria-label="Nghe phát âm"
                    title="Nghe phát âm"
                    className={`p-1 rounded-md hover:text-main transition-colors cursor-pointer ${
                      speakingId === msg.id ? "text-brand-text animate-pulse" : ""
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[1.8]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.text)}
                    aria-label="Sao chép nội dung"
                    title="Sao chép"
                    className="p-1 rounded-md hover:text-main transition-colors cursor-pointer"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[2]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 stroke-[1.8]" />
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {/* Skeleton Typing Indicator */}
        {isLoading && (
          <div className="flex items-start gap-2.5 py-1">
            <AiSparkleAvatar label="XP Mentor" isActive size="sm" className="w-5 h-5 mt-0.5" />
            <div className="space-y-1.5 flex-1">
              <ShimmerBox className="h-3 rounded-full w-3/4" />
              <ShimmerBox className="h-3 rounded-full w-1/2" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 2. Unboxed Inline Quick Command Links + Messenger-Style Single-Row Pill Composer */}
      <div className="px-3 pt-2 pb-2.5 bg-surface border-t border-theme space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-0.5">
          {QUICK_COMMANDS.map((cmd, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleQuickCommand(cmd.id)}
              disabled={isLoading}
              className="text-[0.71875rem] font-semibold text-sub hover:text-brand-text inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
            >
              {cmd.icon}
              <span>{cmd.label}</span>
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-end gap-1.5"
        >
          {/* Left Voice Controls (Messenger-style compact circular actions) */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={toggleRecording}
              aria-label={isRecording ? "Dừng ghi âm" : "Nói chuyện bằng Micro"}
              title={isRecording ? "Dừng ghi âm" : `Nói tiếng ${voiceLang === "en-US" ? "Anh" : "Việt"}`}
              className={`w-[34px] h-[34px] rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                isRecording
                  ? "bg-crimson-accent text-[var(--color-primary-contrast)] animate-pulse"
                  : "text-brand-text hover:bg-surface-hover"
              }`}
            >
              {isRecording ? (
                <MicOff className="w-4 h-4 stroke-[2]" />
              ) : (
                <Mic className="w-4 h-4 stroke-[2]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleVoiceLang}
              aria-label={`Ngôn ngữ micro: ${voiceLang === "en-US" ? "Tiếng Anh" : "Tiếng Việt"}`}
              title={`Ngôn ngữ giọng nói: ${voiceLang === "en-US" ? "Tiếng Anh (en-US)" : "Tiếng Việt (vi-VN)"}`}
              className="h-[34px] px-1.5 rounded-full text-[0.6875rem] font-semibold text-sub hover:text-main hover:bg-surface-hover inline-flex items-center gap-0.5 transition-colors cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5 text-brand-text shrink-0" />
              <span>{voiceLang === "en-US" ? "EN" : "VI"}</span>
            </button>
          </div>

          {/* Center Messenger Rounded Pill Input */}
          <div className="flex-1 min-w-0 min-h-[34px] rounded-[18px] bg-surface-input border border-theme focus-within:bg-surface focus-within:border-brand px-3.5 py-[5px] flex items-center transition-colors">
            <label htmlFor="ai-chat-input" className="sr-only">
              Nhập câu hỏi hoặc yêu cầu học tập cho trợ lý AI
            </label>
            <textarea
              id="ai-chat-input"
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = "auto";
                const newHeight = Math.min(Math.max(e.target.scrollHeight, 22), 84);
                e.target.style.height = `${newHeight}px`;
                e.target.style.overflowY = e.target.scrollHeight > 84 ? "auto" : "hidden";
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                isRecording
                  ? `Đang nghe (${voiceLang === "en-US" ? "EN" : "VI"})...`
                  : "Nhắn với XP Mentor..."
              }
              className="w-full min-h-[22px] max-h-[84px] py-0 text-[0.8125rem] leading-[22px] bg-transparent border-0 focus:outline-none resize-none text-main placeholder:text-muted-theme overflow-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            />
          </div>

          {/* Right Circular Send Button */}
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            aria-label="Gửi tin nhắn"
            title="Gửi"
            className="w-[34px] h-[34px] rounded-full bg-brand hover:bg-brand-hover disabled:bg-transparent disabled:text-muted-theme text-[var(--color-primary-contrast)] inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4 stroke-[2]" />
          </button>
        </form>
      </div>
    </div>
  );
}
