"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Crown, Gift } from "lucide-react";
import { PlanKey } from "../../types";
import {
  PLANS,
  PAYMENTS_CLOSED_BUTTON_CLASS,
  PAYMENTS_CLOSED_CTA_LABEL,
  computePlanPricingMetrics,
  formatVndAmount,
} from "../../constants";
import { PaymentsClosedNotice } from "../PaymentsClosedNotice";
import { useUserStore } from "@/stores/userStore";

export interface PremiumPlanDeckProps {
  selectedPlanKey: PlanKey;
  onSelectPlan: (key: PlanKey) => void;
  paymentsEnabled?: boolean;
}

const PLAN_ORDER: PlanKey[] = ["monthly", "yearly", "lifetime"];

/**
 * Tab 1 ("Gói & Bảng giá"): Bảng giá 3 cột căn đều, mọi mức giá và tỷ lệ tiết kiệm
 * được tính trực tiếp từ `computePlanPricingMetrics` đọc `PLANS`.
 */
export function PremiumPlanDeck({
  selectedPlanKey,
  onSelectPlan,
  paymentsEnabled = false,
}: PremiumPlanDeckProps) {
  const user = useUserStore((s) => s.user);
  const monthlyListPrice = formatVndAmount(PLANS.monthly.totalPriceNum);

  return (
    <div className="space-y-6">
      <section aria-label="Bảng giá gói Premium">
        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[var(--xp-border)] border-b border-theme">
          {PLAN_ORDER.map((key) => {
            const plan = PLANS[key];
            const metrics = computePlanPricingMetrics(key);
            const isYearly = key === "yearly";
            const isSelected = selectedPlanKey === key;
            const isCurrentActive = Boolean(user?.isPremium && user?.premiumTier === key);
            const shortName = plan.name.split("(")[0].trim();
            const mainGift = plan.gifts[0];
            const GiftIcon = key === "lifetime" ? Crown : Gift;

            return (
              <article
                key={key}
                onClick={() => onSelectPlan(key)}
                aria-current={isSelected ? "true" : undefined}
                className={`relative flex flex-col p-4 sm:p-5 transition-colors cursor-pointer ${
                  isYearly
                    ? "bg-brand-tint"
                    : isSelected
                    ? "bg-canvas-subtle"
                    : "hover:bg-surface-hover"
                }`}
              >
                {isYearly && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-0 right-0 h-[2.5px] bg-brand"
                  />
                )}

                {/* Eyebrow */}
                <div className="flex items-center justify-between gap-2 min-h-5">
                  <span
                    className={`text-xs font-bold uppercase tracking-wider ${
                      isCurrentActive
                        ? "text-emerald-600 dark:text-emerald-400"
                        : isYearly
                        ? "text-brand-text"
                        : key === "lifetime"
                        ? "text-amber-600 dark:text-amber-400"
                        : "text-sub"
                    }`}
                  >
                    {isCurrentActive
                      ? "Gói đang sử dụng"
                      : isYearly
                      ? `Phổ biến nhất, tiết kiệm ${metrics.savingsPercent}%`
                      : key === "lifetime"
                      ? "Thanh toán một lần"
                      : "Linh hoạt 30 ngày"}
                  </span>
                  {isCurrentActive && <Check className="w-4 h-4 text-emerald-500 stroke-[2.8]" />}
                </div>

                {/* Title & Computed Price */}
                <h2 className="mt-2 text-sm font-bold text-sub">{plan.name}</h2>
                <div className="mt-1.5 flex items-baseline gap-2 flex-wrap">
                  <span className="text-3xl font-black text-main font-display tabular-nums tracking-tight">
                    {key === "lifetime"
                      ? metrics.totalPriceFormatted
                      : metrics.pricePerMonthFormatted}
                  </span>
                  {key !== "lifetime" && (
                    <span className="text-xs font-semibold text-sub">/ tháng</span>
                  )}
                  {isYearly && (
                    <span className="text-xs font-medium text-muted-theme line-through tabular-nums">
                      {monthlyListPrice}
                    </span>
                  )}
                </div>

                <div className="mt-1.5 space-y-0.5 text-xs font-medium text-sub leading-relaxed">
                  {isYearly ? (
                    <>
                      <p className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {metrics.monthlyComparisonText}
                      </p>
                      <p className="tabular-nums">
                        Tổng {metrics.totalPriceFormatted} cho {metrics.durationMonths} tháng.{" "}
                        {metrics.savingsText}.
                      </p>
                      <p className="tabular-nums text-muted-theme">{metrics.dailyCostText}</p>
                    </>
                  ) : key === "lifetime" ? (
                    <p>{metrics.dailyCostText}</p>
                  ) : (
                    <>
                      <p>Tổng {metrics.totalPriceFormatted} cho {metrics.durationDays} ngày</p>
                      <p className="tabular-nums text-muted-theme">{metrics.dailyCostText}</p>
                    </>
                  )}
                </div>

                {/* Concise real highlights */}
                <ul className="mt-3.5 space-y-1.5 text-xs font-medium text-sub flex-1">
                  {mainGift && (
                    <li className="flex items-start gap-2 font-bold text-amber-700 dark:text-amber-300">
                      <GiftIcon className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
                      <span className="leading-snug">
                        {mainGift.text.replace(/\s*\(.*?\)\s*/g, " ").trim()}
                      </span>
                    </li>
                  )}
                  {plan.keyHighlights.slice(0, 4).map((hl) => (
                    <li key={hl} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400 stroke-[2.6]" />
                      <span className="leading-snug">{hl}</span>
                    </li>
                  ))}
                </ul>

                {/* Symmetric CTA (Rule 18: Single Primary Button on Yearly) */}
                <div className="mt-4">
                  {isCurrentActive && key === "lifetime" ? (
                    <Link
                      href="/profile"
                      className="w-full h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 transition-colors"
                    >
                      <Crown className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                      <span>Đang sở hữu trọn đời</span>
                    </Link>
                  ) : paymentsEnabled ? (
                    <Link
                      href={`/premium/checkout?plan=${key}`}
                      onClick={() => onSelectPlan(key)}
                      className={`w-full h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                        isYearly
                          ? "bg-brand hover:bg-brand-hover text-white"
                          : "bg-canvas-subtle hover:bg-surface-hover border border-theme text-main"
                      }`}
                    >
                      <span>
                        {isCurrentActive
                          ? `Gia hạn ${shortName}`
                          : user?.isPremium
                          ? `Nâng cấp ${shortName}`
                          : isYearly
                          ? `Kích hoạt gói ${metrics.durationMonths} tháng`
                          : `Chọn ${shortName}`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      aria-describedby="premium-plan-deck-closed-notice"
                      className={`w-full h-10 px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 ${PAYMENTS_CLOSED_BUTTON_CLASS}`}
                    >
                      <span>{PAYMENTS_CLOSED_CTA_LABEL}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {!paymentsEnabled && (
          <div className="mt-4">
            <PaymentsClosedNotice id="premium-plan-deck-closed-notice" />
          </div>
        )}
      </section>
    </div>
  );
}
