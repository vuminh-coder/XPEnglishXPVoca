"use client";

import React from "react";
import {
  QrCode,
  Clock,
  Copy,
  Check,
  CheckCircle2,
  ExternalLink,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import { PlanConfig } from "../../types";

export interface CheckoutQrTerminalProps {
  plan: PlanConfig;
  timeLeft: number;
  formatTimer: (seconds: number) => string;
  vietQrUrl: string;
  qrRawData?: string | null;
  checkoutUrl?: string | null;
  providerOrderCode?: string;
  orderStatus?: string | null;
  bankName?: string;
  bankCopyValue?: string;
  accountNo?: string;
  transferContent: string;
  copiedField: string | null;
  onCopy: (text: string, fieldName: string) => void;
  isVerifying: boolean;
  isCancelling?: boolean;
  isCreatingOrder?: boolean;
  needsPurchaseConsent?: boolean;
  adultOrGuardianConfirmed?: boolean;
  onToggleAdultOrGuardian?: (checked: boolean) => void;
  consentError?: string | null;
  onCreateOrder?: () => void;
  onConfirmTransfer: () => void;
  onCancelOrder?: () => void;
  onCreateFreshOrder?: () => void;
}

export function CheckoutQrTerminal({
  plan,
  timeLeft,
  formatTimer,
  vietQrUrl,
  qrRawData = null,
  checkoutUrl = null,
  providerOrderCode = "",
  orderStatus = null,
  bankName = "",
  bankCopyValue = "",
  accountNo = "",
  transferContent,
  copiedField,
  onCopy,
  isVerifying,
  isCancelling = false,
  isCreatingOrder = false,
  needsPurchaseConsent = false,
  adultOrGuardianConfirmed = false,
  onToggleAdultOrGuardian,
  consentError = null,
  onCreateOrder,
  onConfirmTransfer,
  onCancelOrder,
  onCreateFreshOrder,
}: CheckoutQrTerminalProps) {
  const normalizedStatus = (orderStatus || "").trim().toUpperCase();
  const isTerminalInactive =
    normalizedStatus === "CANCELLED" || normalizedStatus === "EXPIRED";

  const transferRows = [
    ...(providerOrderCode
      ? [
          {
            label: "Mã đơn PayOS",
            value: providerOrderCode,
            copyValue: providerOrderCode,
            copyKey: "Mã đơn PayOS",
            valueClass: "font-semibold font-mono text-sm text-main tabular-nums",
          },
        ]
      : []),
    ...(bankName
      ? [
          {
            label: "Ngân hàng thụ hưởng",
            value: bankName,
            copyValue: bankCopyValue || bankName,
            copyKey: "Tên ngân hàng",
            valueClass: "font-semibold text-main",
          },
        ]
      : []),
    ...(accountNo
      ? [
          {
            label: "Số tài khoản nhận",
            value: accountNo,
            copyValue: accountNo,
            copyKey: "Số tài khoản",
            valueClass: "font-semibold font-mono text-sm text-main tabular-nums",
          },
        ]
      : []),
    {
      label: "Số tiền chuyển khoản",
      value: plan.totalPriceFormatted,
      copyValue: String(plan.totalPriceNum),
      copyKey: "Số tiền",
      valueClass: "font-semibold font-mono text-sm text-brand-text tabular-nums",
    },
    {
      label: "Nội dung chuyển khoản (bắt buộc)",
      value: transferContent,
      copyValue: transferContent,
      copyKey: "Nội dung chuyển khoản",
      valueClass: "font-semibold font-mono text-sm text-amber-text break-all",
    },
  ];

  return (
    <div className="p-5 sm:p-6 rounded-2xl bg-surface border border-theme space-y-5">
      {/* Method Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-theme pb-3.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-brand-tint/70 text-brand-text flex items-center justify-center shrink-0">
            <QrCode className="w-4.5 h-4.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-main font-display">
              Thanh toán qua VietQR
            </h2>
            <p className="text-xs text-sub">
              Quét mã tại cổng PayOS hoặc chuyển khoản đúng nội dung bên dưới
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-tint/70 text-amber-text font-sans tabular-nums text-xs font-semibold shrink-0">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{formatTimer(timeLeft)}</span>
        </div>
      </div>

      {needsPurchaseConsent ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-theme bg-canvas-subtle p-4 space-y-3">
            <p className="text-xs font-semibold text-main">
              Xác nhận trước khi tạo đơn thanh toán
            </p>
            <div className="flex items-start gap-2.5 select-none">
              <input
                id="checkout-adult-or-guardian"
                type="checkbox"
                checked={adultOrGuardianConfirmed}
                onChange={(e) => onToggleAdultOrGuardian?.(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-theme-strong text-brand focus:ring-brand/20 focus:ring-2 accent-[var(--color-primary)] cursor-pointer shrink-0"
              />
              <label
                htmlFor="checkout-adult-or-guardian"
                className="text-xs font-medium text-main leading-relaxed cursor-pointer"
              >
                Tôi từ 18 tuổi trở lên, hoặc đã được cha mẹ/người giám hộ đồng ý mua gói này
              </label>
            </div>
            {consentError && (
              <p role="alert" className="text-xs font-medium text-crimson-text">
                {consentError}
              </p>
            )}
          </div>

          <Button
            type="button"
            variant="primary"
            size="lg"
            isLoading={isCreatingOrder}
            onClick={onCreateOrder}
            className="w-full"
          >
            {isCreatingOrder ? "Đang tạo đơn thanh toán PayOS..." : "Tạo mã thanh toán PayOS"}
          </Button>
        </div>
      ) : isTerminalInactive ? (
        <div
          role="status"
          className="rounded-xl border border-amber-accent/35 bg-amber-tint/45 p-4 text-center space-y-3"
        >
          <p className="text-sm font-semibold text-main">
            {normalizedStatus === "CANCELLED"
              ? "Đơn thanh toán này đã được hủy"
              : "Đơn thanh toán đã hết hạn giữ chỗ"}
          </p>
          <p className="text-xs text-sub">
            Bạn có thể tạo một đơn PayOS mới với mã giao dịch riêng để tiếp tục nâng cấp.
          </p>
          {onCreateFreshOrder && (
            <Button
              type="button"
              variant="primary"
              size="md"
              isLoading={isCreatingOrder}
              onClick={onCreateFreshOrder}
              leftIcon={!isCreatingOrder ? <RefreshCw className="w-4 h-4" /> : undefined}
            >
              Tạo đơn thanh toán mới
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* QR Code or PayOS Hosted Gateway Link */}
          <div className="flex flex-col items-center justify-center space-y-3 text-center py-1">
            {vietQrUrl ? (
              <div className="p-3 rounded-xl bg-canvas border border-theme">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={vietQrUrl}
                  alt="Mã QR Chuyển Khoản VietQR Napas"
                  className="w-40 h-40 min-[375px]:w-44 min-[375px]:h-44 sm:w-52 sm:h-52 object-contain"
                />
              </div>
            ) : checkoutUrl ? (
              <div className="w-full rounded-xl border border-theme bg-canvas-subtle p-4 space-y-3">
                <p className="text-xs text-sub leading-relaxed">
                  Mở cổng thanh toán bảo mật PayOS để quét mã QR Napas trực tiếp trên trình duyệt hoặc ứng dụng ngân hàng.
                </p>
                <a
                  href={checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border border-brand-subtle bg-brand-tint/60 text-brand-text text-xs sm:text-sm font-semibold hover:bg-brand-tint transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                >
                  <span>Mở cổng thanh toán PayOS</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
                {qrRawData && (
                  <p className="text-xs text-muted-theme font-mono truncate max-w-full">
                    {qrRawData}
                  </p>
                )}
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-canvas border border-theme">
                <div className="w-40 h-40 min-[375px]:w-44 min-[375px]:h-44 sm:w-52 sm:h-52 flex items-center justify-center text-xs text-sub px-3">
                  Đang tải thông tin thanh toán từ máy chủ...
                </div>
              </div>
            )}
            <p className="text-xs text-sub">
              Mở ứng dụng ngân hàng hoặc ví điện tử bất kỳ để quét mã
            </p>
          </div>

          {/* Hairline transfer details list */}
          <dl className="divide-y divide-[var(--xp-border)] border-y border-theme text-xs">
            {transferRows.map((row) => {
              const isCopied = copiedField === row.copyKey;
              return (
                <div
                  key={row.copyKey}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <dt className="text-xs text-sub">{row.label}</dt>
                    <dd className={row.valueClass}>{row.value}</dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCopy(row.copyValue, row.copyKey)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer transition-colors inline-flex items-center gap-1 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                      isCopied
                        ? "bg-emerald-tint/70 text-emerald-text font-semibold"
                        : "text-brand-text hover:bg-canvas-subtle"
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Đã chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sao chép</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </dl>

          {/* Single Primary Confirmation Button + optional Cancel secondary control */}
          <div className="space-y-2.5">
            <Button
              type="button"
              variant="primary"
              size="lg"
              isLoading={isVerifying}
              onClick={onConfirmTransfer}
              leftIcon={!isVerifying ? <CheckCircle2 className="w-4 h-4" /> : undefined}
              className="w-full"
            >
              {isVerifying ? "Đang kiểm tra giao dịch..." : "Tôi đã chuyển khoản xong"}
            </Button>

            {onCancelOrder && (
              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={isCancelling || isVerifying}
                  onClick={onCancelOrder}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium text-sub hover:text-crimson-text hover:bg-canvas-subtle transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                >
                  <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{isCancelling ? "Đang hủy đơn..." : "Hủy đơn hàng"}</span>
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
