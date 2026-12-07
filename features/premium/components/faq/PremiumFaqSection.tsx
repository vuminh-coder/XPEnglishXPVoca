"use client";

import React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Crown,
  Flame,
  RefreshCw,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  FAQS,
  PLANS,
  PAYMENTS_CLOSED_BUTTON_CLASS,
  PAYMENTS_CLOSED_CTA_LABEL,
} from "../../constants";
import { PaymentsClosedNotice } from "../PaymentsClosedNotice";
import { PlanKey, SubscriptionOrderSummary } from "../../types";
import { useUserStore } from "@/stores/userStore";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

export interface PremiumFaqSectionProps {
  openFaqIdx: number | null;
  onToggleFaq: (idx: number) => void;
  selectedPlanKey?: PlanKey;
  orders?: SubscriptionOrderSummary[];
  isLoadingOrders?: boolean;
  isAuthenticatedUser?: boolean;
  onRefreshOrders?: () => void;
  paymentsEnabled?: boolean;
}

const SUPPORT_GUARANTEE_POINTS = [
  "Chỉ hoàn tiền thủ công khi có lỗi hệ thống hoặc thanh toán trùng đơn",
  "Đối soát giao dịch trực tiếp qua lịch sử hóa đơn trên tài khoản",
  "Bảo lưu toàn bộ từ vựng, điểm XP và lịch sử học khi gia hạn",
];

const ACTIVATION_STEPS = [
  { num: "1", title: "Chọn gói cước phù hợp", desc: "Gói 1 tháng, 15 tháng hoặc Trọn đời" },
  { num: "2", title: "Chuyển khoản theo đúng mã đơn", desc: "Giữ đúng nội dung chuyển khoản để đối chiếu giao dịch" },
  { num: "3", title: "Kích hoạt quyền lợi hội viên", desc: "Cộng X2 XP hoạt động học tập, Khiên Streak và trang bị đi kèm" },
];

