"use client";

import React from "react";
import {
  CheckCircle2,
  MessageSquare,
  Search,
  Lightbulb,
  Sparkles,
  BookOpen,
  AlertCircle,
} from "lucide-react";

interface FormattedExplanationProps {
  content: string;
  className?: string;
}

const LEADING_EMOJI_PATTERN =
  /^(🎯|🗣️|🔍|💡|⚡|📚|📝|✅|⚠️|✨|⭐|👉)\s*/u;

function resolvePrefixIcon(emoji: string): React.ReactNode {
  switch (emoji) {
    case "🎯":
    case "✅":
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-text shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />;
    case "⚠️":
      return <AlertCircle className="w-3.5 h-3.5 text-crimson-text shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />;
    case "💡":
      return <Lightbulb className="w-3.5 h-3.5 text-amber-text shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />;
    case "🔍":
      return <Search className="w-3.5 h-3.5 text-brand-text shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />;
    case "🗣️":
      return <MessageSquare className="w-3.5 h-3.5 text-brand-text shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />;
    case "📚":
    case "📝":
      return <BookOpen className="w-3.5 h-3.5 text-brand-text shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />;
    default:
      return <Sparkles className="w-3.5 h-3.5 text-brand-text shrink-0 mt-0.5" strokeWidth={1.85} aria-hidden="true" />;
  }
}

/**
 * Parses inline formatting: **bold**, `code`, IPA phonetics, *"quotes"*, and *italic*
 */
function parseInlineFormatting(text: string): React.ReactNode[] {
  const regex = /(\*\*.*?\*\*|`.*?`|\*".*?"\*|\(\/[^)]+\/\)|\*.*?\*)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (!part) return null;

    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={index} className="font-bold text-main font-sans">
          {parseInlineFormatting(inner)}
        </strong>
      );
    }

    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 rounded-md bg-brand-tint text-brand-text font-sans text-xs font-semibold border border-brand-subtle select-text inline align-baseline"
        >
          {inner}
        </code>
      );
    }

    if (part.startsWith("(/") && part.endsWith("/)")) {
      return (
        <span
          key={index}
          className="whitespace-nowrap text-sub font-semibold font-sans text-xs ml-1"
        >
          {part}
        </span>
      );
    }

    if (part.startsWith('*"') && part.endsWith('"*') && part.length >= 4) {
      const inner = part.slice(2, -2);
      return (
        <span
          key={index}
          className="text-main font-medium px-1 bg-canvas-subtle rounded border border-theme inline"
        >
          &ldquo;{inner}&rdquo;
        </span>
      );
    }

    if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <span key={index} className="text-main font-medium">
          {inner}
        </span>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

export function FormattedExplanation({
  content,
  className = "",
}: FormattedExplanationProps) {
  if (!content) return null;

  const lines = content.split("\n");

  return (
    <div
      className={`space-y-2 text-xs sm:text-sm text-main leading-relaxed font-sans select-text ${className}`}
    >
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();

        if (!line) {
          return <div key={idx} className="h-1" />;
        }

        const isQuoteLine =
          (line.startsWith('*"') && line.endsWith('"*')) ||
          (line.startsWith('"') && line.endsWith('"'));

        if (isQuoteLine) {
          const cleanQuote = line.replace(/^\*?"|"\*?$/g, "");
          return (
            <div
              key={idx}
              className="my-1.5 pl-3.5 py-1 border-l-2 border-brand-subtle text-xs sm:text-sm text-main font-medium leading-relaxed"
            >
              &ldquo;{cleanQuote}&rdquo;
            </div>
          );
        }

        const emojiMatch = line.match(LEADING_EMOJI_PATTERN);
        const leadingEmoji = emojiMatch?.[1];
        const normalizedLine = leadingEmoji
          ? line.slice(emojiMatch![0].length).replace(/[⭐⚡⚠️💡✗✓✨🎯🔍]/gu, "").trim()
          : line.replace(/[⭐⚡⚠️💡✗✓✨🎯🔍]/gu, "");

        const isStandaloneHeader =
          (Boolean(leadingEmoji) && normalizedLine.length < 90 && (normalizedLine.endsWith(":") || normalizedLine.endsWith("**"))) ||
          /^\[.*\]$/.test(normalizedLine);

        if (isStandaloneHeader) {
          return (
            <div
              key={idx}
              className="mt-3 first:mt-0 pt-2 first:pt-0 border-t border-theme first:border-0 text-xs sm:text-sm font-bold text-main leading-snug flex items-start gap-2"
            >
              {leadingEmoji && resolvePrefixIcon(leadingEmoji)}
              <span>{parseInlineFormatting(normalizedLine)}</span>
            </div>
          );
        }

        if (normalizedLine.startsWith("- ") || normalizedLine.startsWith("• ")) {
          const textWithoutBullet = normalizedLine.replace(/^[-•]\s*/, "");
          return (
            <div
              key={idx}
              className="flex items-start gap-2 pl-2 sm:pl-2.5 py-0.5 leading-relaxed"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0 mt-2" />
              <div className="flex-1 min-w-0">
                {parseInlineFormatting(textWithoutBullet)}
              </div>
            </div>
          );
        }

        if (/^\d+\.\s+/.test(normalizedLine)) {
          const numMatch = normalizedLine.match(/^(\d+\.)\s+(.*)/);
          if (numMatch) {
            return (
              <div
                key={idx}
                className="flex items-start gap-2 pl-2 sm:pl-2.5 py-0.5 leading-relaxed"
              >
                <span className="font-bold text-brand-text shrink-0 text-xs mt-0.5 tabular-nums">
                  {numMatch[1]}
                </span>
                <div className="flex-1 min-w-0">
                  {parseInlineFormatting(numMatch[2])}
                </div>
              </div>
            );
          }
        }

        if (leadingEmoji) {
          return (
            <div key={idx} className="flex items-start gap-2 leading-relaxed">
              {resolvePrefixIcon(leadingEmoji)}
              <p className="flex-1 min-w-0">{parseInlineFormatting(normalizedLine)}</p>
            </div>
          );
        }

        return (
          <p key={idx} className="leading-relaxed">
            {parseInlineFormatting(normalizedLine)}
          </p>
        );
      })}
    </div>
  );
}
