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
import { useUserStore } from "@/stores/userStore";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  MailCheck,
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
        iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      },
      {
        title: "Hiệu lực 24 giờ",
        desc: "Dễ dàng gửi lại liên kết mới bất kỳ lúc nào",
        icon: KeyRound,
        iconBg: "bg-amber-500/10 dark:bg-amber-500/15",
        iconColor: "text-amber-600 dark:text-amber-400",
      },
      {
        title: "Bảo vệ tài khoản",
        desc: "Bắt buộc trước khi thay đổi email đăng nhập của bạn",
        icon: MailCheck,
        iconBg: "bg-violet-500/10 dark:bg-violet-500/15",
        iconColor: "text-violet-600 dark:text-violet-400",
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
        iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      },
      {
        title: "24-Hour Validity",
        desc: "Request a fresh link anytime from your dashboard",
        icon: KeyRound,
        iconBg: "bg-amber-500/10 dark:bg-amber-500/15",
        iconColor: "text-amber-600 dark:text-amber-400",
      },
      {
        title: "Account Protection",
        desc: "Required before updating your login email address",
        icon: MailCheck,
        iconBg: "bg-violet-500/10 dark:bg-violet-500/15",
        iconColor: "text-violet-600 dark:text-violet-400",
      },
    ],
  },
};

const VERIFY_COPY = {
  vi: {
    title: "Xác Minh Email",
    subtitle: "Nhập mã xác minh từ hộp thư hoặc tự động xác thực qua liên kết.",
    tokenLabel: "Mã xác minh (Token)",
    tokenPlaceholder: "Dán mã xác minh email tại đây...",
    submitIdle: "Xác minh email",
    submitLoading: "Đang xác minh...",
    missingToken: "Vui lòng nhập mã xác minh email.",
    verifySuccess: "Email của bạn đã được xác minh thành công!",
    verifyFailed: "Mã xác minh không hợp lệ hoặc đã hết hạn.",
    continueDashboard: "Vào trang học tập",
    goToLogin: "Đăng nhập tài khoản",
  },
  en: {
    title: "Verify Your Email",
    subtitle: "Verify automatically via email link or paste your verification token below.",
    tokenLabel: "Verification token",
    tokenPlaceholder: "Paste your email verification token...",
    submitIdle: "Verify email",
    submitLoading: "Verifying...",
    missingToken: "Please enter your email verification token.",
    verifySuccess: "Your email address has been verified successfully!",
    verifyFailed: "Verification token is invalid or has expired.",
    continueDashboard: "Continue to dashboard",
    goToLogin: "Sign in to your account",
  },
} as const;

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<AuthSplitSkeleton fieldCount={1} titleWidthClass="w-44" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token")?.trim() || "";

  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const user = useUserStore((s) => s.user);
  const setUserPayload = useUserStore((s) => s.setUserPayload);

  const [token, setToken] = useState(initialToken);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [currentLang, setCurrentLang] = useState<AuthLang>("vi");
  const autoSubmittedTokenRef = useRef<string | null>(null);

  const t = VERIFY_COPY[currentLang];
  const shared = AUTH_SHARED_LABELS[currentLang];

  const submitVerification = useCallback(
    async (rawToken: string) => {
      const cleaned = rawToken.trim();
      setErrorMsg("");
      setSuccessMsg("");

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
    [setUserPayload, shared.networkError, t.missingToken, t.verifyFailed, t.verifySuccess]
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

  return (
    <AuthSplitShell
      lang={currentLang}
      onLangChange={setCurrentLang}
      chrome={AUTH_CHROME_COPY[currentLang]}
      showcase={VERIFY_SHOWCASE[currentLang]}
    >
      <div className="mb-5 text-left">
        <h2 className="text-2xl sm:text-[1.75rem] font-black text-main tracking-tight font-display">
          {t.title}
        </h2>
        <p className="text-xs sm:text-sm font-medium text-sub mt-1">{t.subtitle}</p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/50 flex items-center justify-between gap-2 text-xs font-bold text-rose-600 dark:text-rose-400"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg("")}
            className="p-1 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-lg transition-colors cursor-pointer shrink-0"
            aria-label={shared.dismissErrorAria}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/50 space-y-3"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <Link
            href={isAuthenticated && user ? "/dashboard" : "/login"}
            className="w-full h-10 bg-brand hover:bg-brand-hover text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors"
          >
            <span>{isAuthenticated && user ? t.continueDashboard : t.goToLogin}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {!successMsg && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="verify-email-token-input"
              className="block text-[0.6875rem] font-bold text-sub uppercase tracking-wider mb-1.5"
            >
              {t.tokenLabel}
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-theme pointer-events-none" />
              <input
                id="verify-email-token-input"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder={t.tokenPlaceholder}
                autoComplete="one-time-code"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-theme bg-surface-input text-main placeholder:text-muted-theme text-base sm:text-sm font-medium focus:bg-surface focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand/35"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.submitLoading}</span>
              </div>
            ) : (
              <>
                <span>{t.submitIdle}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}

      <div className="mt-5 text-center text-xs font-medium text-sub">
        <Link
          href={isAuthenticated && user ? "/dashboard" : "/login"}
          className="font-bold text-brand-text hover:underline"
        >
          {isAuthenticated && user ? t.continueDashboard : t.goToLogin}
        </Link>
      </div>

      <div className="mt-5 pt-4 border-t border-theme flex items-center justify-center gap-2 text-xs font-medium text-muted-theme pb-2 sm:pb-0">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        <span>{shared.securityNote}</span>
      </div>
    </AuthSplitShell>
  );
}
