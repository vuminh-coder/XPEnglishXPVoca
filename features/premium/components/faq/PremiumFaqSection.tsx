"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ChevronDown,
  Clock,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import { formatVnd } from "@/shared/utils/formatCurrency";
import { formatDate } from "@/shared/utils/formatDate";
import { FAQS, PLANS } from "../../constants";
import { PlanKey, SubscriptionOrderSummary } from "../../types";

export interface PremiumOrdersPanelProps {
  showOrders: boolean;
  isAuthenticatedUser: boolean;
  orders: SubscriptionOrderSummary[];
  isLoadingOrders: boolean;
  ordersError: string | null;
  onRefreshOrders: () => void;
}

function safeFormatOrderDate(value?: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return formatDate(value);
}

function getOrderStatusConfig(status: string) {
  const normalized = status.trim().toUpperCase();
  switch (normalized) {
    case "PAID":
    case "COMPLETED":
      return {
        label: "Đã thanh toán",
        Icon: CheckCircle2,
        className: "bg-emerald-tint/60 text-emerald-text",
      };
    case "PENDING":
      return {
        label: "Đang chờ",
        Icon: Clock,
        className: "bg-amber-tint/60 text-amber-text",
      };
    case "CANCELLED":
      return {
        label: "Đã hủy",
        Icon: XCircle,
        className: "bg-crimson-tint/60 text-crimson-text",
      };
    case "EXPIRED":
      return {
        label: "Hết hạn",
        Icon: Ban,
        className: "bg-canvas-subtle text-sub",
      };
    case "REFUNDED":
      return {
        label: "Đã hoàn tiền",
        Icon: RotateCcw,
        className: "bg-crimson-tint/60 text-crimson-text",
      };
    case "NEEDS_REVIEW":
      return {
        label: "Đang đối soát",
        Icon: AlertCircle,
        className: "bg-amber-tint/60 text-amber-text",
      };
    case "FAILED":
      return {
        label: "Thất bại",
        Icon: XCircle,
        className: "bg-crimson-tint/60 text-crimson-text",
      };
    default:
      return {
        label: "Không xác định",
        Icon: AlertCircle,
        className: "bg-canvas-subtle text-sub",
      };
  }
}

