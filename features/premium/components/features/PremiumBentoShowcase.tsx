"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Bot, Check, Crown, FileText, Flame, Sparkles } from "lucide-react";
import { FREE_VS_PRO_COMPARISON, PLANS } from "../../constants";
import { PlanKey } from "../../types";
import { PremiumSuccessStories } from "../testimonials/PremiumSuccessStories";

export interface PremiumBentoShowcaseProps {
  selectedPlanKey?: PlanKey;
  onSelectPlansTab?: () => void;
}

const PERKS = [
  {
    Icon: Bot,
    iconClass: "bg-brand-tint text-brand-text",
    title: "Gia sư AI chuẩn IPA",
    desc: "Chấm phát âm từng âm tiết, phát hiện âm nuốt và gợi ý ngữ điệu tự nhiên theo ngữ cảnh.",
    stat: "Độ chính xác ngữ âm 98.4%",
    statClass: "text-brand-text",
  },
  {
    Icon: FileText,
    iconClass: "bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
    title: "Lộ trình luyện đề chuyên sâu",
    desc: "Bộ đếm thời gian thật, chấm điểm tức thì và phân tích chi tiết giúp tối ưu chiến lược làm bài.",
    stat: "Theo dõi tiến độ chi tiết",
    statClass: "text-rose-600 dark:text-rose-400",
  },
  {
    Icon: Sparkles,
    iconClass: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    title: "Ghi nhớ ngắt quãng SM-2",
    desc: "Tính toán lịch ôn vàng theo từng từ bạn hay quên, đưa 215 chủ đề từ vào trí nhớ dài hạn.",
    stat: "Lưu giữ 95% sau 6 tháng",
    statClass: "text-emerald-600 dark:text-emerald-400",
  },
  {
    Icon: Flame,
    iconClass: "bg-amber-500/12 text-amber-600 dark:bg-amber-500/18 dark:text-amber-400",
    title: "Khiên Streak & Nhân đôi X2 XP",
    desc: "Bảo vệ ngọn lửa học tập tự động khi bận rộn và tăng tốc gấp đôi điểm xếp hạng mùa giải.",
    stat: "Bảo hộ 24/7 + X2 mọi bài học",
    statClass: "text-amber-600 dark:text-amber-400",
  },
];

/**
 * Tab 2 ("So sánh & Đặc quyền"):
 * - Phía trên: Bảng so sánh Miễn phí vs XP Pro (7/12) + 4 Trụ cột công nghệ (5/12).
 * - Phía dưới: Câu chuyện bứt phá của học viên (3 cột) + Thanh hành động chọn gói.
 * Phủ kín tự nhiên, không đóng khung lồng nhau và không để khoảng trống trắng bên dưới.
 */
