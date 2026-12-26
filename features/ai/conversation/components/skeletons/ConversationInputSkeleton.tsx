"use client";

import React from "react";
import { Mic, Send } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

/**
 * Framed bottom pill composer skeleton matching `AiConversationInputDock` (`h-10 rounded-full` controls).
 */
export function ConversationInputSkeleton() {
  return (
    <div
      aria-busy="true"
      className="px-2.5 sm:px-6 pb-2 sm:pb-4 pt-2 border-t border-theme bg-canvas shrink-0 select-none"
    >
      <div className="w-full max-w-3xl mx-auto space-y-2">
        {/* Mobile suggestion chips strip (< lg) */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-hidden px-0.5 py-0.5">
          <ShimmerBox className="h-4 w-12 rounded shrink-0" />
          <ShimmerBox className="h-7 w-36 rounded-lg shrink-0" />
          <ShimmerBox className="h-7 w-32 rounded-lg shrink-0" />
          <ShimmerBox className="h-7 w-20 rounded-lg shrink-0" />
        </div>

        {/* Single-Row Messenger Pill Composer */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-brand/75 text-[var(--color-primary-contrast)] flex items-center justify-center shrink-0 opacity-85">
            <Mic className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          </div>

          <div className="flex-1 min-w-0 h-10 rounded-full bg-surface-input border border-theme px-4 flex items-center">
            <ShimmerBox className="h-3.5 w-48 max-w-full rounded" />
          </div>

          <div className="w-10 h-10 rounded-full bg-surface-input border border-theme text-muted-theme inline-flex items-center justify-center shrink-0">
            <Send className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
