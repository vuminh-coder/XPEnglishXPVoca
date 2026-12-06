"use client";

import React from "react";
import { Gift, Check } from "lucide-react";
import { PlanKey, PlanConfig } from "../../types";
import { PLANS } from "../../constants";

export interface CheckoutOrderSummaryProps {
  selectedKey: PlanKey;
  onSelectPlan: (key: PlanKey) => void;
  plan: PlanConfig;
}

const PLAN_TAB_LABELS: Record<PlanKey, string> = {
  yearly: "Gói 1 năm",
  monthly: "Gói 1 tháng",
  lifetime: "Gói trọn đời",
};

export function CheckoutOrderSummary({
  selectedKey,
  onSelectPlan,
  plan,
}: CheckoutOrderSummaryProps) {
  return (
    <div className="space-y-4">
      {/* Compact segmented cycle switcher without inner shadow */}
      <div
        role="tablist"
        aria-label="Chọn chu kỳ gói thanh toán"
        className="p-1 rounded-xl bg-canvas-subtle flex items-center gap-1"
      >
        {(Object.keys(PLANS) as PlanKey[]).map((k) => {
          const isSelected = selectedKey === k;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectPlan(k)}
              className={`flex-1 min-h-[36px] py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                isSelected
                  ? "bg-surface text-brand-text shadow-2xs"
                  : "text-sub hover:text-main"
              }`}
            >
              {PLAN_TAB_LABELS[k]}
            </button>
          );
        })}
      </div>

      {/* Flat editorial order summary card (no nested bordered boxes) */}
      <div className="p-5 sm:p-6 rounded-2xl bg-surface border border-theme space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-theme pb-3.5">
          <div className="min-w-0 flex-1 space-y-0.5">
            <h2 className="text-base font-bold text-main font-display break-words">
              {plan.name}
            </h2>
            <p className="text-xs text-sub">
              {plan.billingDuration || plan.durationLabel}
            </p>
          </div>
          {plan.badge && (
            <span className="text-xs font-semibold text-brand-text shrink-0">
              {plan.badge}
            </span>
          )}
        </div>

        {/* Price breakdown */}
        <div className="space-y-2 text-xs">
          {plan.originalPriceFormatted && (
            <div className="flex justify-between text-muted-theme">
              <span>Giá gốc niêm yết</span>
              <span className="line-through tabular-nums">{plan.originalPriceFormatted}</span>
            </div>
          )}
          {plan.savingsFormatted && (
            <div className="flex justify-between text-emerald-text font-medium">
              <span>Ưu đãi áp dụng</span>
              <span className="tabular-nums">- {plan.savingsFormatted}</span>
            </div>
          )}
          <div className="pt-1 flex flex-wrap justify-between items-baseline gap-2">
            <div>
              <div className="text-sm font-semibold text-main">Tổng thanh toán</div>
              <div className="text-xs text-sub mt-0.5">{plan.dailyCostNote}</div>
            </div>
            <span className="text-2xl sm:text-3xl font-bold text-main font-display tabular-nums tracking-tight">
              {plan.totalPriceFormatted}
            </span>
          </div>
        </div>

        {/* Hairline-separated gifts (replaces nested amber card) */}
        <div className="pt-3.5 border-t border-theme space-y-2">
          <div className="text-xs font-semibold text-main flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-amber-text shrink-0" aria-hidden="true" />
            <span>Quà tặng đính kèm</span>
          </div>
          <ul className="space-y-1.5 text-xs text-sub">
            {plan.gifts.map((g, idx) => {
              const GiftIcon = g.icon;
              return (
                <li key={idx} className="flex items-center gap-2">
                  <GiftIcon
                    className="w-3.5 h-3.5 text-amber-text shrink-0"
                    aria-hidden="true"
                  />
                  <span>{g.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Highlights */}
        <div className="pt-3.5 border-t border-theme space-y-2">
          <div className="text-xs font-semibold text-main">Quyền lợi khi kích hoạt</div>
          <ul className="space-y-1.5 text-xs text-sub">
            {plan.keyHighlights.slice(0, 4).map((f, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check
                  className="w-3.5 h-3.5 text-emerald-text mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="leading-snug">{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