export function PremiumBentoShowcase({
  selectedPlanKey = "yearly",
  onSelectPlansTab,
}: PremiumBentoShowcaseProps) {
  const activePlan = PLANS[selectedPlanKey] || PLANS.yearly;

  return (
    <div className="space-y-7">
      {/* 1. Upper 12-Col Editorial Split: Free vs Pro Table (7/12) + 4 Pillars List (5/12) */}
      <section
        aria-label="So sánh quyền lợi và đặc quyền công nghệ"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] items-start"
      >
        {/* Left (7/12): Free vs XP Pro Comparison Table */}
        <div className="lg:col-span-7 lg:pr-8 space-y-3 min-w-0">
          <div>
            <h2 className="text-base font-bold text-main font-display">
              So sánh tài khoản Miễn phí và XP Pro
            </h2>
            <p className="text-xs text-sub font-medium mt-0.5">
              Toàn bộ khác biệt khi kích hoạt gói hội viên trên hệ thống XP English
            </p>
          </div>

          {/* Mobile (< sm) Stacked Comparison Cards */}
          <div className="sm:hidden divide-y divide-[var(--xp-border)] border-y border-theme">
            {FREE_VS_PRO_COMPARISON.map((row) => (
              <div key={row.feature} className="py-3 space-y-2">
                <div>
                  <div className="text-xs font-bold text-main">{row.feature}</div>
                  <div className="text-xs font-medium text-sub mt-0.5">{row.detail}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs pt-0.5">
                  <div className="p-2 rounded-lg bg-canvas-subtle border border-theme">
                    <div className="text-[0.6875rem] font-bold uppercase tracking-wider text-sub">
                      Miễn phí
                    </div>
                    <div className="font-semibold text-sub mt-0.5">{row.freeValue}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/40">
                    <div className="text-[0.6875rem] font-bold uppercase tracking-wider text-brand-text inline-flex items-center gap-1">
                      <Crown className="w-3 h-3 text-amber-500" />
                      <span>XP Pro VIP</span>
                    </div>
                    <div className="font-bold text-emerald-700 dark:text-emerald-300 mt-0.5 flex items-start gap-1">
                      <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 stroke-[2.6]" />
                      <span>{row.proValue}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden sm:block overflow-x-auto border-y border-theme">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-theme text-[0.6875rem] uppercase tracking-wider text-sub">
                  <th scope="col" className="py-2.5 pr-4 font-bold">
                    Tính năng
                  </th>
                  <th scope="col" className="py-2.5 px-3 font-bold whitespace-nowrap">
                    Miễn phí
                  </th>
                  <th
                    scope="col"
                    className="py-2.5 pl-3 font-extrabold text-brand-text whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-1">
                      <Crown className="w-3.5 h-3.5 text-amber-500" />
                      <span>XP Pro VIP</span>
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--xp-border)]">
                {FREE_VS_PRO_COMPARISON.map((row) => (
                  <tr
                    key={row.feature}
                    className="hover:bg-surface-hover transition-colors"
                  >
                    <th scope="row" className="py-3 pr-4 font-semibold text-main align-top">
                      <div>{row.feature}</div>
                      <div className="text-[0.6875rem] font-medium text-sub mt-0.5">
                        {row.detail}
                      </div>
                    </th>
                    <td className="py-3 px-3 text-sub font-medium align-top whitespace-nowrap">
                      {row.freeValue}
                    </td>
                    <td className="py-3 pl-3 font-bold text-emerald-700 dark:text-emerald-300 align-top">
                      <span className="inline-flex items-start gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 stroke-[2.8]" />
                        <span>{row.proValue}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right (5/12): 4 Core Technology Pillars */}
        <div className="lg:col-span-5 lg:pl-8 space-y-3">
          <div>
            <h2 className="text-base font-bold text-main font-display">
              4 Trụ cột công nghệ XP Pro
            </h2>
            <p className="text-xs text-sub font-medium mt-0.5">
              Tối ưu tốc độ nhớ từ và độ chuẩn phát âm hàng ngày
            </p>
          </div>

          <ul className="divide-y divide-[var(--xp-border)] border-y border-theme">
            {PERKS.map(({ Icon, iconClass, title, desc, stat, statClass }) => (
              <li key={title} className="py-3.5 flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={`w-8.5 h-8.5 rounded-xl shrink-0 flex items-center justify-center mt-0.5 ${iconClass}`}
                >
                  <Icon className="w-4 h-4 stroke-[2.2]" />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <h3 className="text-xs sm:text-sm font-bold text-main">
                      {title}
                    </h3>
                    <span className={`text-[0.6875rem] font-bold ${statClass}`}>{stat}</span>
                  </div>
                  <p className="text-xs text-sub leading-relaxed font-medium">
                    {desc}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 2. Verified Student Testimonials + Single Primary Action Bar */}
      <PremiumSuccessStories
        footerSlot={
          <div className="pt-4 border-t border-theme flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-sub font-medium">
              Đang chọn:{" "}
              <strong className="text-main font-bold">{activePlan.name}</strong>{" "}
              <span className="text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
                ({activePlan.totalPriceFormatted})
              </span>
              {", hỗ trợ hoàn tiền thủ công khi phát sinh lỗi hệ thống."}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onSelectPlansTab && (
                <button
                  type="button"
                  onClick={onSelectPlansTab}
                  className="h-9 px-3.5 rounded-xl bg-canvas-subtle hover:bg-surface-hover border border-theme text-sub text-xs font-bold transition-colors cursor-pointer"
                >
                  Xem bảng giá 3 gói
                </button>
              )}
              <Link
                href={`/premium/checkout?plan=${selectedPlanKey}`}
                className="h-9 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Kích hoạt ngay</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.4]" />
              </Link>
            </div>
          </div>
        }
      />
    </div>
  );
}
