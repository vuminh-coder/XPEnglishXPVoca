"use client";

import React from "react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed Messenger-style chat stream skeleton for `/ai/conversation`.
 * Matches `AiConversationChatStream`: keeps the borderless `--messenger-page-bg` surface
 * and flat borderless `rounded-[18px]` `--messenger-ai-bg` bubble geometry with 28px bottom-aligned avatar.
 */
export function ConversationStreamSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-6 bg-[var(--messenger-page-bg)]"
    >
      <div className="w-full max-w-3xl mx-auto flex flex-col min-h-full py-4 sm:py-6 font-sans">
        {/* Topic Intro Header Slot */}
        <div className="mb-4 pb-4 border-b border-theme space-y-2 text-left">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <ShimmerBox className="h-3.5 w-28 rounded" />
            <ShimmerBox className="h-3.5 w-24 rounded opacity-75" />
            <ShimmerBox className="h-3.5 w-20 rounded opacity-75" />
          </div>
          <ShimmerBox className="h-7 w-56 max-w-full rounded-lg" />
          <ShimmerBox className="h-4 w-80 max-w-full rounded" />
          <ShimmerBox className="h-3.5 w-64 max-w-full rounded opacity-80" />
        </div>

        {/* Borderless Messenger AI Bubble + 28px Bottom Avatar */}
        <div className="flex items-end gap-2 w-full">
          <div className="w-7 h-7 shrink-0 flex items-end justify-center">
            <ShimmerCircle className="w-7 h-7" />
          </div>
          <div className="max-w-[80%] md:max-w-[65%] w-fit min-w-[min(100%,18rem)] sm:min-w-[26rem] px-[12px] py-[8px] rounded-[18px] bg-[var(--messenger-ai-bg)] space-y-2">
            <ShimmerBox className="h-4 w-full rounded" />
            <ShimmerBox className="h-4 w-5/6 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
