"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import { GrammarTopicCardShimmer } from "../catalog/GrammarTopicCard";
import { ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

const GRAMMAR_ROW_SPECS = [
  {
    title: "Nền tảng cốt lõi (A1 – A2)",
    subtitle: "12 thì động từ, từ loại, giới từ và các mẫu câu nền tảng mục tiêu TOEIC 500+.",
  },
  {
    title: "Tăng tốc & Bứt phá (B1 – B2)",
    subtitle: "Câu bị động, mệnh đề quan hệ, câu điều kiện và liên từ bứt phá 750+.",
  },
  {
    title: "Chinh phục 900+ & Học thuật (C1)",
    subtitle: "Đảo ngữ, giả định thức, rút gọn mệnh đề và cấu trúc bẫy Part 5–6.",
  },
] as const;

/**
 * Framed 3-row (`3 × 5 = 15` `aspect-[16/10]` tiles) catalog grid skeleton for `/study/grammar`.
 */
export function GrammarRowsSkeleton() {
  return (
    <div className="space-y-7">
      {GRAMMAR_ROW_SPECS.map((section, idx) => (
        <section
          key={section.title}
          className={
            idx > 0
              ? "pt-5 border-t border-slate-200/70 dark:border-slate-800/80 space-y-4"
              : "space-y-4"
          }
        >
          <div className="flex items-end justify-between gap-3 flex-wrap">
            <div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold text-main font-display tracking-tight">
                  {section.title}
                </h2>
                <span aria-busy="true" className="inline-flex">
                  <ShimmerText className="h-3.5 w-16 rounded" />
                </span>
              </div>
              <p className="text-xs text-sub mt-0.5">{section.subtitle}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="h-8 px-3.5 rounded-full text-xs font-semibold text-brand-text inline-flex items-center">
                Xem tất cả
              </span>
              <span className="h-8 px-3.5 rounded-full bg-surface-input border border-theme text-xs font-semibold text-sub inline-flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
                <span>Đổi bài</span>
              </span>
            </div>
          </div>

          <div
            aria-busy="true"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-x-4 xl:gap-x-5 gap-y-6"
          >
            {[1, 2, 3, 4, 5].map((card) => (
              <GrammarTopicCardShimmer key={card} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
