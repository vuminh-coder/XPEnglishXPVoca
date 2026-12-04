"use client";

import React from "react";
import { Check } from "lucide-react";
import type { TitleProgressionItem } from "../../types";

interface ProfileTitleProgressionProps {
  titleProgression: TitleProgressionItem[];
}

export function ProfileTitleProgression({
  titleProgression,
}: ProfileTitleProgressionProps) {
  return (
    <section
      aria-label="Lộ trình danh hiệu học viên"
      className="space-y-4 pb-6 border-b border-theme"
    >
      <div>
        <h2 className="text-base font-bold tracking-tight text-main">
          Lộ trình Danh hiệu
        </h2>
        <p className="text-xs text-sub mt-0.5">
          Thăng cấp tự động khi tích lũy XP từ bài học
        </p>
      </div>

      <ol className="relative space-y-3 border-l border-theme ml-3 pl-5">
        {titleProgression.map((tier) => (
          <li key={tier.level} className="relative flex items-center justify-between gap-2">
            <span
              className={`absolute -left-[27px] w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                tier.isCurrent
                  ? "bg-brand border-brand text-white"
                  : tier.unlocked
                  ? "bg-emerald-500 border-emerald-500 text-white"
                  : "bg-canvas border-theme-strong"
              }`}
            >
              {tier.unlocked && <Check className="w-2 h-2 stroke-[3]" />}
            </span>

            <div className="min-w-0">
              <p
                className={`text-xs font-semibold truncate ${
                  tier.isCurrent
                    ? "text-brand-text"
                    : tier.unlocked
                    ? "text-main"
                    : "text-sub"
                }`}
              >
                Cấp {tier.level} · {tier.title}
              </p>
              <p className="text-[0.6875rem] text-muted-theme tabular-nums">
                Mốc {tier.xpRequired.toLocaleString()} XP
              </p>
            </div>

            {tier.isCurrent ? (
              <span className="px-2 py-0.5 rounded-full text-[0.625rem] font-bold bg-brand-tint text-brand-text shrink-0">
                Hiện tại
              </span>
            ) : tier.unlocked ? (
              <span className="text-[0.6875rem] font-medium text-emerald-600 dark:text-emerald-400 shrink-0">
                Đã mở
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
