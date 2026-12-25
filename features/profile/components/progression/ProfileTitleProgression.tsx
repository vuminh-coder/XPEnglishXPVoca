"use client";

import React, { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { TitleProgressionItem } from "../../types";

interface ProfileTitleProgressionProps {
  titleProgression: TitleProgressionItem[];
}

export function ProfileTitleProgression({
  titleProgression,
}: ProfileTitleProgressionProps) {
  const [expanded, setExpanded] = useState(false);

  const currentTier = titleProgression.find((t) => t.isCurrent) ?? titleProgression[0];
  const nextTier = titleProgression.find((t) => !t.unlocked);

  return (
    <section aria-label="Lộ trình danh hiệu học viên" className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-base font-bold tracking-tight text-main">
            Lộ trình Danh hiệu
          </h2>
          <p className="text-xs text-sub mt-0.5">
            {nextTier
              ? `Hiện tại: Cấp ${currentTier?.level ?? 1} · Kế tiếp: Cấp ${nextTier.level} (${nextTier.xpRequired.toLocaleString()} XP)`
              : `Đã đạt mốc danh hiệu cao nhất (Cấp ${currentTier?.level ?? 15})`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="px-3 py-1.5 rounded-full inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:bg-brand-tint transition-colors shrink-0 cursor-pointer"
        >
          <span>{expanded ? "Thu gọn" : "Xem mốc"}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              expanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {expanded && (
        <ol className="relative space-y-3 border-l border-theme ml-2.5 pl-5 pt-1">
          {titleProgression.map((tier) => (
            <li key={tier.level} className="relative flex items-center justify-between gap-2">
              <span
                className={`absolute -left-[27px] w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                  tier.isCurrent
                    ? "bg-brand border-brand text-[var(--color-primary-contrast)]"
                    : tier.unlocked
                    ? "bg-emerald-accent border-emerald-accent text-[var(--color-primary-contrast)]"
                    : "bg-canvas border-theme-strong"
                }`}
              >
                {tier.unlocked && <Check className="w-2 h-2 stroke-[3]" aria-hidden="true" />}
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
                <p className="text-xs text-muted-theme tabular-nums">
                  {tier.xpRequired.toLocaleString()} XP
                </p>
              </div>

              {tier.isCurrent ? (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-brand-tint text-brand-text shrink-0">
                  Hiện tại
                </span>
              ) : tier.unlocked ? (
                <span className="text-xs font-medium text-emerald-text shrink-0">
                  Đã mở
                </span>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
