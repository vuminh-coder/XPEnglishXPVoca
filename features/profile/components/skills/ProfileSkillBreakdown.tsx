"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Headphones, MessageSquare, Mic, PenTool } from "lucide-react";
import type { SkillMinutes } from "../../types";

interface ProfileSkillBreakdownProps {
  skillMinutes: SkillMinutes;
  totalFromSkills: number;
}

const SKILL_ROWS: Array<{
  key: keyof SkillMinutes;
  label: string;
  href: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "vocab", label: "Từ vựng SRS", href: "/vocabulary", Icon: BookOpen },
  { key: "dictation", label: "Nghe chép Dictation", href: "/study/listening-speaking?mode=dictation", Icon: Headphones },
  { key: "shadowing", label: "Nói đuổi Shadowing", href: "/study/listening-speaking?mode=shadowing", Icon: Mic },
  { key: "speaking", label: "Hội thoại AI Tutor", href: "/ai/conversation", Icon: MessageSquare },
  { key: "writing", label: "Ngữ pháp & Viết", href: "/study/grammar", Icon: PenTool },
];

export function ProfileSkillBreakdown({
  skillMinutes,
  totalFromSkills,
}: ProfileSkillBreakdownProps) {
  return (
    <section aria-label="Phân bổ thời gian kỹ năng" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-main">
            Phân bổ kỹ năng
          </h2>
          {totalFromSkills > 0 && (
            <span className="text-xs font-medium text-sub tabular-nums">
              · {totalFromSkills.toLocaleString()} phút
            </span>
          )}
        </div>

        <Link
          href="/analytics"
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline"
        >
          Xem thống kê
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {totalFromSkills === 0 ? (
        <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-sub">
            Bạn chưa có phút luyện tập nào được đồng bộ gần đây.
          </p>
          <Link
            href="/vocabulary"
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-text hover:underline shrink-0"
          >
            Bắt đầu học ngay
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-[var(--xp-border)]">
          {SKILL_ROWS.map(({ key, label, href, Icon }) => {
            const mins = skillMinutes[key] || 0;
            const pct = totalFromSkills > 0 ? Math.round((mins / totalFromSkills) * 100) : 0;

            return (
              <div
                key={key}
                className="py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4"
              >
                <div className="flex items-center justify-between sm:w-52 shrink-0 gap-2 min-w-0">
                  <Link
                    href={href}
                    className="inline-flex items-center gap-2.5 min-w-0 text-sm font-medium text-main hover:text-brand-text transition-colors"
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        mins > 0 ? "text-brand-text" : "text-muted-theme"
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </Link>

                  <span className="sm:hidden text-xs font-semibold text-sub tabular-nums shrink-0">
                    {mins}p ({pct}%)
                  </span>
                </div>

                <div className="w-full flex-none sm:w-auto sm:flex-1 h-2 rounded-full bg-canvas-subtle overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand transition-[width] duration-300"
                    style={{ width: `${mins > 0 ? Math.max(4, pct) : 0}%` }}
                  />
                </div>

                <div className="hidden sm:block w-24 shrink-0 text-right tabular-nums">
                  <span className="text-sm font-semibold text-main">{mins}p</span>
                  <span className="text-xs text-sub ml-1.5">({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
