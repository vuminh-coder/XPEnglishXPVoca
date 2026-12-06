"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Check, ChevronDown } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import {
  PLANS,
  PREMIUM_COMPARISON_ROWS,
  PREMIUM_PRIMARY_PLANS,
  PREMIUM_REAL_BENEFITS,
} from "../../constants";
import { PlanKey } from "../../types";

export interface PremiumPlanDeckProps {
  selectedPlanKey: "monthly" | "yearly";
  onSelectPlan: (key: "monthly" | "yearly") => void;
  invalidPlanNotice?: string | null;
  showComparison: boolean;
  onToggleComparison: () => void;
}

export function PremiumPlanDeck({
  selectedPlanKey,
  onSelectPlan,
  invalidPlanNotice = null,
  showComparison,
  onToggleComparison,
}: PremiumPlanDeckProps) {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const radioRefs = useRef<Partial<Record<"monthly" | "yearly", HTMLButtonElement | null>>>({});

  const handleRadioKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      e.key !== "ArrowLeft" &&
      e.key !== "ArrowRight" &&
      e.key !== "ArrowUp" &&
      e.key !== "ArrowDown"
    ) {
      return;
    }
    e.preventDefault();
    const nextKey = selectedPlanKey === "monthly" ? "yearly" : "monthly";
    onSelectPlan(nextKey);
    radioRefs.current[nextKey]?.focus();
  };

  const selectedLabel =
    selectedPlanKey === "yearly" ? "Thanh toán gói 1 năm" : "Thanh toán gói 1 tháng";

  return (
    <section aria-label="Chọn gói Premium" className="space-y-6">
      {invalidPlanNotice && (
        <div
          role="status"
          className="rounded-xl border border-amber-accent/40 bg-amber-tint/55 px-4 py-2.5 flex items-center gap-2.5 text-sm text-amber-text"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Không tìm thấy gói được yêu cầu. Đã chọn Gói 1 năm.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* 2-plan radiogroup selector (monthly / yearly) */}
          <div
            role="radiogroup"
            aria-label="Chọn gói Premium"
            onKeyDown={handleRadioKeyDown}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4"
          >
            {PREMIUM_PRIMARY_PLANS.map((rawKey) => {
              const planKey = rawKey as "monthly" | "yearly";
              const plan = PLANS[planKey as PlanKey];
              const isSelected = selectedPlanKey === planKey;
              const isYearly = planKey === "yearly";

              return (
                <button
                  key={planKey}
                  ref={(el) => {
                    radioRefs.current[planKey] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => onSelectPlan(planKey)}
                  className={`w-full min-h-[44px] text-left rounded-xl border p-4 sm:p-5 transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                    isSelected
                      ? "border-brand bg-brand-tint/40 ring-1 ring-brand"
                      : "border-theme bg-surface hover:bg-canvas-subtle"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold text-main">{plan.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      {isYearly && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border border-brand/35 text-brand-text bg-brand-tint/60">
                          Đề xuất
                        </span>
                      )}
                      <span
                        aria-hidden="true"
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          isSelected
                            ? "border-brand bg-brand text-white"
                            : "border-theme-strong bg-transparent"
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-baseline gap-0.5">
                    <span className="text-2xl sm:text-3xl font-bold tracking-tight text-main tabular-nums">
                      {plan.pricePerMonthFormatted}
                    </span>
                    <span className="text-sm text-sub">/tháng</span>
                  </div>

                  <p className="mt-1.5 text-xs text-sub tabular-nums">
                    {isYearly
                      ? `${plan.totalPriceFormatted}, 15 tháng`
                      : "30 ngày"}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Single primary CTA + subtle lifetime route */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={() => router.push(`/premium/checkout?plan=${selectedPlanKey}`)}
              className="w-full sm:w-auto min-h-[48px] px-6 text-sm font-semibold"
            >
              {selectedLabel}
            </Button>

            <Link
              href="/premium/checkout?plan=lifetime"
              className="inline-flex items-center justify-center sm:justify-start min-h-[36px] px-2 text-sm font-medium text-brand-text hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-md"
            >
              Gói trọn đời
            </Link>
          </div>
        </div>

        {/* Concise 4-item uniform benefit list */}
        <ul
          aria-label="Quyền lợi Premium"
          className="lg:col-span-5 lg:border-l lg:border-theme lg:pl-8 border-t lg:border-t-0 border-theme pt-4 lg:pt-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-3"
        >
          {PREMIUM_REAL_BENEFITS.map((benefit) => (
            <li key={benefit} className="flex items-center gap-2.5 text-sm text-main">
              <Check className="w-4 h-4 text-emerald-text shrink-0" aria-hidden="true" />
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Collapsible comparison table */}
      <div className="border-t border-theme pt-4">
        <button
          type="button"
          onClick={onToggleComparison}
          aria-expanded={showComparison}
          aria-controls="premium-comparison-panel"
          className="w-full min-h-[40px] flex items-center justify-between gap-2 text-left text-sm font-semibold text-main hover:text-brand-text transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg py-1"
        >
          <span>So sánh gói</span>
          <ChevronDown
            className={`w-4 h-4 text-sub shrink-0 transition-transform motion-reduce:transition-none ${
              showComparison ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {showComparison && (
            <motion.div
              id="premium-comparison-panel"
              initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.16, ease: [0.2, 0, 0, 1] }
              }
              className="overflow-hidden"
            >
              <table className="w-full text-left border-collapse text-sm mt-3">
                <caption className="sr-only">
                  So sánh gói miễn phí và gói Premium
                </caption>
                <thead>
                  <tr className="border-b border-theme text-xs font-semibold text-sub">
                    <th scope="col" className="py-2 pr-3 font-semibold">
                      Quyền lợi
                    </th>
                    <th scope="col" className="py-2 px-2 font-semibold">
                      Miễn phí
                    </th>
                    <th scope="col" className="py-2 pl-2 font-semibold text-brand-text">
                      Premium
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--xp-border)]">
                  {PREMIUM_COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <th scope="row" className="py-2.5 pr-3 font-medium text-main align-top">
                        {row.feature}
                      </th>
                      <td className="py-2.5 px-2 text-sub align-top">
                        {row.freeValue}
                      </td>
                      <td className="py-2.5 pl-2 font-medium text-main align-top">
                        {row.proValue}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
