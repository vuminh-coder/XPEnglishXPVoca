"use client";

import React from "react";
import { QrCode, Clock, Copy, RefreshCw, CheckCircle2 } from "lucide-react";
import { PlanConfig } from "../../types";

export interface CheckoutQrTerminalProps {
  plan: PlanConfig;
  timeLeft: number;
  formatTimer: (seconds: number) => string;
  qrImageUrl: string;
  bankName: string;
  bankCopyValue: string;
  accountNo: string;
  accountName: string;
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
  qrImageUrl,
  bankName,
  bankCopyValue,
  accountNo,
  accountName,
  transferContent,
  copiedField,
  onCopy,
  isVerifying,
  onConfirmTransfer,
}: CheckoutQrTerminalProps) {
  const hasServerPaymentDetails = Boolean(qrImageUrl && accountNo && transferContent);

  return (
    <div className="p-4 sm:p-6 rounded-2xl bg-surface border-[1.5px] border-theme shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-4">
      {/* Method Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-theme pb-3.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-brand-tint text-brand-text flex items-center justify-center shadow-2xs border border-brand-subtle shrink-0">
            <QrCode className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-main font-display">
              Cổng Quét Mã QR Chuyển Khoản 24/7
            </h3>
            <p className="text-xs text-sub font-medium">
              Kích hoạt ngay sau khi hệ thống đối soát giao dịch thành công
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 font-sans tabular-nums text-xs font-bold border border-amber-200/60 dark:border-amber-900/40 shrink-0 shadow-2xs">
          <Clock className="w-3.5 h-3.5 stroke-[2.2]" />
          <span>{formatTimer(timeLeft)}</span>
        </div>
      </div>

      {!hasServerPaymentDetails ? (
        <div className="p-5 rounded-2xl bg-canvas-subtle border border-theme text-center space-y-2 text-xs text-sub">
          <p className="font-bold text-main">
            Vui lòng đăng nhập để khởi tạo thông tin chuyển khoản từ máy chủ
          </p>
          <p>
            Thông tin ngân hàng, mã QR và nội dung chuyển khoản chỉ được cấp riêng theo phiên đăng nhập hợp lệ.
          </p>
        </div>
      ) : (
        <>
          {/* QR Code Display Box */}
          <div className="p-4 sm:p-5 rounded-2xl bg-canvas-subtle flex flex-col items-center justify-center space-y-2 text-center">
            {/* Strict #ffffff quiet zone across all light/dark themes */}
            <div className="p-3.5 rounded-2xl bg-[#ffffff] shadow-md border border-slate-200/80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrImageUrl}
                alt="Mã QR Chuyển Khoản Ngân Hàng"
                className="w-40 h-40 min-[375px]:w-44 min-[375px]:h-44 sm:w-56 sm:h-56 object-contain"
              />
            </div>
            <p className="text-xs text-sub font-medium pt-1">
              Mở ứng dụng ngân hàng bất kỳ hoặc ví điện tử quét mã QR trên để chuyển khoản đúng nội dung
            </p>
          </div>

          {/* Transfer Details provided by server */}
          <div className="space-y-2 text-xs font-medium">
            {/* Bank */}
            <div className="p-3 rounded-xl bg-canvas-subtle flex items-center justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="text-xs text-sub font-bold uppercase tracking-wider">
                  Ngân hàng thụ hưởng
                </div>
                <div className="font-bold text-main mt-0.5 break-words">
                  {bankName}
                </div>
                {accountName && (
                  <div className="text-[0.6875rem] text-sub mt-0.5">
                    Chủ tài khoản: <span className="font-semibold text-main">{accountName}</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => onCopy(bankCopyValue || bankName, "Tên ngân hàng")}
                className="min-h-[2.25rem] sm:min-h-0 px-2.5 py-1 rounded-full bg-surface hover:bg-surface-hover border border-theme text-sub text-xs font-bold cursor-pointer transition-all inline-flex items-center gap-1 shrink-0"
              >
                <Copy className="w-3 h-3 stroke-[2.2]" />
                <span>Sao chép</span>
              </button>
            </div>

            {/* Account Number */}
            <div className="p-3 rounded-xl bg-canvas-subtle flex items-center justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="text-xs text-sub font-bold uppercase tracking-wider">
                  Số tài khoản nhận
                </div>
                <div className="font-bold text-main font-mono text-sm mt-0.5 break-all">
                  {accountNo}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onCopy(accountNo, "Số tài khoản")}
                className={`min-h-[2.25rem] sm:min-h-0 px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-all shrink-0 ${
                  copiedField === "Số tài khoản"
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "bg-brand-tint text-brand-text border border-brand-subtle hover:opacity-85"
                }`}
              >
                {copiedField === "Số tài khoản" ? "Đã chép ✓" : "Sao chép"}
              </button>
            </div>

        {/* Amount */}
        <div className="p-3 rounded-xl bg-canvas-subtle flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-sub font-bold uppercase tracking-wider">
              Số tiền chuyển khoản
            </div>
            <div className="font-bold text-brand-text font-mono text-sm mt-0.5">
              {plan.totalPriceFormatted}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onCopy(String(plan.totalPriceNum), "Số tiền")}
            className={`min-h-[2.25rem] sm:min-h-0 px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-all shrink-0 ${
              copiedField === "Số tiền"
                ? "bg-emerald-600 text-white shadow-2xs"
                : "bg-brand-tint text-brand-text border border-brand-subtle hover:opacity-85"
            }`}
          >
            {copiedField === "Số tiền" ? "Đã chép ✓" : "Sao chép"}
          </button>
        </div>

        {/* Note / Transfer Content */}
        <div className="p-3 rounded-xl bg-canvas-subtle flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-sub font-bold uppercase tracking-wider">
              Nội dung chuyển khoản (Bắt buộc)
            </div>
            <div className="font-bold text-amber-600 dark:text-amber-400 font-mono text-sm mt-0.5 break-all">
              {transferContent}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onCopy(transferContent, "Nội dung chuyển khoản")}
            className={`min-h-[2.25rem] sm:min-h-0 px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-all shrink-0 ${
              copiedField === "Nội dung chuyển khoản"
                ? "bg-emerald-600 text-white shadow-2xs"
                : "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 hover:bg-amber-200 dark:hover:bg-amber-900/60"
            }`}
          >
            {copiedField === "Nội dung chuyển khoản" ? "Đã chép ✓" : "Sao chép"}
          </button>
        </div>
      </div>
        </>
      )}

      {/* Confirmation Action Button */}
      {hasServerPaymentDetails && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onConfirmTransfer}
            disabled={isVerifying}
            className="w-full py-3 sm:py-3.5 px-6 rounded-xl bg-brand hover:bg-brand-hover border-b-[3px] border-brand-lip active:translate-y-[1px] active:border-b-[2px] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-60"
          >
            {isVerifying ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin stroke-[2.2]" />
                <span>Đang kiểm tra giao dịch từ hệ thống ngân hàng...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 stroke-[2.2]" />
                <span>Xác Nhận Tôi Đã Chuyển Khoản Xong</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
