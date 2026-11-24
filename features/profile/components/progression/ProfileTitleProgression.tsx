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
      className="space-y-4 pb-6 border-b border-slate-200/80 dark:border-slate-800"
    >
      <div>
        <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
          Lộ trình Danh hiệu
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Thăng cấp tự động khi tích lũy XP từ bài học
        </p>
      </div>

      <ol className="relative space-y-3 border-l border-slate-200 dark:border-slate-800 ml-3 pl-5">
        {titleProgression.map((tier) => (
          <li key={tier.level} className="relative flex items-center justify-between gap-2">
            <span
              className={`absolute -left-[27px] w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                tier.isCurrent
                  ? "bg-[#0059bb] border-[#0059bb] text-white"
                  : tier.unlocked
                  ? "bg-[#10b981] border-[#10b981] text-white"
                  : "bg-[#fffefb] dark:bg-[#05070b] border-slate-300 dark:border-slate-700"
              }`}
            >
              {tier.unlocked && <Check className="w-2 h-2 stroke-[3]" />}
            </span>

            <div className="min-w-0">
              <p
                className={`text-xs font-semibold truncate ${
                  tier.isCurrent
                    ? "text-[#0059bb] dark:text-sky-400"
                    : tier.unlocked
                    ? "text-slate-900 dark:text-white"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                Cấp {tier.level} · {tier.title}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                Mốc {tier.xpRequired.toLocaleString()} XP
              </p>
            </div>

            {tier.isCurrent ? (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0059bb]/10 text-[#0059bb] dark:bg-sky-900/40 dark:text-sky-300 shrink-0">
                Hiện tại
              </span>
            ) : tier.unlocked ? (
              <span className="text-[11px] font-medium text-[#10b981] dark:text-emerald-400 shrink-0">
                Đã mở
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}