export function PremiumFaqSection({
  openFaqIdx,
  onToggleFaq,
  selectedPlanKey = "yearly",
  orders = [],
  isLoadingOrders = false,
  isAuthenticatedUser = false,
  onRefreshOrders,
  paymentsEnabled = false,
}: PremiumFaqSectionProps) {
  const user = useUserStore((s) => s.user);
  const isPremium = Boolean(user?.isPremium);
  const tierName =
    user?.premiumTier && PLANS[user.premiumTier as PlanKey]
      ? PLANS[user.premiumTier as PlanKey].name
      : isPremium
      ? "Gói Pro VIP"
      : "Tài khoản Miễn phí";
  const expiresLabel = user?.premiumExpiresAt
    ? new Date(user.premiumExpiresAt).toLocaleDateString("vi-VN")
    : isPremium && user?.premiumTier === "lifetime"
    ? "Vĩnh viễn"
    : "Chưa kích hoạt";

  return (
    <div className="space-y-7">
      {/* 1. Top Row: Current Membership Status (5/12) + Live VietQR Order History (7/12) */}
      <section
        aria-label="Trạng thái hội viên và lịch sử giao dịch"
        className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] pb-6 border-b border-theme"
      >
        {/* Left (5/12): Live Membership Summary */}
        <div className="lg:col-span-5 lg:pr-8 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-main font-display flex items-center gap-2">
              <Crown className={`w-4.5 h-4.5 ${isPremium ? "text-amber-500 fill-amber-500" : "text-muted-theme"}`} />
              <span>Trạng thái hội viên của bạn</span>
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                isPremium
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-canvas-subtle text-sub border border-theme"
              }`}
            >
              {isPremium ? "Đang kích hoạt PRO" : "Miễn phí"}
            </span>
          </div>

          <dl className="divide-y divide-[var(--xp-border)] border-y border-theme text-xs">
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-sub font-medium">Gói hiện tại</dt>
              <dd className="font-bold text-main">{tierName}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-sub font-medium">Hạn sử dụng</dt>
              <dd className="font-bold text-main tabular-nums">{expiresLabel}</dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-sub font-medium">Khiên bảo hộ Streak</dt>
              <dd className="font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1 tabular-nums">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span>{user?.streakFreezes ?? 0} khiên</span>
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center gap-2.5">
            {paymentsEnabled ? (
              <Link
                href={`/premium/checkout?plan=${selectedPlanKey}`}
                className="h-9 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>{isPremium ? "Gia hạn hoặc nâng cấp" : "Thanh toán qua VietQR"}</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2.4]" />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                aria-describedby="premium-faq-payments-closed-notice"
                className={`h-9 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${PAYMENTS_CLOSED_BUTTON_CLASS}`}
              >
                <span>{PAYMENTS_CLOSED_CTA_LABEL}</span>
              </button>
            )}
            {!isAuthenticatedUser && (
              <Link
                href="/login?redirect=%2Fpremium%3Ftab%3Dorders"
                className="h-9 px-3.5 rounded-xl bg-canvas-subtle hover:bg-surface-hover border border-theme text-sub text-xs font-bold inline-flex items-center transition-colors"
              >
                Đăng nhập xem hóa đơn
              </Link>
            )}
          </div>
          {!paymentsEnabled && (
            <PaymentsClosedNotice id="premium-faq-payments-closed-notice" />
          )}
        </div>

        {/* Right (7/12): Live Order History from /api/subscription/checkout */}
        <div className="lg:col-span-7 lg:pl-8 space-y-3 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-main font-display">
                Lịch sử giao dịch VietQR
              </h2>
              <p className="text-xs text-sub font-medium mt-0.5">
                Theo dõi mã nội dung chuyển khoản XP PRO và trạng thái đối soát
              </p>
            </div>
            {isAuthenticatedUser && onRefreshOrders && (
              <button
                type="button"
                onClick={onRefreshOrders}
                disabled={isLoadingOrders}
                className="h-9 sm:h-8 px-3 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-xs font-semibold text-sub inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingOrders ? "animate-spin" : ""}`} />
                <span>Làm mới</span>
              </button>
            )}
          </div>

          {isLoadingOrders ? (
            <div role="status" aria-label="Đang tải lịch sử giao dịch" className="space-y-2.5 pt-1">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="py-2.5 flex items-center justify-between gap-4 border-b border-theme"
                >
                  <ShimmerBox className="h-4 w-44 rounded" />
                  <ShimmerBox className="h-4 w-24 rounded" />
                </div>
              ))}
            </div>
          ) : orders.length > 0 ? (
            <div className="border-y border-theme sm:overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs block sm:table">
                <thead className="hidden sm:table-header-group">
                  <tr className="border-b border-theme text-[0.6875rem] uppercase tracking-wider text-sub">
                    <th scope="col" className="py-2 pr-3 font-bold">Mã giao dịch</th>
                    <th scope="col" className="py-2 px-3 font-bold">Gói cước</th>
                    <th scope="col" className="py-2 px-3 font-bold">Số tiền</th>
                    <th scope="col" className="py-2 pl-3 font-bold text-right">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--xp-border)] block sm:table-row-group">
                  {orders.map((ord) => {
                    const isCompleted = ord.status === "completed";
                    const pName = PLANS[ord.planKey as PlanKey]?.name.split("(")[0].trim() || ord.planKey;
                    return (
                      <tr
                        key={ord.id}
                        className="grid grid-cols-2 sm:table-row gap-x-2 gap-y-1.5 py-3 sm:py-0"
                      >
                        <td className="sm:table-cell sm:py-2.5 sm:pr-3 font-mono font-bold text-main break-all sm:whitespace-nowrap">
                          {ord.transferSyntax}
                        </td>
                        <td className="order-3 sm:order-none sm:table-cell sm:py-2.5 sm:px-3 font-medium text-sub sm:whitespace-nowrap">
                          {pName}
                        </td>
                        <td className="order-2 sm:order-none sm:table-cell text-right sm:text-left sm:py-2.5 sm:px-3 font-bold text-main tabular-nums whitespace-nowrap">
                          {ord.amount.toLocaleString("vi-VN")} đ
                        </td>
                        <td className="order-4 sm:order-none sm:table-cell sm:py-2.5 sm:pl-3 text-right whitespace-nowrap">
                          {isCompleted ? (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                              <Check className="w-3.5 h-3.5 stroke-[2.6]" /> Hoàn tất
                            </span>
                          ) : paymentsEnabled ? (
                            <Link
                              href={`/premium/checkout?plan=${ord.planKey}`}
                              className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400 hover:underline min-h-[2.25rem] sm:min-h-0"
                            >
                              <Clock className="w-3.5 h-3.5" /> Chờ thanh toán
                            </Link>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-bold text-sub">
                              <Clock className="w-3.5 h-3.5" /> Chờ thanh toán
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-5 border-y border-theme flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-bold text-main">
                  {isAuthenticatedUser
                    ? "Bạn chưa có giao dịch nâng cấp nào"
                    : "Chưa đồng bộ hóa đơn tài khoản"}
                </p>
                <p className="text-sub font-medium">
                  Khi tạo đơn thanh toán VietQR, mã đối soát và hóa đơn điện tử sẽ hiển thị tại đây.
                </p>
              </div>
              {paymentsEnabled ? (
                <Link
                  href={`/premium/checkout?plan=${selectedPlanKey}`}
                  className="text-xs font-bold text-brand-text hover:underline shrink-0 inline-flex items-center gap-1"
                >
                  <span>Tạo mã VietQR ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  aria-describedby="premium-faq-payments-closed-notice"
                  className={`h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center shrink-0 ${PAYMENTS_CLOSED_BUTTON_CLASS}`}
                >
                  <span>{PAYMENTS_CLOSED_CTA_LABEL}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 2. Bottom Row: Support Policy + 3-Step Activation (5/12) + FAQ Accordion (7/12) */}
      <section
        aria-label="Chính sách hỗ trợ và câu hỏi thường gặp"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)]"
      >
        {/* Left (5/12): Support Policy + 3-Step Activation Timeline (Balanced height) */}
        <div className="lg:col-span-5 lg:pr-8 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500 stroke-[2.2]" />
              <h2 className="text-base font-bold text-main font-display">
                Chính sách hỗ trợ và hoàn tiền
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-sub leading-relaxed font-medium">
              Hệ thống chỉ hỗ trợ hoàn tiền thủ công 100% khi phát sinh lỗi kỹ thuật hoặc thanh toán trùng đơn.
            </p>
            <ul className="space-y-2 text-xs font-medium text-sub">
              {SUPPORT_GUARANTEE_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 stroke-[2.5]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-5 border-t border-theme space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sub flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Quy trình kích hoạt tài khoản</span>
            </h3>
            <ol className="space-y-2.5">
              {ACTIVATION_STEPS.map((st) => (
                <li key={st.num} className="flex items-start gap-2.5 text-xs">
                  <span className="w-5 h-5 rounded-full bg-brand-tint text-brand-text font-bold text-[0.6875rem] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {st.num}
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-main">{st.title}</div>
                    <div className="text-sub font-medium">{st.desc}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right (7/12): FAQ Accordions */}
        <div className="lg:col-span-7 lg:pl-8">
          <h2 className="text-base font-bold text-main font-display mb-2">
            Câu hỏi thường gặp
          </h2>
          <div className="divide-y divide-[var(--xp-border)] border-y border-theme">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => onToggleFaq(idx)}
                    className="w-full py-3.5 text-left flex items-center justify-between gap-4 text-xs sm:text-sm font-bold text-main hover:text-brand-text transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] rounded"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 stroke-[2.2] ${
                        isOpen ? "rotate-180 text-brand-text" : "text-muted-theme"
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-4 pr-2 sm:pr-8 text-xs sm:text-[0.8125rem] text-sub leading-relaxed font-medium">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
