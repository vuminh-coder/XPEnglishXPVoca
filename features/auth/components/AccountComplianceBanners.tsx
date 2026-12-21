"use client";

import React, { useEffect, useState } from "react";
import { MailWarning, ShieldCheck } from "lucide-react";
import { isSyntheticOAuthEmail } from "@/infrastructure/auth/emailVerificationClient";
import { useUserStore } from "@/stores/userStore";

export function AccountComplianceBanners() {
  const user = useUserStore((s) => s.user);
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const hasCheckedSession = useUserStore((s) => s.hasCheckedSession);
  const confirmAge = useUserStore((s) => s.confirmAge);
  const setUserPayload = useUserStore((s) => s.setUserPayload);

  const [dismissedAgePrompt, setDismissedAgePrompt] = useState(false);
  const [confirmingAge, setConfirmingAge] = useState(false);
  const [ageError, setAgeError] = useState<string | null>(null);

  const [dismissedVerifyPrompt, setDismissedVerifyPrompt] = useState(false);
  const [resendingVerify, setResendingVerify] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [verifyStatus, setVerifyStatus] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  if (!hasCheckedSession || !isAuthenticated || !user) {
    return null;
  }

  const needsAgeConfirmation = !user.ageConfirmedAt && !dismissedAgePrompt;
  const needsEmailVerification =
    !user.emailVerifiedAt && !dismissedVerifyPrompt && !isSyntheticOAuthEmail(user.email);

  if (!needsAgeConfirmation && !needsEmailVerification) {
    return null;
  }

  const handleConfirmAge = async () => {
    setAgeError(null);
    setConfirmingAge(true);
    const res = await confirmAge();
    setConfirmingAge(false);
    if (!res.success && res.error) {
      setAgeError(res.error);
    }
  };

  const handleResendVerification = async () => {
    if (resendingVerify || resendCooldown > 0) return;
    setVerifyError(null);
    setVerifyStatus(null);
    setResendingVerify(true);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const json = await res.json().catch(() => null);
      setResendingVerify(false);

      if (!res.ok || !json?.success) {
        setVerifyError(
          json?.error || "Không thể gửi lại email xác minh lúc này. Vui lòng thử lại sau."
        );
        return;
      }

      if (json.alreadyVerified) {
        setUserPayload({
          ...user,
          emailVerifiedAt: json.emailVerifiedAt || new Date().toISOString(),
        });
        return;
      }

      setResendCooldown(60);
      setVerifyStatus(
        json.message || "Đã gửi email xác minh mới. Vui lòng kiểm tra hộp thư đến."
      );
    } catch {
      setResendingVerify(false);
      setVerifyError("Không thể kết nối máy chủ. Vui lòng thử lại sau.");
    }
  };

  return (
    <div className="px-4 sm:px-6 pt-3 pb-1 space-y-2.5 max-w-6xl mx-auto">
      {needsAgeConfirmation && (
        <div
          role="region"
          aria-label="Xác nhận độ tuổi tài khoản"
          className="rounded-2xl border border-theme bg-surface p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-tint text-brand-text flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 text-sm">
              <p className="font-semibold text-main">
                Xác nhận độ tuổi sử dụng tài khoản
              </p>
              <p className="text-xs text-sub leading-relaxed">
                Vui lòng xác nhận bạn từ 16 tuổi trở lên (hoặc đã có sự đồng ý của phụ huynh/người giám hộ) theo chính sách bảo mật mới. Việc học tập vẫn tiếp tục bình thường.
              </p>
              {ageError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {ageError}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDismissedAgePrompt(true)}
              disabled={confirmingAge}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer disabled:opacity-50"
            >
              Để sau
            </button>
            <button
              type="button"
              onClick={handleConfirmAge}
              disabled={confirmingAge}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-brand hover:bg-brand-hover text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              {confirmingAge ? "Đang lưu..." : "Xác nhận đủ 16 tuổi"}
            </button>
          </div>
        </div>
      )}

      {needsEmailVerification && (
        <div
          role="region"
          aria-label="Nhắc xác minh địa chỉ email"
          className="rounded-2xl border border-theme bg-surface p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-tint text-amber-text flex items-center justify-center shrink-0">
              <MailWarning className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 text-sm">
              <p className="font-semibold text-main">
                Email tài khoản chưa được xác minh
              </p>
              <p className="text-xs text-sub leading-relaxed">
                Bạn vẫn có thể học bình thường. Vui lòng kiểm tra hộp thư để xác minh email trước khi tạo đơn thanh toán, đổi email hoặc xóa tài khoản.
              </p>
              {verifyStatus && (
                <p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {verifyStatus}
                </p>
              )}
              {verifyError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {verifyError}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDismissedVerifyPrompt(true)}
              disabled={resendingVerify}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer disabled:opacity-50"
            >
              Để sau
            </button>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resendingVerify || resendCooldown > 0}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                needsAgeConfirmation
                  ? "border border-brand-subtle bg-brand-tint text-brand-text hover:bg-brand/15"
                  : "bg-brand hover:bg-brand-hover text-white"
              }`}
            >
              {resendingVerify
                ? "Đang gửi..."
                : resendCooldown > 0
                  ? `Gửi lại (${resendCooldown}s)`
                  : "Gửi lại email xác minh"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
