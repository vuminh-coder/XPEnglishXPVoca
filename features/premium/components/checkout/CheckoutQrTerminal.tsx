"use client";

import React from "react";
import { QrCode, Clock, Copy, Check, CheckCircle2 } from "lucide-react";
import { Button } from "@/shared/components/ui/Button";
import { PlanConfig } from "../../types";

export interface CheckoutQrTerminalProps {
  plan: PlanConfig;
  timeLeft: number;
  formatTimer: (seconds: number) => string;
  vietQrUrl: string;
  bankName?: string;
  bankCopyValue?: string;
  accountNo?: string;
  transferContent: string;
  copiedField: string | null;
  onCopy: (text: string, fieldName: string) => void;
  isVerifying: boolean;
  onConfirmTransfer: () => void;
}

export function CheckoutQrTerminal({
  plan,
  timeLeft,
  formatTimer,
  vietQrUrl,
  bankName = "",
  bankCopyValue = "",
  accountNo = "",
  transferContent,
  copiedField,
  onCopy,
  isVerifying,
  onConfirmTransfer,
}: CheckoutQrTerminalProps) {
  const transferRows = [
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
              Quét mã hoặc chuyển khoản đúng nội dung bên dưới
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-tint/70 text-amber-text font-sans tabular-nums text-xs font-semibold shrink-0">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{formatTimer(timeLeft)}</span>
        </div>
      </div>

      {/* QR Code Display with #ffffff quiet zone for scanner compatibility */}
      <div className="flex flex-col items-center justify-center space-y-2.5 text-center py-1">
        <div className="p-3 rounded-xl bg-[#ffffff] border border-theme">
          {vietQrUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={vietQrUrl}
              alt="Mã QR Chuyển Khoản VietQR Napas"
              className="w-40 h-40 min-[375px]:w-44 min-[375px]:h-44 sm:w-52 sm:h-52 object-contain"
            />
          ) : (
            <div className="w-40 h-40 min-[375px]:w-44 min-[375px]:h-44 sm:w-52 sm:h-52 flex items-center justify-center text-xs text-sub px-3">
              Đang tải thông tin thanh toán từ máy chủ...
            </div>
          )}
        </div>
        <p className="text-xs text-sub">
          Mở ứng dụng ngân hàng hoặc ví điện tử bất kỳ để quét mã
        </p>
      </div>

      {/* Flat hairline transfer details list (replaces 4 nested gray boxes + pill buttons) */}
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

      {/* Single Primary Confirmation Button */}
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
    </div>
  );
}
