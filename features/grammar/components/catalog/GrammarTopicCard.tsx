"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { getGrammarTopicIcon } from "../GrammarTopicIcon";
import type { GrammarTopic, GrammarLevel } from "../../types/grammarTypes";

export interface GrammarTopicCardProps {
  topic: GrammarTopic;
  index?: number;
  status?: {
    completed?: boolean;
    inProgress?: boolean;
    score?: number;
  };
  compact?: boolean;
}

const LEVEL_COVER_CONFIG: Record<
  GrammarLevel,
  { cefr: string; gradient: string; accentBorder: string }
> = {
  basic: {
    cefr: "A1 – A2",
    gradient:
      "from-sky-50/95 via-blue-50/60 to-indigo-50/75 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/45",
    accentBorder: "border-slate-200/85 dark:border-slate-800 group-hover:border-[#0059bb]/45 dark:group-hover:border-sky-500/45",
  },
  intermediate: {
    cefr: "B1 – B2",
    gradient:
      "from-amber-50/85 via-orange-50/45 to-stone-100/75 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/35",
    accentBorder: "border-slate-200/85 dark:border-slate-800 group-hover:border-[#0059bb]/45 dark:group-hover:border-sky-500/45",
  },
  advanced: {
    cefr: "C1",
    gradient:
      "from-violet-50/85 via-purple-50/45 to-slate-100/80 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950/40",
    accentBorder: "border-slate-200/85 dark:border-slate-800 group-hover:border-[#0059bb]/45 dark:group-hover:border-sky-500/45",
  },
};

export function GrammarTopicCard({
  topic,
  status,
}: GrammarTopicCardProps) {
  const cover = LEVEL_COVER_CONFIG[topic.level];
  const isCompleted = Boolean(status?.completed);
  const isInProgress = Boolean(!isCompleted && status?.inProgress);

  return (
    <Link
      href={`/study/grammar/${topic.id}`}
      className="group block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#fffefb] dark:focus-visible:ring-offset-slate-950"
    >
      {/* Editorial 16:10 Visual Cover */}
      <div
        className={`relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-gradient-to-br ${cover.gradient} border transition-colors ${
          isCompleted
            ? "border-emerald-300/80 dark:border-emerald-800/70 group-hover:border-emerald-500/60"
            : cover.accentBorder
        }`}
      >
        {/* Subtle editorial grid rule lines */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-35 dark:opacity-15 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "16px 16px",
          }}
        />

        {/* Centered Topic Emblem */}
        <div className="relative h-full w-full flex items-center justify-center">
          <div className="w-11 h-11 rounded-xl bg-white/95 dark:bg-slate-950/90 border border-slate-200/80 dark:border-slate-800 flex items-center justify-center shadow-2xs transition-transform duration-300 group-hover:scale-105">
            {getGrammarTopicIcon(topic.id)}
          </div>
        </div>

        {/* Minimal bottom-left CEFR level tag */}
        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-950/85 border border-slate-200/80 dark:border-slate-800 text-[10px] font-bold tracking-wide text-slate-700 dark:text-slate-300 tabular-nums">
          {cover.cefr}
        </span>

        {/* Top-right status badge only when learned/in progress */}
        {isCompleted && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50/95 dark:bg-emerald-950/85 border border-emerald-200/90 dark:border-emerald-800/70 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
            <CheckCircle2 className="w-3 h-3" />
            <span>{status?.score ? `${status.score}%` : "Đã thuộc"}</span>
          </span>
        )}
        {isInProgress && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50/95 dark:bg-sky-950/85 border border-sky-200/90 dark:border-sky-800/70 text-[10px] font-bold text-[#0059bb] dark:text-sky-300 tabular-nums">
            <span>Đang học {status?.score ? `· ${status.score}%` : ""}</span>
          </span>
        )}
      </div>

      {/* Unboxed Typography directly on warm canvas */}
      <div className="pt-2.5 space-y-0.5">
        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
          {topic.focus} · 5 câu
        </p>
        <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors line-clamp-1 leading-snug">
          {topic.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
          {topic.nameEn}
        </p>
      </div>
    </Link>
  );
}

export function GrammarTopicCardShimmer() {
  return (
    <div className="select-none animate-pulse">
      <div className="aspect-[16/10] w-full rounded-xl bg-slate-200/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-800" />
      <div className="pt-2.5 space-y-1.5">
        <div className="h-3 w-28 rounded bg-slate-200/80 dark:bg-slate-800" />
        <div className="h-4 w-4/5 rounded bg-slate-200/80 dark:bg-slate-800" />
        <div className="h-3 w-2/3 rounded bg-slate-200/60 dark:bg-slate-800/70" />
      </div>
    </div>
  );
}
