"use client";

import React from "react";
import { Star } from "lucide-react";
import { SUCCESS_STORIES } from "../../constants";

export interface PremiumSuccessStoriesProps {
  footerSlot?: React.ReactNode;
}

export function PremiumSuccessStories({ footerSlot }: PremiumSuccessStoriesProps) {
  return (
    <section aria-label="Học viên đã bứt phá" className="space-y-4">
      <div className="flex items-baseline justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-base font-bold text-main font-display">
            Học viên đã bứt phá cùng XP Pro
          </h2>
          <p className="text-xs text-sub font-medium mt-0.5">
            Kết quả thực tế từ cộng đồng học viên luyện thi TOEIC &amp; IELTS
          </p>
        </div>
        <span className="text-xs font-semibold text-sub tabular-nums">
          4.9/5 · 12.500+ đánh giá xác thực
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[var(--xp-border)] border-t border-theme">
        {SUCCESS_STORIES.map((item, idx) => (
          <figure
            key={item.name}
            className={`py-5 flex flex-col justify-between gap-4 ${
              idx === 0 ? "md:pr-7" : idx === SUCCESS_STORIES.length - 1 ? "md:pl-7" : "md:px-7"
            }`}
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {item.badge}
                </span>
                <span className="flex gap-0.5" aria-label={`${item.rating ?? 5} sao`}>
                  {[...Array(item.rating ?? 5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400 stroke-none" />
                  ))}
                </span>
              </div>
              <blockquote className="text-xs sm:text-[0.8125rem] text-sub leading-relaxed font-medium">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
            </div>

            <figcaption className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-brand-tint text-brand-text font-bold text-xs flex items-center justify-center shrink-0">
                {item.initials}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-main truncate">
                  {item.name}
                </span>
                <span className="block text-xs text-sub truncate">
                  {item.role}
                </span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      {footerSlot}
    </section>
  );
}
