"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Gift } from "lucide-react";
import { PlanConfig } from "../../types";

export interface CheckoutSuccessReceiptProps {
  plan: PlanConfig;
  receiptData?: {
    orderId?: string;
    expiresAt?: string;
    giftsAwarded?: string[];
  } | null;
}

export function CheckoutSuccessReceipt({ plan, receiptData }: CheckoutSuccessReceiptProps) {
  const invoiceId = receiptData?.orderId || "INV-XP-VIP";
  const expiresAt = receiptData?.expiresAt || "Vĩnh viễn";

  return (
    <div className="max-w-xl mx-auto p-6 sm:p-8 rounded-2xl bg-surface border border-theme space-y-6">
      <div className="text-center space-y-2.5">
        <div className="w-12 h-12 rounded-full bg-emerald-tint/70 text-emerald-text flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-main font-display tracking-tight">
          Kích hoạt {plan.name} thành công
        </h1>
        <p className="text-xs sm:text-sm text-sub max-w-md mx-auto leading-relaxed">
          Tài khoản đã được nâng cấp {plan.name}. Quyền lợi nhân đôi XP thưởng và quà tặng đính kèm đã sẵn sàng sử dụng.
        </p>
      </div>

      {/* Hairline electronic receipt table */}
      <dl className="divide-y divide-[var(--xp-border)] border-y border-theme text-xs sm:text-sm">
        <div className="py-2.5 flex justify-between gap-3">
          <dt className="text-sub">Mã hóa đơn</dt>
          <dd className="font-mono font-semibold text-main tabular-nums">{invoiceId}</dd>
        </div>
        <div className="py-2.5 flex justify-between gap-3">
          <dt className="text-sub">Gói đăng ký</dt>
          <dd className="font-semibold text-main">{plan.name}</dd>
        </div>
        <div className="py-2.5 flex justify-between gap-3">
          <dt className="text-sub">Số tiền</dt>
          <dd className="font-semibold text-emerald-text tabular-nums">{plan.totalPriceFormatted}</dd>
        </div>
        <div className="py-2.5 flex justify-between gap-3">
          <dt className="text-sub">Hạn sử dụng</dt>
          <dd className="font-semibold text-main tabular-nums">{expiresAt}</dd>
        </div>
        <div className="py-2.5 flex justify-between gap-3">
          <dt className="text-sub">Trạng thái</dt>
          <dd className="font-semibold text-emerald-text">Đã kích hoạt</dd>
        </div>
      </dl>

      {receiptData?.giftsAwarded && receiptData.giftsAwarded.length > 0 && (
        <div className="space-y-2 text-xs">
          <div className="font-semibold text-main flex items-center gap-1.5">
            <Gift className="w-3.5 h-3.5 text-amber-text" aria-hidden="true" />
            <span>Quà tặng đã cộng vào tài khoản</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sub">
            {receiptData.giftsAwarded.map((gift, gIdx) => (
              <li key={gIdx} className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-text shrink-0" aria-hidden="true" />
                <span>{gift}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          href="/dashboard"
          className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <span>Bắt đầu học ngay</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link
          href="/profile"
          className="min-h-[36px] px-3 text-sm font-medium text-brand-text hover:underline underline-offset-4 inline-flex items-center"
        >
          Xem hồ sơ
        </Link>
      </div>
    </div>
  );
}
