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
  { key: "dictation", label: "Nghe chép Dictation", href: "/study/dictation", Icon: Headphones },
  { key: "shadowing", label: "Nói đuổi Shadowing", href: "/study/shadowing", Icon: Mic },
  { key: "speaking", label: "Hội thoại AI Tutor", href: "/ai/conversation", Icon: MessageSquare },
  { key: "writing", label: "Ngữ pháp & Viết", href: "/study/grammar", Icon: PenTool },
];

export function ProfileSkillBreakdown({
  skillMinutes,
  totalFromSkills,
}: ProfileSkillBreakdownProps) {
  return (
    <section aria-label="Phân bổ thời gian kỹ năng" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            Phân bổ kỹ năng thực tế
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {totalFromSkills > 0 ? (
              <>
                Tổng thời lượng ghi nhận:{" "}
                <strong className="text-slate-700 dark:text-slate-200 tabular-nums">
                  {totalFromSkills} phút
                </strong>
              </>
            ) : (
              <>
                Bạn chưa có phút luyện tập nào được đồng bộ gần đây.{" "}
                <Link
                  href="/vocabulary"
                  className="font-semibold text-[#0059bb] dark:text-sky-400 hover:underline"
                >
                  Học ngay →
                </Link>
              </>
            )}
          </p>
        </div>

        <Link
          href="/analytics"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0059bb] dark:text-sky-400 hover:underline"
        >
          Xem biểu đồ chi tiết
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="divide-y divide-slate-200/70 dark:divide-slate-800 border-y border-slate-200/80 dark:border-slate-800">
        {SKILL_ROWS.map(({ key, label, href, Icon }) => {
          const mins = skillMinutes[key] || 0;
          const pct = totalFromSkills > 0 ? Math.round((mins / totalFromSkills) * 100) : 0;

          return (
            <div
              key={key}
              className="py-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4"
            >
              <div className="flex items-center justify-between sm:w-52 shrink-0 gap-2 min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      mins > 0
                        ? "text-[#0059bb] dark:text-sky-400"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  />
                  <Link
                    href={href}
                    className="text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-[#0059bb] dark:hover:text-sky-400 truncate transition-colors"
                  >
                    {label}
                  </Link>
                </div>

                {/* Mobile duration badge inline on row 1 */}
                <span className="sm:hidden text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
                  {mins}p ({pct}%)
                </span>
              </div>

              <div className="w-full flex-none sm:w-auto sm:flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0059bb] dark:bg-sky-500 transition-[width] duration-300"
                  style={{ width: `${mins > 0 ? Math.max(4, pct) : 0}%` }}
                />
              </div>

              <div className="hidden sm:block w-24 shrink-0 text-right tabular-nums">
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {mins}p
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 ml-1.5">
                  ({pct}%)
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
