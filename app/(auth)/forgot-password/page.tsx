"use client";
import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AuthSplitShell,
  type AuthLang,
  type AuthShowcaseContent,
} from "@/features/auth/components/AuthSplitShell";
import { AuthSplitSkeleton } from "@/features/auth/components/AuthSplitSkeleton";
import { AUTH_CHROME_COPY, AUTH_SHARED_LABELS } from "@/features/auth/components/authCopy";
import { CLIENT_MAX_PASSWORD_LENGTH } from "@/features/auth/lib/authHelpers";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Key,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";

const FORGOT_SHOWCASE: Record<AuthLang, AuthShowcaseContent> = {
  vi: {
    kicker: "Khôi Phục Tài Khoản Tự Động & An Toàn",
    heroTitleLead: "Khôi phục mật khẩu",
    heroTitleAccent: "nhanh & bảo mật",
    heroDesc:
      "Đừng lo lắng! XP English giúp bạn lấy lại quyền truy cập chỉ trong vài thao tác và bảo toàn trọn vẹn Streak cùng điểm số XP.",
    features: [
      {
        title: "Bảo mật chuẩn SSL",
        desc: "Mã khôi phục băm SHA-256 một lần",
        icon: ShieldCheck,
        iconBg: "bg-blue-50 dark:bg-blue-950/60",
        iconColor: "text-[#0059bb] dark:text-sky-400",
      },
      {
        title: "Khôi phục tức thì",
        desc: "Hiệu lực liên kết lên tới 60 phút",
        icon: KeyRound,
        iconBg: "bg-amber-50 dark:bg-amber-950/60",
        iconColor: "text-amber-600 dark:text-amber-400",
      },
      {
        title: "Bảo toàn tiến độ",
        desc: "Giữ nguyên Streak, Xu & Từ vựng",
        icon: RotateCcw,
        iconBg: "bg-emerald-50 dark:bg-emerald-950/60",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      },
      {
        title: "Tự động thu hồi phiên",
        desc: "Đăng xuất các phiên cũ khi đổi mật khẩu",
        icon: Headphones,
        iconBg: "bg-purple-50 dark:bg-purple-950/60",
        iconColor: "text-purple-600 dark:text-purple-400",
      },
    ],
    learnersCount: "50,000+",
    learnersDesc: "tài khoản được bảo vệ an toàn",
  },
  en: {
    kicker: "Secure Self-Service Account Recovery",
    heroTitleLead: "Recover your password",
    heroTitleAccent: "fast & safely",
    heroDesc:
      "No worries! Regain access to your XP English journey in moments while keeping every Streak day and XP milestone intact.",
    features: [
      {
        title: "Cryptographic Tokens",
        desc: "Single-use SHA-256 hashed reset links",
        icon: ShieldCheck,
        iconBg: "bg-blue-50 dark:bg-blue-950/60",
        iconColor: "text-[#0059bb] dark:text-sky-400",
      },
      {
        title: "Instant Recovery",
        desc: "Reset link valid for 60 minutes",
        icon: KeyRound,
        iconBg: "bg-amber-50 dark:bg-amber-950/60",
        iconColor: "text-amber-600 dark:text-amber-400",
      },
      {
        title: "Zero Data Loss",
        desc: "Preserves Streaks, Coins & Vocabulary",
        icon: RotateCcw,
        iconBg: "bg-emerald-50 dark:bg-emerald-950/60",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      },
      {
        title: "Session Revocation",
        desc: "Invalidates older sessions on reset",
        icon: Headphones,
        iconBg: "bg-purple-50 dark:bg-purple-950/60",
        iconColor: "text-purple-600 dark:text-purple-400",
      },
    ],
    learnersCount: "50,000+",
    learnersDesc: "protected learner accounts",
  },
};

