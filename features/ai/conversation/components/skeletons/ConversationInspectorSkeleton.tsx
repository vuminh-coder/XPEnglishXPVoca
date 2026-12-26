"use client";

import React from "react";
import { Lightbulb, Sparkles, Target } from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

export type ConversationInspectorSection = "goals" | "vocab" | "phrases" | "advice";

function GoalsRowsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-1">
      {[1, 2, 3].map((i) => (
        <div key={i} className="px-2 py-2 flex items-center gap-2.5">
          <ShimmerCircle className="w-3.5 h-3.5 shrink-0" />
          <ShimmerBox className="h-3.5 w-44 rounded" />
        </div>
      ))}
    </div>
  );
}

function VocabRowsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-0.5">
      {[1, 2, 3].map((i) => (
        <div key={i} className="px-2 py-2 flex items-center justify-between gap-2">
          <div className="space-y-1 flex-1 min-w-0">
            <ShimmerBox className="h-3.5 w-20 rounded" />
            <ShimmerBox className="h-3 w-28 rounded" />
          </div>
          <ShimmerBox className="w-3.5 h-3.5 rounded shrink-0" />
        </div>
      ))}
    </div>
  );
}

function PhrasesRowsSkeleton() {
  return (
    <div aria-busy="true" className="space-y-1.5">
      {[1, 2].map((i) => (
        <div
          key={i}
          className="border-l-2 border-amber-accent/70 pl-2.5 pr-1.5 py-2 flex items-center justify-between gap-2"
        >
          <div className="flex-1 space-y-1.5">
            <ShimmerBox className="h-3 w-full rounded" />
            <ShimmerBox className="h-3 w-3/4 rounded" />
          </div>
          <ShimmerBox className="w-3.5 h-3.5 rounded shrink-0" />
        </div>
      ))}
    </div>
  );
}

function AdviceRowSkeleton() {
  return (
    <div aria-busy="true" className="border-l-2 border-brand/50 pl-2.5 space-y-1.5">
      <ShimmerBox className="h-3 w-full rounded" />
      <ShimmerBox className="h-3 w-5/6 rounded" />
    </div>
  );
}

/**
 * Framed right utility rail skeleton matching `AiConversationInspectorDock`.
 * Keeps static headings (`Mục tiêu cuộc hội thoại`, `Từ vựng ngữ cảnh`, `Mẫu câu gợi ý`, `Mẹo giao tiếp`)
 * and hairline dividers mounted immediately while shimmering only dynamic rows inside.
 */
export function ConversationInspectorSkeleton({
  sectionOnly,
}: {
  sectionOnly?: ConversationInspectorSection;
} = {}) {
  if (sectionOnly === "goals") return <GoalsRowsSkeleton />;
  if (sectionOnly === "vocab") return <VocabRowsSkeleton />;
  if (sectionOnly === "phrases") return <PhrasesRowsSkeleton />;
  if (sectionOnly === "advice") return <AdviceRowSkeleton />;

  return (
    <aside className="hidden lg:flex lg:flex-col w-[18rem] xl:w-[19rem] shrink-0 border-l border-theme bg-surface h-full min-h-0 px-4 py-4 space-y-5 overflow-hidden select-none">
      {/* 1. Goals */}
      <div className="space-y-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-theme">
          <span className="text-xs font-semibold text-main flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
            <span>Mục tiêu cuộc hội thoại</span>
          </span>
          <ShimmerBox className="h-3.5 w-8 rounded" />
        </div>
        <GoalsRowsSkeleton />
      </div>

      {/* 2. Contextual Vocabulary */}
      <div className="pt-4 border-t border-theme space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-main flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
            <span>Từ vựng ngữ cảnh</span>
          </span>
          <span className="text-xs font-normal text-muted-theme">Click tra/nghe</span>
        </div>
        <VocabRowsSkeleton />
      </div>

      {/* 3. Suggested Phrases */}
      <div className="pt-4 border-t border-theme space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-main flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-text" aria-hidden="true" />
            <span>Mẫu câu gợi ý</span>
          </span>
          <span className="text-xs font-normal text-muted-theme">Click để chèn</span>
        </div>
        <PhrasesRowsSkeleton />
      </div>

      {/* 4. Mẹo giao tiếp */}
      <div className="pt-4 border-t border-theme space-y-1.5 shrink-0">
        <span className="text-xs font-semibold text-main flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
          <span>Mẹo giao tiếp</span>
        </span>
        <AdviceRowSkeleton />
      </div>
    </aside>
  );
}
