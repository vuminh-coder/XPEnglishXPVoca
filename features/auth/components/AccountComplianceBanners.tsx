"use client";

import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useUserStore } from "@/stores/userStore";

export function AccountComplianceBanners() {
  const user = useUserStore((s) => s.user);
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const hasCheckedSession = useUserStore((s) => s.hasCheckedSession);
  const confirmAge = useUserStore((s) => s.confirmAge);

  const [dismissedAgePrompt, setDismissedAgePrompt] = useState(false);
  const [confirmingAge, setConfirmingAge] = useState(false);
  const [ageError, setAgeError] = useState<string | null>(null);

  if (!hasCheckedSession || !isAuthenticated || !user) {
    return null;
  }

  const needsAgeConfirmation = !user.ageConfirmedAt && !dismissedAgePrompt;
  if (!needsAgeConfirmation) {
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

  return (
    <div className="px-4 sm:px-6 pt-3 pb-1 space-y-2 max-w-6xl mx-auto">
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
    </div>
  );
}
