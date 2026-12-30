"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AuthSplitShell,
  type AuthLang,
  type AuthShowcaseContent,
} from "@/features/auth/components/AuthSplitShell";
import { AuthSplitSkeleton } from "@/features/auth/components/AuthSplitSkeleton";
import { AUTH_CHROME_COPY, AUTH_SHARED_LABELS } from "@/features/auth/components/authCopy";
import { useResendVerificationEmail } from "@/features/auth/lib/useResendVerificationEmail";
import { isSyntheticOAuthEmail } from "@/infrastructure/auth/emailVerificationClient";
import { useUserStore } from "@/stores/userStore";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

const VERIFY_SHOWCASE: Record<AuthLang, AuthShowcaseContent> = {
  vi: {
    kicker: "Xác Minh Địa Chỉ Email Tài Khoản",
    heroTitleLead: "Bảo vệ tài khoản",
    heroTitleAccent: "an toàn & minh bạch",
    heroDesc:
      "Hoàn tất xác minh email để bảo vệ tài khoản, thay đổi email đăng nhập an toàn và khôi phục quyền truy cập XP English của bạn.",
    features: [
      {
        title: "Học tập tức thì",
        desc: "Không chặn tiến độ học và Streak hàng ngày",
        icon: Sparkles,
        iconBg: "bg-brand-tint",
        iconColor: "text-brand-text",
      },
      {
        title: "Token dùng một lần",
        desc: "Băm SHA-256 và tự động hủy sau khi xác minh",
        icon: ShieldCheck,
        iconBg: "bg-emerald-tint",
        iconColor: "text-emerald-text",
      },
      {
        title: "Hiệu lực 24 giờ",
        desc: "Dễ dàng gửi lại liên kết mới bất kỳ lúc nào",
        icon: KeyRound,
        iconBg: "bg-amber-tint",
        iconColor: "text-amber-text",
      },
      {
        title: "Bảo vệ khi nâng cấp",
        desc: "Chỉ yêu cầu xác minh email khi nâng cấp Premium hoặc đổi email đăng nhập",
        icon: MailCheck,
        iconBg: "bg-brand-tint",
        iconColor: "text-brand-text",
      },
    ],
  },
  en: {
    kicker: "Account Email Verification",
    heroTitleLead: "Verify your email",
    heroTitleAccent: "fast & securely",
    heroDesc:
      "Confirm your email address to protect your account, verify login email updates, and keep recovery options secure on XP English.",
    features: [
      {
        title: "Instant Learning",
        desc: "Never blocks your daily lessons or streaks",
        icon: Sparkles,
        iconBg: "bg-brand-tint",
        iconColor: "text-brand-text",
      },
      {
        title: "Single-Use Tokens",
        desc: "SHA-256 hashed and burned immediately after verification",
        icon: ShieldCheck,
        iconBg: "bg-emerald-tint",
        iconColor: "text-emerald-text",
      },
      {
        title: "24-Hour Validity",
        desc: "Request a fresh link anytime from your dashboard",
        icon: KeyRound,
        iconBg: "bg-amber-tint",
        iconColor: "text-amber-text",
      },
      {
        title: "Upgrade Protection",
        desc: "Required only when upgrading to Premium or changing your login email",
        icon: MailCheck,
        iconBg: "bg-brand-tint",
        iconColor: "text-brand-text",
      },
    ],
  },
};