export function PremiumOrdersPanel({
  showOrders,
  isAuthenticatedUser,
  orders,
  isLoadingOrders,
  ordersError,
  onRefreshOrders,
}: PremiumOrdersPanelProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {showOrders && (
        <motion.section
          id="premium-orders-panel"
          aria-label="Lịch sử giao dịch"
          aria-live="polite"
          initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.16, ease: [0.2, 0, 0, 1] }
          }
          className="overflow-hidden border-b border-theme pb-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-main">
              Lịch sử giao dịch
            </h2>
            {isAuthenticatedUser && (
              <button
                type="button"
                onClick={onRefreshOrders}
                disabled={isLoadingOrders}
                aria-label="Tải lại lịch sử giao dịch"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium text-sub hover:text-main hover:bg-canvas-subtle transition-colors motion-reduce:transition-none cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoadingOrders ? "animate-spin motion-reduce:animate-none" : ""}`}
                  aria-hidden="true"
                />
                <span>Làm mới</span>
              </button>
            )}
          </div>

          {!isAuthenticatedUser ? (
            <div className="flex flex-wrap items-center justify-between gap-3 py-2 text-sm text-sub">
              <span>Đăng nhập để xem lịch sử giao dịch của bạn.</span>
              <Link
                href="/login"
                className="inline-flex items-center min-h-[36px] px-3 py-1 rounded-lg border border-theme font-medium text-brand-text hover:bg-canvas-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                Đăng nhập
              </Link>
            </div>
          ) : isLoadingOrders ? (
            <div className="divide-y divide-[var(--xp-border)] border-t border-theme" aria-busy="true">
              {[0, 1].map((row) => (
                <div key={row} className="py-3 flex items-center justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <ShimmerBox className="h-4 w-36 rounded" />
                    <ShimmerBox className="h-3 w-24 rounded" />
                  </div>
                  <ShimmerBox className="h-6 w-20 rounded-full shrink-0" />
                </div>
              ))}
            </div>
          ) : ordersError ? (
            <div
              role="alert"
              className="rounded-lg border border-crimson-accent/35 bg-crimson-tint/55 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm text-crimson-text"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{ordersError}</span>
              </div>
              <button
                type="button"
                onClick={onRefreshOrders}
                className="min-h-[36px] px-1 text-xs font-semibold text-crimson-text underline underline-offset-4 hover:opacity-80 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-accent/40 rounded"
              >
                Thử lại
              </button>
            </div>
          ) : orders.length === 0 ? (
            <p className="text-sm text-sub py-1">Chưa có giao dịch nào.</p>
          ) : (
            <ul className="divide-y divide-[var(--xp-border)] border-t border-theme">
              {orders.map((ord) => {
                const statusInfo = getOrderStatusConfig(ord.status);
                const StatusIcon = statusInfo.Icon;
                const planName =
                  PLANS[ord.planKey as PlanKey]?.name || ord.planKey;
                const dateLabel =
                  safeFormatOrderDate(ord.refundedAt) ||
                  safeFormatOrderDate(ord.activatedAt) ||
                  safeFormatOrderDate(ord.createdAt);

                return (
                  <li
                    key={ord.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-medium text-main">{planName}</div>
                      <div className="text-xs text-sub tabular-nums">
                        <span>{ord.transferSyntax}</span>
                        {dateLabel && <span className="ml-2">{dateLabel}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-semibold text-main tabular-nums">
                        {formatVnd(ord.amount)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${statusInfo.className}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{statusInfo.label}</span>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </motion.section>
      )}
    </AnimatePresence>
  );
}

export interface PremiumFaqSectionProps {
  openFaqIdx: number | null;
  onToggleFaq: (idx: number) => void;
}

export function PremiumFaqSection({
  openFaqIdx,
  onToggleFaq,
}: PremiumFaqSectionProps) {
  const [showFaqList, setShowFaqList] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <section aria-label="Thông tin thêm" className="space-y-4">
      <div className="border-t border-theme pt-4">
        <button
          type="button"
          onClick={() => setShowFaqList((prev) => !prev)}
          aria-expanded={showFaqList}
          aria-controls="premium-faq-panel"
          className="w-full min-h-[40px] flex items-center justify-between gap-2 text-left text-sm font-semibold text-main hover:text-brand-text transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg py-1"
        >
          <span>Hỏi đáp</span>
          <ChevronDown
            className={`w-4 h-4 text-sub shrink-0 transition-transform motion-reduce:transition-none ${
              showFaqList ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>

        <AnimatePresence initial={false}>
          {showFaqList && (
            <motion.div
              id="premium-faq-panel"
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
              <div className="mt-2 divide-y divide-[var(--xp-border)] border-t border-theme">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  const answerId = `premium-faq-answer-${idx}`;

                  return (
                    <div key={item.q} className="py-1">
                      <button
                        type="button"
                        onClick={() => onToggleFaq(idx)}
                        aria-expanded={isOpen}
                        aria-controls={answerId}
                        className="w-full min-h-[44px] py-2 flex items-center justify-between gap-3 text-left text-sm font-medium text-main hover:text-brand-text transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-md"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-sub shrink-0 transition-transform motion-reduce:transition-none ${
                            isOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p id={answerId} className="pb-2.5 text-sm text-sub leading-relaxed">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="border-t border-theme pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-sub">
        <Link
          href="/premium/terms"
          className="inline-flex items-center min-h-[36px] underline-offset-4 hover:underline hover:text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded"
        >
          Điều khoản sử dụng
        </Link>
        <Link
          href="/premium/privacy"
          className="inline-flex items-center min-h-[36px] underline-offset-4 hover:underline hover:text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded"
        >
          Chính sách bảo mật
        </Link>
      </footer>
    </section>
  );
}
