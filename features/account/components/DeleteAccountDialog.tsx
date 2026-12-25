"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, Loader2, ShieldAlert, X } from "lucide-react";

interface DeleteAccountDialogProps {
  isOpen: boolean;
  onClose: () => void;
  hasPassword: boolean;
  isPremium: boolean;
  premiumTier?: string | null;
  premiumExpiresAt?: string | null;
  onConfirmDelete: (payload: {
    currentPassword?: string;
    confirmPhrase?: string;
    confirmPremiumLoss?: boolean;
  }) => Promise<{
    success: boolean;
    requiresPremiumConfirmation?: boolean;
    premiumTier?: string | null;
    premiumExpiresAt?: string | null;
    error?: string;
  }>;
  onDeletedSuccess: () => void;
}

export function DeleteAccountDialog({
  isOpen,
  onClose,
  hasPassword,
  isPremium,
  premiumTier,
  premiumExpiresAt,
  onConfirmDelete,
  onDeletedSuccess,
}: DeleteAccountDialogProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [confirmPhrase, setConfirmPhrase] = useState("");
  const [confirmPremiumLoss, setConfirmPremiumLoss] = useState(false);
  const [serverRequiresPremiumConfirm, setServerRequiresPremiumConfirm] = useState(false);
  const [activeTierLabel, setActiveTierLabel] = useState<string | null>(premiumTier ?? null);
  const [activeExpiryLabel, setActiveExpiryLabel] = useState<string | null>(
    premiumExpiresAt ?? null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  const showPremiumWarning = Boolean(isPremium || serverRequiresPremiumConfirm);
  const effectiveTier = activeTierLabel || premiumTier;
  const effectiveExpiry = activeExpiryLabel || premiumExpiresAt;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (hasPassword && !currentPassword) {
      setErrorMsg("Vui lòng nhập mật khẩu hiện tại để xác thực.");
      return;
    }
    if (!hasPassword && !confirmPhrase.trim()) {
      setErrorMsg('Vui lòng nhập chính xác "XOA TAI KHOAN" để xác nhận.');
      return;
    }
    if (showPremiumWarning && !confirmPremiumLoss) {
      setErrorMsg(
        "Vui lòng tích xác nhận mất quyền lợi Premium còn hạn và không hoàn tiền tự động."
      );
      return;
    }

    setIsSubmitting(true);
    const result = await onConfirmDelete({
      ...(hasPassword ? { currentPassword } : { confirmPhrase: confirmPhrase.trim() }),
      ...(showPremiumWarning ? { confirmPremiumLoss: true } : {}),
    });
    setIsSubmitting(false);

    if (result.requiresPremiumConfirmation) {
      setServerRequiresPremiumConfirm(true);
      setActiveTierLabel(result.premiumTier ?? effectiveTier ?? null);
      setActiveExpiryLabel(result.premiumExpiresAt ?? effectiveExpiry ?? null);
      setErrorMsg(
        result.error ||
          "Tài khoản còn gói Premium đang hoạt động và sẽ không được hoàn tiền tự động."
      );
      return;
    }

    if (!result.success) {
      setErrorMsg(result.error || "Không thể xóa tài khoản lúc này.");
      return;
    }

    onDeletedSuccess();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-canvas/80 backdrop-blur-xs"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-account-dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-theme bg-surface p-5 sm:p-6 shadow-xl space-y-4 text-main"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-crimson-tint text-crimson-text flex items-center justify-center shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h3
                id="delete-account-dialog-title"
                className="font-display text-base sm:text-lg font-bold text-main"
              >
                Xóa vĩnh viễn tài khoản
              </h3>
              <p className="text-xs text-sub">Hành động này không thể hoàn tác</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Đóng hộp thoại xóa tài khoản"
            className="p-1.5 rounded-lg text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl border border-theme bg-canvas-subtle p-3.5 text-xs text-sub space-y-1.5 leading-relaxed">
          <p>
            Toàn bộ hồ sơ, từ vựng SM-2, tiến độ bài học, bài thi, lịch sử chat AI và phiên đăng nhập sẽ bị <strong className="text-main">xóa cứng ngay lập tức</strong>.
          </p>
          <p>
            Các bản ghi giao dịch thanh toán (nếu có) sẽ được <strong className="text-main">ẩn danh hóa</strong> (gỡ liên kết tài khoản) để phục vụ kế toán và đối soát. Nhóm hoặc phòng học có thành viên khác sẽ được chuyển quyền quản trị.
          </p>
        </div>

        {showPremiumWarning && (
          <div className="rounded-xl border border-crimson-accent/40 bg-crimson-tint p-3.5 space-y-2.5 text-xs">
            <div className="flex items-start gap-2 text-crimson-text font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Tài khoản đang có gói Premium còn thời hạn
                {effectiveTier ? ` (${effectiveTier})` : ""}
                {effectiveExpiry
                  ? ` đến ${new Date(effectiveExpiry).toLocaleDateString("vi-VN")}`
                  : ""}
                . Xóa tài khoản sẽ mất vĩnh viễn quyền lợi này và hệ thống KHÔNG hoàn tiền tự động.
              </span>
            </div>
            <label
              htmlFor="delete-confirm-premium-loss"
              className="flex items-start gap-2 text-main font-medium cursor-pointer select-none"
            >
              <input
                id="delete-confirm-premium-loss"
                type="checkbox"
                checked={confirmPremiumLoss}
                onChange={(e) => setConfirmPremiumLoss(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded border-theme-strong accent-[var(--color-danger)] cursor-pointer shrink-0"
              />
              <span>
                Tôi hiểu gói Premium sẽ mất vĩnh viễn và không hoàn tiền tự động.
              </span>
            </label>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {hasPassword ? (
            <div className="space-y-1.5">
              <label
                htmlFor="delete-account-password-input"
                className="block text-xs font-semibold text-main"
              >
                Mật khẩu hiện tại
              </label>
              <input
                id="delete-account-password-input"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Nhập mật khẩu để xác nhận"
                className="w-full h-11 rounded-full border border-theme bg-surface-input px-4 text-base sm:text-sm text-main placeholder:text-muted-theme focus:bg-surface focus:border-brand focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <label
                htmlFor="delete-account-phrase-input"
                className="block text-xs font-semibold text-main"
              >
                Nhập cụm từ xác nhận: <span className="font-bold">XOA TAI KHOAN</span>
              </label>
              <input
                id="delete-account-phrase-input"
                type="text"
                value={confirmPhrase}
                onChange={(e) => setConfirmPhrase(e.target.value)}
                placeholder="XOA TAI KHOAN"
                className="w-full h-11 rounded-full border border-theme bg-surface-input px-4 text-base sm:text-sm text-main placeholder:text-muted-theme focus:bg-surface focus:border-brand focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all"
              />
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-crimson-accent/40 bg-crimson-tint px-3 py-2 text-xs font-semibold text-crimson-text"
            >
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 px-5 rounded-full border border-theme bg-transparent hover:bg-surface-hover text-xs font-semibold text-main transition-colors cursor-pointer disabled:opacity-50"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-10 px-5 rounded-full bg-crimson-accent hover:opacity-90 text-[var(--color-primary-contrast)] text-xs font-bold inline-flex items-center gap-1.5 transition-opacity cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang xóa...</span>
                </>
              ) : (
                <span>Xóa vĩnh viễn tài khoản</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