const VERIFY_COPY = {
  vi: {
    title: "Xác minh email",
    subtitle: "Nhập mã xác minh từ hộp thư hoặc tự động xác thực qua liên kết.",
    accountEmailPrefix: "Tài khoản:",
    tokenLabel: "Mã xác minh (Token)",
    tokenPlaceholder: "Dán mã xác minh email tại đây...",
    clearTokenAria: "Xóa mã xác minh",
    submitIdle: "Xác minh email",
    submitLoading: "Đang xác minh...",
    autoVerifying: "Đang kiểm tra mã xác minh từ liên kết...",
    missingToken: "Vui lòng nhập mã xác minh email.",
    verifySuccess: "Email của bạn đã được xác minh thành công!",
    alreadyVerifiedMsg: "Địa chỉ email tài khoản này đã được xác minh.",
    verifyFailed: "Mã xác minh không hợp lệ hoặc đã hết hạn.",
    resendIdle: "Gửi lại email xác minh",
    resendLoading: "Đang gửi...",
    resendCooldown: "Gửi lại sau",
    resendHint: "Liên kết hết hạn hoặc chưa thấy email?",
    continueDashboard: "Vào trang học tập",
    continueCheckout: "Quay lại nâng cấp Premium",
    goToSettings: "Cài đặt tài khoản",
    goToLogin: "Đăng nhập tài khoản",
  },
  en: {
    title: "Verify your email",
    subtitle: "Verify automatically via email link or paste your verification token below.",
    accountEmailPrefix: "Account:",
    tokenLabel: "Verification token",
    tokenPlaceholder: "Paste your email verification token...",
    clearTokenAria: "Clear verification token",
    submitIdle: "Verify email",
    submitLoading: "Verifying...",
    autoVerifying: "Verifying your email link...",
    missingToken: "Please enter your email verification token.",
    verifySuccess: "Your email address has been verified successfully!",
    alreadyVerifiedMsg: "Your account email address is already verified.",
    verifyFailed: "Verification token is invalid or has expired.",
    resendIdle: "Resend verification email",
    resendLoading: "Sending...",
    resendCooldown: "Resend in",
    resendHint: "Link expired or didn't receive the email?",
    continueDashboard: "Continue to dashboard",
    continueCheckout: "Back to Premium upgrade",
    goToSettings: "Account settings",
    goToLogin: "Sign in to your account",
  },
} as const;

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<AuthSplitSkeleton variant="verify-email" titleWidthClass="w-44" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token")?.trim() || "";
  const rawRedirect = searchParams.get("redirect")?.trim() || "";
  const safeRedirect =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : null;

  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const hasCheckedSession = useUserStore((s) => s.hasCheckedSession);
  const user = useUserStore((s) => s.user);
  const setUserPayload = useUserStore((s) => s.setUserPayload);
  const checkSession = useUserStore((s) => s.checkSession);

  const [token, setToken] = useState(initialToken);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [currentLang, setCurrentLang] = useState<AuthLang>("vi");
  const autoSubmittedTokenRef = useRef<string | null>(null);

  const t = VERIFY_COPY[currentLang];
  const shared = AUTH_SHARED_LABELS[currentLang];

  const {
    resending,
    cooldown,
    statusMessage: resendStatusMsg,
    errorMessage: resendErrorMsg,
    resend,
    resetFeedback: resetResendFeedback,
  } = useResendVerificationEmail({
    networkErrorMessage: shared.networkError,
  });

  useEffect(() => {
    if (!hasCheckedSession) {
      void checkSession();
    }
  }, [hasCheckedSession, checkSession]);

  const submitVerification = useCallback(
    async (rawToken: string) => {
      const cleaned = rawToken.trim();
      setErrorMsg("");
      setSuccessMsg("");
      resetResendFeedback();

      if (!cleaned) {
        setErrorMsg(t.missingToken);
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token: cleaned }),
        });
        const data = await res.json().catch(() => null);

        if (!res.ok || !data?.success) {
          setErrorMsg(data?.error || t.verifyFailed);
          setIsLoading(false);
          return;
        }

        const verifiedAt = data.emailVerifiedAt || new Date().toISOString();
        const currentUser = useUserStore.getState().user;
        if (currentUser && useUserStore.getState().isAuthenticated) {
          setUserPayload({
            ...currentUser,
            emailVerifiedAt: verifiedAt,
          });
        }

        setSuccessMsg(data?.message || t.verifySuccess);
        setIsLoading(false);
      } catch {
        setErrorMsg(shared.networkError);
        setIsLoading(false);
      }
    },
    [
      setUserPayload,
      resetResendFeedback,
      shared.networkError,
      t.missingToken,
      t.verifyFailed,
      t.verifySuccess,
    ]
  );

  useEffect(() => {
    if (!initialToken || autoSubmittedTokenRef.current === initialToken) return;
    autoSubmittedTokenRef.current = initialToken;
    void submitVerification(initialToken);
  }, [initialToken, submitVerification]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitVerification(token);
  };

  const hasNonSyntheticEmail = Boolean(user?.email && !isSyntheticOAuthEmail(user.email));
  const isAuthenticatedUnverified = Boolean(
    isAuthenticated && user && !user.emailVerifiedAt && hasNonSyntheticEmail
  );
  const isAlreadyVerifiedSession = Boolean(
    isAuthenticated &&
      user?.emailVerifiedAt &&
      hasNonSyntheticEmail &&
      !errorMsg &&
      !successMsg &&
      !isLoading
  );

  const activeError = errorMsg || resendErrorMsg;
  const activeSuccess = successMsg || (isAlreadyVerifiedSession ? t.alreadyVerifiedMsg : "");
  const postVerifyHref = isAuthenticated && user ? safeRedirect || "/dashboard" : "/login";
  const postVerifyLabel =
    isAuthenticated && user
      ? safeRedirect?.startsWith("/premium")
        ? t.continueCheckout
        : t.continueDashboard
      : t.goToLogin;

  return (
    <AuthSplitShell
      lang={currentLang}
      onLangChange={setCurrentLang}
      chrome={AUTH_CHROME_COPY[currentLang]}
      showcase={VERIFY_SHOWCASE[currentLang]}
    >
      <div className="mb-5 text-left space-y-1">
        <h2 className="text-2xl sm:text-[1.75rem] font-black text-main tracking-tight font-display">
          {t.title}
        </h2>
        <p className="text-xs sm:text-sm font-medium text-sub">{t.subtitle}</p>
        {isAuthenticated && hasNonSyntheticEmail && (
          <p className="text-xs font-medium text-sub pt-0.5 truncate">
            {t.accountEmailPrefix}{" "}
            <strong className="font-semibold text-main">{user?.email}</strong>
          </p>
        )}
      </div>

      {isLoading && initialToken && !activeError && !activeSuccess && (
        <div
          role="status"
          className="mb-4 px-4 py-3 rounded-2xl border border-theme bg-canvas-subtle flex items-center gap-2.5 text-xs font-semibold text-main"
        >
          <Loader2 className="w-4 h-4 animate-spin text-brand-text shrink-0" aria-hidden="true" />
          <span>{t.autoVerifying}</span>
        </div>
      )}

      {activeError && (
        <div
          role="alert"
          className="mb-4 px-3.5 py-2.5 rounded-2xl bg-crimson-tint border border-crimson-accent/30 flex items-center justify-between gap-2 text-xs font-semibold text-crimson-text"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{activeError}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              resetResendFeedback();
            }}
            className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors cursor-pointer shrink-0"
            aria-label={shared.dismissErrorAria}
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {resendStatusMsg && !activeSuccess && (
        <div
          role="status"
          className="mb-4 px-3.5 py-2.5 rounded-2xl bg-emerald-tint border border-emerald-accent/30 flex items-center gap-2 text-xs font-semibold text-emerald-text"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{resendStatusMsg}</span>
        </div>
      )}

      {activeSuccess && (
        <div
          role="status"
          className="mb-4 p-4 rounded-2xl bg-emerald-tint border border-emerald-accent/30 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-text">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{activeSuccess}</span>
          </div>
          <Link
            href={postVerifyHref}
            className="w-full h-11 sm:h-10 bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold rounded-full text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <span>{postVerifyLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      )}

      {!activeSuccess && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="verify-email-token-input"
              className="block text-xs font-semibold text-sub"
            >
              {t.tokenLabel}
            </label>
            <div className="relative">
              <KeyRound
                className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-theme pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="verify-email-token-input"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder={t.tokenPlaceholder}
                autoComplete="one-time-code"
                className="w-full h-11 sm:h-10 pl-10 pr-10 rounded-full border border-theme bg-surface-input text-main placeholder:text-muted-theme text-base sm:text-sm font-normal focus:bg-surface focus:border-brand focus:ring-2 focus:ring-[var(--color-primary-ring)] focus:outline-none transition-all"
                required
              />
              {token && (
                <button
                  type="button"
                  onClick={() => setToken("")}
                  aria-label={t.clearTokenAria}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center rounded-full text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 sm:h-10 bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold rounded-full text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-ring)] active:scale-[0.99]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{t.submitLoading}</span>
              </>
            ) : (
              <>
                <span>{t.submitIdle}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </button>

          {isAuthenticatedUnverified && (
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-sub">{t.resendHint}</span>
              <button
                type="button"
                onClick={() => void resend()}
                disabled={resending || cooldown > 0}
                className="h-9 sm:h-8 px-3.5 rounded-full border border-theme hover:border-brand/50 bg-transparent hover:bg-brand-tint text-brand-text font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>
                  {resending
                    ? t.resendLoading
                    : cooldown > 0
                      ? `${t.resendCooldown} (${cooldown}s)`
                      : t.resendIdle}
                </span>
              </button>
            </div>
          )}
        </form>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-sub">
        {!activeSuccess && (
          <Link
            href={isAuthenticated && user ? "/dashboard" : "/login"}
            className="font-semibold text-brand-text hover:underline"
          >
            {isAuthenticated && user ? t.continueDashboard : t.goToLogin}
          </Link>
        )}
        {isAuthenticated && user && (
          <Link
            href="/settings"
            className="font-semibold text-sub hover:text-main hover:underline"
          >
            {t.goToSettings}
          </Link>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-theme flex items-center justify-center gap-2 text-xs font-medium text-muted-theme pb-2 sm:pb-0">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-text shrink-0" aria-hidden="true" />
        <span>{shared.securityNote}</span>
      </div>
    </AuthSplitShell>
  );
}
