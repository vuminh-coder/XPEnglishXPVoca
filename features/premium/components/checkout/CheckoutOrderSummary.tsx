"use client";

import React from "react";
import { Gift, Check, ShieldCheck } from "lucide-react";
import { PlanKey, PlanConfig } from "../../types";
import { PLANS } from "../../constants";

export interface CheckoutOrderSummaryProps {
  selectedKey: PlanKey;
  onSelectPlan: (key: PlanKey) => void;
  plan: PlanConfig;
}

export function CheckoutOrderSummary({
  selectedKey,
  onSelectPlan,
  plan,
}: CheckoutOrderSummaryProps) {
  return (
    <div className="space-y-4">
      {/* Plan Switcher Pills (rounded-full) */}
      <div className="p-1 rounded-full bg-canvas-subtle border border-theme flex items-center gap-1 shadow-inner">
        {(Object.keys(PLANS) as PlanKey[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => onSelectPlan(k)}
            className={`flex-1 py-1.5 px-3 rounded-full text-xs font-bold transition-all cursor-pointer truncate ${
              selectedKey === k
                ? "bg-brand text-white shadow-2xs"
                : "text-sub hover:text-main"
            }`}
          >
            {k === "yearly" ? "Gói 1 Năm" : k === "monthly" ? "Gói 1 Tháng" : "Trọn Đời"}
          </button>
        ))}
      </div>

      {/* Order Details Card */}
      <div className="p-4 sm:p-6 rounded-2xl bg-surface border border-theme shadow-2xs space-y-4">
        <div className="flex flex-wrap items-start sm:items-center justify-between gap-2 border-b border-theme pb-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-sm sm:text-base font-bold text-main font-display break-words">
              {plan.name}
            </h2>
            <p className="text-xs text-sub font-medium">
              {plan.billingDuration || plan.durationLabel}
            </p>
          </div>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs sm:text-[0.625rem] font-bold tracking-wider max-w-full sm:shrink-0 text-center leading-snug ${
              plan.badgeType === "hot"
                ? "bg-amber-500 text-white shadow-2xs"
                : plan.badgeType === "vip"
                ? "bg-brand text-white shadow-2xs"
                : "bg-canvas-subtle text-sub border border-theme"
            }`}
          >
            {plan.badge}
          </span>
        </div>

        {/* Price Breakdown */}
        <div className="space-y-2 text-xs font-medium">
          {plan.originalPriceFormatted && (
            <div className="flex justify-between text-muted-theme">
              <span>Giá gốc niêm yết:</span>
              <span className="line-through">{plan.originalPriceFormatted}</span>
            </div>
          )}
          {plan.savingsFormatted && (
            <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
              <span>Ưu đãi áp dụng:</span>
              <span>- {plan.savingsFormatted}</span>
            </div>
          )}
          <div className="pt-2.5 border-t border-theme flex flex-wrap justify-between items-baseline gap-2">
            <div>
              <span className="text-xs sm:text-sm font-bold text-main">
                Tổng thanh toán:
              </span>
              <div className="text-xs sm:text-[0.6875rem] font-semibold text-emerald-600 dark:text-emerald-400">
                {plan.dailyCostNote}
              </div>
            </div>
            <span className="text-xl sm:text-3xl font-black text-brand-text font-display">
              {plan.totalPriceFormatted}
            </span>
          </div>
        </div>

        {/* Bundled Gifts Box */}
        <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/40 space-y-1.5 shadow-2xs">
          <div className="text-[0.65625rem] font-black text-amber-700 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>Quà tặng đính kèm đơn hàng:</span>
          </div>
          <div className="space-y-1 text-xs font-semibold text-sub">
            {plan.gifts.map((g, idx) => {
              const GiftIcon = g.icon;
              return (
                <div key={idx} className="flex items-center gap-2">
                  <GiftIcon
                    className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 stroke-[2.2]"
                  />
                  <span>{g.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Highlights */}
        <div className="space-y-1.5 pt-1">
          <div className="text-[0.65625rem] font-bold text-muted-theme uppercase tracking-wider">
            Quyền lợi mở khóa tức thì:
          </div>
          <div className="space-y-1.5 text-xs font-medium text-sub">
            {plan.keyHighlights.slice(0, 4).map((f, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0 stroke-[2.8]" />
                <span className="leading-snug">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 100% 7-Day Money Back Guarantee Card */}
      <div className="p-4 rounded-2xl bg-surface border border-theme shadow-2xs flex items-center gap-3 text-xs">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-2xs border border-emerald-200/60 dark:border-emerald-800/40 shrink-0">
          <ShieldCheck className="w-4.5 h-4.5 stroke-[2.2]" />
        </div>
        <div>
          <div className="font-bold text-main">
            Cam kết hoàn tiền 100% trong 7 ngày
          </div>
          <div className="text-[0.6875rem] text-sub font-medium">
            Bảo hiểm an tâm học tập tuyệt đối, không điều kiện rườm rà.
          </div>
        </div>
      </div>
    </div>
  );
}
