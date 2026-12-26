"use client";

import React from "react";
import { AlertCircle, ArrowRight, BookMarked, ChevronRight, Compass, Shuffle } from "lucide-react";
import { ShimmerBox, ShimmerText } from "@/shared/components/feedback/ShimmerSkeleton";

const SMART_DRILL_ROWS = [
  {
    title: "Từ hay sai & dễ nhầm",
    desc: "Ưu tiên lặp lại các từ bạn làm sai gần đây qua SRS",
    iconBg: "bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400",
    Icon: AlertCircle,
  },
  {
    title: "Sổ từ đã lưu của tôi",
    desc: "Thực hành nhanh các từ vựng bạn đã đánh dấu sao",
    iconBg: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400",
    Icon: BookMarked,
  },
  {
    title: "Đề phản xạ tổng hợp",
    desc: "Kiểm tra phản xạ ngẫu nhiên đa chủ đề A1–C1",
    iconBg: "bg-brand-tint text-brand-text",
    Icon: Shuffle,
  },
] as const;

/**
 * Framed Spotlight (5/12) + Smart Drill Ledger (7/12) skeleton for `/vocabulary`.
 * Keeps column borders, static row labels, icons, and CTA pill outline mounted immediately;
 * only dynamic roadmap title and saved counts shimmer inside `aria-busy="true"`.
 */
export function VocabularySmartDeckSkeleton() {
  return (
    <section
      aria-busy="true"
      aria-label="Đang tải bộ luyện nhanh thông minh"
      className="grid grid-cols-1 lg:grid-cols-12 gap-y-5 lg:gap-y-0 pb-5 border-b border-theme"
    >
      {/* Left 5/12: Active AI Roadmap Spotlight */}
      <div className="lg:col-span-5 lg:pr-8 lg:border-r lg:border-theme flex flex-col justify-between gap-3.5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-text">
            <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <ShimmerBox className="h-3.5 w-36 rounded" />
          </div>
          <ShimmerBox className="h-6 w-56 max-w-full rounded-md" />
          <p className="text-xs sm:text-sm text-sub leading-relaxed">
            Tiếp tục bài đang học theo chế độ ôn từ để giữ nhịp lộ trình.
          </p>
        </div>

        <div>
          <span className="inline-flex items-center justify-center gap-1.5 h-9 px-5 rounded-full bg-brand/85 text-[var(--color-primary-contrast)] text-xs sm:text-sm font-semibold opacity-85">
            <span>Tiếp tục lộ trình</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </span>
        </div>
      </div>

      {/* Right 7/12: 3 Hairline Smart Drill Rows */}
      <div className="lg:col-span-7 lg:pl-8 border-t lg:border-t-0 border-theme pt-3 lg:pt-0 divide-y divide-theme flex flex-col justify-center">
        {SMART_DRILL_ROWS.map(({ title, desc, iconBg, Icon }) => (
          <div key={title} className="flex items-center justify-between gap-3 sm:gap-4 py-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-main leading-snug">{title}</p>
                <p className="text-xs text-sub leading-snug mt-0.5">{desc}</p>
              </div>
            </div>
            <div className="shrink-0 flex items-center gap-1.5 pl-2">
              <ShimmerText className="h-3.5 w-16 rounded" />
              <ChevronRight className="w-4 h-4 text-muted-theme" aria-hidden="true" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
