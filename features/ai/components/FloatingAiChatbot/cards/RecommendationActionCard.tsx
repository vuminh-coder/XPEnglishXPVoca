"use client";

import React from "react";
import Link from "next/link";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import {
  Mic,
  Headphones,
  BookOpen,
  ArrowRight,
  BookmarkCheck,
  Compass,
} from "lucide-react";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

export default function RecommendationActionCard({ data }: { data?: any }) {
  const storeDbData = useAiChatbotStore((state) => state.dbData);
  const setIsOpen = useAiChatbotStore((state) => state.setIsOpen);

  const rec = data || storeDbData?.recommendations;

  if (!rec) {
    return (
      <div className="pt-2.5 mt-1 border-t border-slate-200/80 dark:border-slate-800 divide-y divide-slate-200/70 dark:divide-slate-800">
        {[1, 2].map((i) => (
          <div key={i} className="py-2 space-y-1.5">
            <ShimmerText className="h-3 w-3/4" />
            <ShimmerText className="h-2.5 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  const { weakestSkill, srsDue, nextListening, nextGrammar, contextualTip } = rec;

  const items: Array<{
    key: string;
    icon: React.ReactNode;
    title: string;
    subtitle: string;
    link: string;
    cta: string;
  }> = [];

  if (weakestSkill) {
    items.push({
      key: "weak",
      icon: <Mic className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />,
      title: `Cần bứt phá: ${weakestSkill.label}`,
      subtitle: weakestSkill.advice,
      link: weakestSkill.link,
      cta: "Luyện",
    });
  }
  if (srsDue) {
    items.push({
      key: "srs",
      icon: <BookmarkCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
      title: "Ôn tập từ vựng Spaced Repetition",
      subtitle: srsDue.advice,
      link: srsDue.link,
      cta: "Ôn từ",
    });
  }
  if (nextListening) {
    items.push({
      key: "listen",
      icon: <Headphones className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />,
      title: `Dictation: ${nextListening.title}`,
      subtitle: `${nextListening.category} · ${nextListening.progressText}`,
      link: nextListening.link,
      cta: "Học",
    });
  }
  if (nextGrammar) {
    items.push({
      key: "grammar",
      icon: <BookOpen className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />,
      title: `Ngữ pháp: ${nextGrammar.title}`,
      subtitle: nextGrammar.advice,
      link: nextGrammar.link,
      cta: "Xem",
    });
  }

  return (
    <div className="pt-2.5 mt-1 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
        Đề xuất ưu tiên
      </div>

      <div className="divide-y divide-slate-200/70 dark:divide-slate-800/80 border-y border-slate-200/75 dark:border-slate-800">
        {items.map((item) => (
          <div
            key={item.key}
            className="py-2 flex items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <span className="shrink-0 mt-0.5">{item.icon}</span>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-xs text-slate-900 dark:text-white leading-snug">
                  {item.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  {item.subtitle}
                </div>
              </div>
            </div>

            <Link
              href={item.link}
              onClick={() => setIsOpen(false)}
              className="text-xs font-semibold text-[#0059bb] dark:text-sky-400 hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>{item.cta}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        ))}
      </div>

      {contextualTip && (
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-start gap-1.5 min-w-0">
            <Compass className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0 mt-0.5" />
            <span className="leading-snug">{contextualTip.description}</span>
          </div>
          {contextualTip.link && (
            <Link
              href={contextualTip.link}
              onClick={() => setIsOpen(false)}
              className="shrink-0 font-semibold text-[#0059bb] dark:text-sky-400 hover:underline inline-flex items-center gap-0.5"
            >
              <span>{contextualTip.actionText}</span>
              <ArrowRight className="w-2.5 h-2.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
