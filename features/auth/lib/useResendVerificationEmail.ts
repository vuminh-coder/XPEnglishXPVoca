"use client";

import { useCallback, useEffect, useState } from "react";
import { useUserStore } from "@/stores/userStore";

interface UseResendVerificationOptions {
  fallbackSuccessMessage?: string;
  fallbackErrorMessage?: string;
  networkErrorMessage?: string;
}

/**
 * Shared client hook for dispatching verification email resends with 60s cooldown
 * and syncing `alreadyVerified` server confirmations back into userStore.
 */
export function useResendVerificationEmail(options?: UseResendVerificationOptions) {
  const user = useUserStore((s) => s.user);
  const setUserPayload = useUserStore((s) => s.setUserPayload);

  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const resetFeedback = useCallback(() => {
    setStatusMessage(null);
    setErrorMessage(null);
  }, []);

  const resend = useCallback(async () => {
    if (resending || cooldown > 0) return;
    setErrorMessage(null);
    setStatusMessage(null);
    setResending(true);

    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const json = await res.json().catch(() => null);
      setResending(false);

      if (!res.ok || !json?.success) {
        setErrorMessage(
          json?.error ||
            options?.fallbackErrorMessage ||
            "Không thể gửi lại email xác minh lúc này. Vui lòng thử lại sau."
        );
        return;
      }

      if (json.alreadyVerified) {
        const verifiedAt = json.emailVerifiedAt || new Date().toISOString();
        const currentUser = useUserStore.getState().user ?? user;
        if (currentUser) {
          setUserPayload({
            ...currentUser,
            emailVerifiedAt: verifiedAt,
          });
        }
        setStatusMessage(
          json.message || "Email tài khoản của bạn đã được xác minh trước đó."
        );
        return;
      }

      setCooldown(60);
      setStatusMessage(
        json.message ||
          options?.fallbackSuccessMessage ||
          "Đã gửi email xác minh mới. Vui lòng kiểm tra hộp thư đến."
      );
    } catch {
      setResending(false);
      setErrorMessage(
        options?.networkErrorMessage || "Không thể kết nối máy chủ. Vui lòng thử lại sau."
      );
    }
  }, [
    resending,
    cooldown,
    user,
    setUserPayload,
    options?.fallbackErrorMessage,
    options?.fallbackSuccessMessage,
    options?.networkErrorMessage,
  ]);

  return {
    resending,
    cooldown,
    statusMessage,
    errorMessage,
    resend,
    resetFeedback,
  };
}