const FORGOT_FORM_COPY = {
  vi: {
    requestTitle: "Quên mật khẩu",
    requestSubtitle: "Nhập email đã đăng ký để nhận hướng dẫn đặt lại mật khẩu.",
    emailLabel: "Email đã đăng ký",
    emailPlaceholder: "hocvien@example.com",
    sendIdle: "Gửi liên kết đặt lại mật khẩu",
    sendLoading: "Đang gửi yêu cầu...",
    haveCodeBtn: "Tôi đã có mã xác nhận",
    remembered: "Đã nhớ mật khẩu?",
    backToLogin: "Quay lại Đăng nhập",

    sentTitle: "Kiểm tra hộp thư của bạn",
    sentDescPrefix: "Nếu địa chỉ",
    sentDescSuffix:
      "tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra cả thư mục Spam.",
    enterCodeBtn: "Tôi đã có mã — Đặt lại mật khẩu",
    resendIdle: "Gửi lại email hướng dẫn",
    resendCooldown: "Gửi lại sau",
    resendLoading: "Đang gửi lại...",
    resendSuccess: "Đã gửi lại hướng dẫn đặt lại mật khẩu!",
    tryAnotherEmail: "Dùng địa chỉ email khác",

    resetTitle: "Đặt lại mật khẩu mới",
    resetSubtitle: "Nhập mã xác nhận từ email và thiết lập mật khẩu mới an toàn.",
    tokenLabel: "Mã xác nhận khôi phục",
    tokenPlaceholder: "Dán mã xác nhận từ email",
    newPwdLabel: "Mật khẩu mới",
    newPwdPlaceholder: "Tối thiểu 6 ký tự",
    confirmPwdLabel: "Xác nhận mật khẩu mới",
    confirmPwdPlaceholder: "Nhập lại mật khẩu mới",
    hidePwdAria: "Ẩn mật khẩu",
    showPwdAria: "Hiện mật khẩu",
    pwdMatch: "Khớp",
    pwdMismatch: "Chưa khớp",
    updateIdle: "Cập nhật mật khẩu mới",
    updateLoading: "Đang cập nhật mật khẩu...",
    requestAnotherBtn: "Gửi lại yêu cầu mới",
    resetSuccess: "Đặt lại mật khẩu thành công! Đang chuyển hướng đến trang đăng nhập...",
    strengthLabels: ["Rất yếu", "Yếu", "Trung bình", "Khá", "Mạnh"] as const,
    errors: {
      invalidEmail: "Vui lòng nhập địa chỉ Email hợp lệ.",
      requestFailed: "Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau.",
      emptyToken: "Vui lòng nhập mã xác nhận khôi phục.",
      shortPassword: "Mật khẩu mới cần tối thiểu 6 ký tự.",
      longPassword: "Mật khẩu không được vượt quá 128 ký tự.",
      whitespacePassword: "Mật khẩu không được chỉ gồm khoảng trắng.",
      mismatchPassword: "Mật khẩu xác nhận không trùng khớp.",
      resetFailed: "Đặt lại mật khẩu thất bại. Mã có thể đã hết hạn hoặc không hợp lệ.",
    },
  },
  en: {
    requestTitle: "Forgot Password",
    requestSubtitle: "Enter your registered email to receive password reset instructions.",
    emailLabel: "Registered Email",
    emailPlaceholder: "learner@example.com",
    sendIdle: "Send reset link",
    sendLoading: "Sending request...",
    haveCodeBtn: "I already have a verification code",
    remembered: "Remember your password?",
    backToLogin: "Back to Sign in",

    sentTitle: "Check your inbox",
    sentDescPrefix: "If",
    sentDescSuffix:
      "matches an account, reset instructions have been sent. Please check your Spam folder too.",
    enterCodeBtn: "I have a code — Reset password",
    resendIdle: "Resend instructions",
    resendCooldown: "Resend in",
    resendLoading: "Resending...",
    resendSuccess: "Password reset instructions have been resent!",
    tryAnotherEmail: "Try another email address",

    resetTitle: "Set a New Password",
    resetSubtitle: "Enter the verification code from your email and choose a strong password.",
    tokenLabel: "Verification token",
    tokenPlaceholder: "Paste reset code from email",
    newPwdLabel: "New password",
    newPwdPlaceholder: "Minimum 6 characters",
    confirmPwdLabel: "Confirm new password",
    confirmPwdPlaceholder: "Re-enter new password",
    hidePwdAria: "Hide password",
    showPwdAria: "Show password",
    pwdMatch: "Matches",
    pwdMismatch: "Mismatch",
    updateIdle: "Update new password",
    updateLoading: "Updating password...",
    requestAnotherBtn: "Request a new link",
    resetSuccess: "Password updated successfully! Redirecting to sign in...",
    strengthLabels: ["Very weak", "Weak", "Fair", "Good", "Strong"] as const,
    errors: {
      invalidEmail: "Please enter a valid Email address.",
      requestFailed: "Unable to send request right now. Please try again later.",
      emptyToken: "Please enter your verification token.",
      shortPassword: "New password must be at least 6 characters.",
      longPassword: "Password must not exceed 128 characters.",
      whitespacePassword: "Password cannot consist solely of whitespace.",
      mismatchPassword: "Confirmation password does not match.",
      resetFailed: "Password reset failed. The token may be invalid or expired.",
    },
  },
} as const;

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<AuthSplitSkeleton fieldCount={1} titleWidthClass="w-44" />}>
      <ForgotPasswordContent />
    </Suspense>
  );
}

function ForgotPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") || "";

  const [mode, setMode] = useState<"request" | "sent" | "reset">(
    initialToken ? "reset" : "request"
  );
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [currentLang, setCurrentLang] = useState<AuthLang>("vi");

  const t = FORGOT_FORM_COPY[currentLang];
  const shared = AUTH_SHARED_LABELS[currentLang];

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const getPasswordStrength = () => {
    if (!newPassword) {
      return { score: 0, text: "", color: "bg-slate-200 dark:bg-slate-800", textColor: "" };
    }
    let score = 0;
    if (newPassword.length >= 6) score += 1;
    if (newPassword.length >= 8) score += 1;
    if (/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword)) score += 1;
    if (/[0-9]/.test(newPassword) || /[^A-Za-z0-9]/.test(newPassword)) score += 1;

    switch (score) {
      case 1:
        return { score: 1, text: t.strengthLabels[1], color: "bg-rose-500", textColor: "text-rose-500" };
      case 2:
        return { score: 2, text: t.strengthLabels[2], color: "bg-amber-500", textColor: "text-amber-500" };
      case 3:
        return { score: 3, text: t.strengthLabels[3], color: "bg-sky-500", textColor: "text-sky-500" };
      case 4:
        return { score: 4, text: t.strengthLabels[4], color: "bg-emerald-500", textColor: "text-emerald-500" };
      default:
        return { score: 0, text: t.strengthLabels[0], color: "bg-rose-400", textColor: "text-rose-400" };
    }
  };

  const strength = getPasswordStrength();
  const isPasswordMatch = confirmPassword.length > 0 && newPassword === confirmPassword;
  const isPasswordMismatch = confirmPassword.length > 0 && newPassword !== confirmPassword;

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@") || !trimmedEmail.includes(".")) {
      setErrorMsg(t.errors.invalidEmail);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || t.errors.requestFailed);
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setMode("sent");
      setResendCooldown(60);
    } catch {
      setErrorMsg(shared.networkError);
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return;
    setIsLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || t.errors.requestFailed);
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setResendCooldown(60);
      setSuccessMsg(t.resendSuccess);
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch {
      setErrorMsg(shared.networkError);
      setIsLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!token.trim()) {
      setErrorMsg(t.errors.emptyToken);
      return;
    }
    if (newPassword.trim().length === 0) {
      setErrorMsg(t.errors.whitespacePassword);
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg(t.errors.shortPassword);
      return;
    }
    if (newPassword.length > CLIENT_MAX_PASSWORD_LENGTH) {
      setErrorMsg(t.errors.longPassword);
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg(t.errors.mismatchPassword);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim(), newPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || t.errors.resetFailed);
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      setSuccessMsg(t.resetSuccess);
      setTimeout(() => {
        router.push("/login");
      }, 1600);
    } catch {
      setErrorMsg(shared.networkError);
      setIsLoading(false);
    }
  };

  const handleKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setIsCapsLockOn(e.getModifierState("CapsLock"));
  };

  const headingTitle =
    mode === "request" ? t.requestTitle : mode === "sent" ? t.sentTitle : t.resetTitle;

  const headingSubtitle =
    mode === "request" ? t.requestSubtitle : mode === "reset" ? t.resetSubtitle : "";

  return (
    <AuthSplitShell
      lang={currentLang}
      onLangChange={setCurrentLang}
      chrome={AUTH_CHROME_COPY[currentLang]}
      showcase={FORGOT_SHOWCASE[currentLang]}
    >
      {/* Form Header */}
      <div className="mb-5 text-left">
        <h2 className="text-2xl sm:text-[28px] font-black text-slate-900 dark:text-white tracking-tight font-display">
          {headingTitle}
        </h2>
        {headingSubtitle && (
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
            {headingSubtitle}
          </p>
        )}
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/50 flex items-center justify-between gap-2 text-xs font-bold text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-1"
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

      {/* Success Banner */}
      {successMsg && (
        <div
          role="status"
          className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/50 flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* MODE 1: Request Reset Email */}
      {mode === "request" && (
        <form onSubmit={handleRequestSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="forgot-email-input"
              className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5"
            >
              {t.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                id="forgot-email-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
                autoComplete="email"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0d1016] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-base sm:text-sm font-medium focus:border-[#0059bb] focus:ring-2 focus:ring-[#0059bb]/15 focus:outline-none transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 bg-[#0059bb] hover:bg-[#004696] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0059bb]/35"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.sendLoading}</span>
              </div>
            ) : (
              <>
                <span>{t.sendIdle}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => {
                setErrorMsg("");
                setMode("reset");
              }}
              className="text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline cursor-pointer"
            >
              {t.haveCodeBtn}
            </button>
          </div>
        </form>
      )}

      {/* MODE 2: Email Dispatched Confirmation */}
      {mode === "sent" && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/50 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {t.sentDescPrefix}{" "}
            <span className="font-bold text-slate-900 dark:text-white break-all">{email.trim()}</span>{" "}
            {t.sentDescSuffix}
          </div>

          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setMode("reset");
            }}
            className="w-full h-11 bg-[#0059bb] hover:bg-[#004696] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>{t.enterCodeBtn}</span>
          </button>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0 || isLoading}
              className="text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
            >
              {isLoading
                ? t.resendLoading
                : resendCooldown > 0
                  ? `${t.resendCooldown} ${resendCooldown}s`
                  : t.resendIdle}
            </button>

            <button
              type="button"
              onClick={() => {
                setErrorMsg("");
                setMode("request");
              }}
              className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              {t.tryAnotherEmail}
            </button>
          </div>
        </div>
      )}

      {/* MODE 3: Enter Token & New Password */}
      {mode === "reset" && (
        <form onSubmit={handleResetSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="forgot-token-input"
              className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5"
            >
              {t.tokenLabel}
            </label>
            <div className="relative">
              <Key className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                id="forgot-token-input"
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder={t.tokenPlaceholder}
                autoComplete="one-time-code"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0d1016] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-base sm:text-sm font-medium focus:border-[#0059bb] focus:ring-2 focus:ring-[#0059bb]/15 focus:outline-none transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label
                htmlFor="forgot-newpwd-input"
                className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
              >
                {t.newPwdLabel}
              </label>
              {isCapsLockOn && (
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                  {shared.capsLock}
                </span>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                id="forgot-newpwd-input"
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                onKeyDown={handleKeyEvent}
                onKeyUp={handleKeyEvent}
                placeholder={t.newPwdPlaceholder}
                autoComplete="new-password"
                className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0d1016] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-base sm:text-sm font-medium focus:border-[#0059bb] focus:ring-2 focus:ring-[#0059bb]/15 focus:outline-none transition-colors"
                required
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? t.hidePwdAria : t.showPwdAria}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {newPassword.length > 0 && (
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 flex gap-1 h-1.5 rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-full flex-1 rounded-full transition-colors duration-300 ${
                        step <= strength.score
                          ? strength.color
                          : "bg-slate-200 dark:bg-slate-800"
                      }`}
                    />
                  ))}
                </div>
                <span className={`text-[10px] font-bold ${strength.textColor} w-20 text-right shrink-0`}>
                  {strength.text}
                </span>
              </div>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label
                htmlFor="forgot-confirmpwd-input"
                className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
              >
                {t.confirmPwdLabel}
              </label>
              {isPasswordMatch && (
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check className="w-3 h-3" strokeWidth={3} />
                  {t.pwdMatch}
                </span>
              )}
              {isPasswordMismatch && (
                <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                  <X className="w-3 h-3" strokeWidth={3} />
                  {t.pwdMismatch}
                </span>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                id="forgot-confirmpwd-input"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={handleKeyEvent}
                onKeyUp={handleKeyEvent}
                placeholder={t.confirmPwdPlaceholder}
                autoComplete="new-password"
                className={`w-full h-11 pl-10 pr-10 rounded-xl border bg-white dark:bg-[#0d1016] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-base sm:text-sm font-medium focus:ring-2 focus:outline-none transition-colors ${
                  isPasswordMismatch
                    ? "border-rose-300 dark:border-rose-800 focus:border-rose-500 focus:ring-rose-500/15"
                    : isPasswordMatch
                      ? "border-emerald-300 dark:border-emerald-800 focus:border-emerald-500 focus:ring-emerald-500/15"
                      : "border-slate-200/90 dark:border-slate-800 focus:border-[#0059bb] focus:ring-[#0059bb]/15"
                }`}
                required
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? t.hidePwdAria : t.showPwdAria}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-11 mt-1.5 bg-[#0059bb] hover:bg-[#004696] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0059bb]/35"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t.updateLoading}</span>
              </div>
            ) : (
              <>
                <span>{t.updateIdle}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={() => {
                setErrorMsg("");
                setMode("request");
              }}
              className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.requestAnotherBtn}</span>
            </button>
          </div>
        </form>
      )}

      {/* Back to Login */}
      <div className="mt-5 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        {t.remembered}{" "}
        <Link
          href="/login"
          className="font-bold text-[#0059bb] dark:text-sky-400 hover:underline ml-1"
        >
          {t.backToLogin}
        </Link>
      </div>

      {/* Hairline Security Footnote */}
      <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800/75 flex items-center justify-center gap-2 text-[11px] font-medium text-slate-400 dark:text-slate-500 pb-2 sm:pb-0">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        <span>{shared.securityNote}</span>
      </div>
    </AuthSplitShell>
  );
}
