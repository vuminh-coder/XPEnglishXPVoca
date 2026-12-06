"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, CheckCircle, ArrowRight, Gift, ShieldCheck } from "lucide-react";
import { Badge } from "@/shared/components/ui/Badge";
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
    <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-2xl bg-surface border border-theme shadow-xl text-center space-y-5">
      <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-md">
        <CheckCircle2 className="w-8 h-8 stroke-[2.2]" />
      </div>

      <div className="space-y-2">
        <Badge variant="success" size="sm">Giao Dịch Hoàn Tất</Badge>
        <h1 className="text-xl sm:text-2xl font-bold text-main font-display tracking-tight">
          Kích Hoạt Hội Viên {plan.name} Thành Công!
        </h1>
        <p className="text-xs sm:text-[0.8125rem] text-sub max-w-md mx-auto font-medium leading-relaxed">
          Chúc mừng bạn đã kích hoạt gói hội viên {plan.name}. Quyền lợi X2 XP và quà tặng đính kèm đã sẵn sàng trên tài khoản của bạn.
        </p>
      </div>

      {/* Electronic Receipt Summary */}
      <div className="p-4 sm:p-5 rounded-xl bg-canvas-subtle border border-theme text-left text-xs space-y-2.5 font-medium shadow-2xs">
        <div className="flex justify-between border-b border-theme pb-2">
          <span className="text-muted-theme">Mã hóa đơn điện tử:</span>
          <span className="font-mono font-bold text-main">
            {invoiceId}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-theme">Gói đăng ký:</span>
          <span className="font-bold text-brand-text">{plan.name}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-theme">Số tiền thanh toán:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 font-display text-sm">
            {plan.totalPriceFormatted}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-theme">Hạn sử dụng:</span>
          <span className="font-bold text-main">{expiresAt}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-theme">Trạng thái:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle className="w-3.5 h-3.5 stroke-[2.2]" /> Đã kích hoạt hoàn tất
          </span>
        </div>

        {receiptData?.giftsAwarded && receiptData.giftsAwarded.length > 0 && (
          <div className="pt-2 border-t border-theme space-y-1.5">
            <div className="text-[0.6875rem] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <Gift className="w-3.5 h-3.5" />
              <span>Quà tặng đã cộng vào tài khoản:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[0.6875rem] text-sub">
              {receiptData.giftsAwarded.map((gift, gIdx) => (
                <div key={gIdx} className="flex items-center gap-1.5">
                  <CheckCircle className="w-3 h-3 text-emerald-500" />
                  <span>{gift}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/dashboard"
          className="py-2.5 px-5 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-md active:scale-[0.98] transition-all"
        >
          <span>Bắt Đầu Luyện Tập Ngay</span>
          <ArrowRight className="w-4 h-4 stroke-[2.2]" />
        </Link>
        <Link
          href="/profile"
          className="py-2.5 px-5 rounded-xl bg-canvas-subtle hover:bg-surface-hover border border-theme text-sub text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all"
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Xem Hồ Sơ & Đặc Quyền VIP</span>
        </Link>
      </div>
    </div>
  );
}
