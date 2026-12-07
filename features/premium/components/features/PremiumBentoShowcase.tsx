"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Award, CalendarPlus, Check, Crown, Flame, ShieldCheck } from "lucide-react";
import { FREE_VS_PRO_COMPARISON, PLANS, PAYMENTS_CLOSED_BUTTON_CLASS, PAYMENTS_CLOSED_CTA_LABEL } from "../../constants";
import { PaymentsClosedNotice } from "../PaymentsClosedNotice";
import { PlanKey } from "../../types";

export interface PremiumBentoShowcaseProps {
  selectedPlanKey?: PlanKey;
  onSelectPlansTab?: () => void;
  paymentsEnabled?: boolean;
}

const VERIFIED_PERKS = [
  {
    Icon: Flame,
    iconClass: "bg-brand-tint text-brand-text",
    title: "Nhân đôi X2 XP hoạt động học tập",
    desc: "Tự động áp dụng hệ số 2X cho điểm XP nhận từ hoạt động học tập và bài kiểm tra đầu vào.",
    stat: "Khác với 1X miễn phí",
    statClass: "text-brand-text",
  },
  {
    Icon: ShieldCheck,
    iconClass: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    title: "Tặng sẵn Khiên bảo vệ chuỗi Streak",
    desc: "Cộng thêm Khiên ngay khi kích hoạt gói để hệ thống tự giữ chuỗi nếu bạn nghỉ một ngày.",
    stat: "+1 hoặc +3 Khiên",
    statClass: "text-emerald-600 dark:text-emerald-400",
  },
  {
    Icon: Award,
    iconClass: "bg-amber-500/12 text-amber-600 dark:bg-amber-500/18 dark:text-amber-400",
    title: "Trang bị Cú Vàng và Huy hiệu PRO",
    desc: "Tặng Mũ Cử Nhân Cú Vàng cho gói 15 tháng và Trọn đời, kèm huy hiệu PRO trên Hồ sơ.",
    stat: "0 Vàng khi kích hoạt",
    statClass: "text-amber-600 dark:text-amber-400",
  },
  {
    Icon: CalendarPlus,
    iconClass: "bg-purple-500/12 text-purple-600 dark:bg-purple-500/18 dark:text-purple-400",
    title: "Cộng dồn thời hạn khi gia hạn",
    desc: "Mua thêm khi gói cũ vẫn còn hạn sẽ cộng nối tiếp từ mốc hết hạn hiện tại.",
    stat: "Không mất ngày dư",
    statClass: "text-purple-600 dark:text-purple-400",
  },
];

/**
 * Tab 2 ("So sánh & Đặc quyền"): chỉ liệt kê đúng quyền lợi Premium-only có thật trong mã nguồn.
 */
export function PremiumBentoShowcase({
  selectedPlanKey = "yearly",
  onSelectPlansTab,
  paymentsEnabled = false,
}: PremiumBentoShowcaseProps) {
  const activePlan = PLANS[selectedPlanKey] || PLANS.yearly;

  return (
    <div className="space-y-7">
      <section
        aria-label="So sánh quyền lợi Miễn phí và Premium"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] items-start"
      >
        {/* Left (7/12): Free vs Premium Comparison Table */}
        <div className="lg:col-span-7 lg:pr-8 space-y-3 min-w-0">
          <div>
            <h2 className="text-base font-bold text-main font-display">
              So sánh tài khoản Miễn phí và XP Pro
            </h2>
            <p className="text-xs text-sub font-medium mt-0.5">
              Các tính năng học tập cơ bản đều mở miễn phí; bảng dưới liệt kê khác biệt thực tế của gói hội viên
            </p>
          </div>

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
                    Quyền lợi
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
                    <td className="py-3 px-3 text-sub font-medium align-top">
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

        {/* Right (5/12): 4 Verified Entitlement Pillars */}
        <div className="lg:col-span-5 lg:pl-8 space-y-3">
          <div>
            <h2 className="text-base font-bold text-main font-display">
              4 Quyền lợi thực tế khi nâng cấp
            </h2>
            <p className="text-xs text-sub font-medium mt-0.5">
              Các đặc quyền chỉ có khi tài khoản đang kích hoạt gói hội viên
            </p>
          </div>

          <ul className="divide-y divide-[var(--xp-border)] border-y border-theme">
            {VERIFIED_PERKS.map(({ Icon, iconClass, title, desc, stat, statClass }) => (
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

      {/* Bottom Selected Plan Action Bar */}
      <div className="pt-4 border-t border-theme flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-sub font-medium">
          Đang chọn{" "}
          <strong className="text-main font-bold">{activePlan.name}</strong>{" "}
          <span className="text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
            ({activePlan.totalPriceFormatted})
          </span>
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
          {paymentsEnabled ? (
            <Link
              href={`/premium/checkout?plan=${selectedPlanKey}`}
              className="h-9 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Kích hoạt ngay</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.4]" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              aria-describedby="premium-bento-payments-closed-notice"
              className={`h-9 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${PAYMENTS_CLOSED_BUTTON_CLASS}`}
            >
              <span>{PAYMENTS_CLOSED_CTA_LABEL}</span>
            </button>
          )}
        </div>
      </div>
      {!paymentsEnabled && (
        <PaymentsClosedNotice id="premium-bento-payments-closed-notice" />
      )}
    </div>
  );
}
