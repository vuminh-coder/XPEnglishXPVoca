"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import {
  AuthSplitShell,
  type AuthLang,
  type AuthShowcaseContent,
} from "@/features/auth/components/AuthSplitShell";
import { AuthSocialButtons } from "@/features/auth/components/AuthSocialButtons";
import { AUTH_CHROME_COPY, AUTH_SHARED_LABELS } from "@/features/auth/components/authCopy";
import {
  buildOAuthStartUrl,
  CLIENT_MAX_PASSWORD_LENGTH,
  mapOAuthErrorMessage,
  sanitizeClientRedirectPath,
  useClientLocationSearch,
} from "@/features/auth/lib/authHelpers";
import {
  BookOpen,
  Gamepad2,
  Bot,
  Trophy,
  User as UserIcon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  Check,
  X,
  Loader2,
} from "lucide-react";

const REGISTER_SHOWCASE: Record<AuthLang, AuthShowcaseContent> = {
  vi: {
    kicker: "Tham Gia Cộng Đồng Học Viên Thông Minh",
    heroTitleLead: "Tạo tài khoản miễn phí",
    heroTitleAccent: "Bắt đầu học ngay hôm nay",
    heroDesc:
      "Phương pháp Spaced Repetition khoa học kết hợp thi đấu PvP thời gian thực & gia sư AI kèm cặp 24/7.",
    features: [
      {
        title: "8,900+ Từ vựng",
        desc: "155 chủ đề chuẩn CEFR",
        icon: BookOpen,
        iconBg: "bg-brand-tint",
        iconColor: "text-brand-text",
      },
      {
        title: "Gamification & PvP",
        desc: "Đấu trí từ vựng 1v1",
        icon: Gamepad2,
        iconBg: "bg-amber-500/10 dark:bg-amber-500/15",
        iconColor: "text-amber-600 dark:text-amber-400",
      },
      {
        title: "AI Tutor 24/7",
        desc: "Sửa lỗi & phản hồi ngay",
        icon: Bot,
        iconBg: "bg-violet-500/10 dark:bg-violet-500/15",
        iconColor: "text-violet-600 dark:text-violet-400",
      },
      {
        title: "Bảng Xếp Hạng Tuần",
        desc: "Vinh danh & nhận huy hiệu",
        icon: Trophy,
        iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      },
    ],
  },
  en: {
    kicker: "Join Smart Vocabulary Learners",
    heroTitleLead: "Create a free account",
    heroTitleAccent: "Start learning English today",
    heroDesc:
      "Scientific Spaced Repetition paired with real-time PvP battles & a 24/7 AI language tutor.",
    features: [
      {
        title: "8,900+ Vocabulary",
        desc: "155 CEFR-aligned topics",
        icon: BookOpen,
        iconBg: "bg-brand-tint",
        iconColor: "text-brand-text",
      },
      {
        title: "Gamification & PvP",
        desc: "1v1 vocabulary battles",
        icon: Gamepad2,
        iconBg: "bg-amber-500/10 dark:bg-amber-500/15",
        iconColor: "text-amber-600 dark:text-amber-400",
      },
      {
        title: "AI Tutor 24/7",
        desc: "Instant error feedback",
        icon: Bot,
        iconBg: "bg-violet-500/10 dark:bg-violet-500/15",
        iconColor: "text-violet-600 dark:text-violet-400",
      },
      {
        title: "Weekly Leaderboard",
        desc: "Honors & achievement badges",
        icon: Trophy,
        iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      },
    ],
  },
};

const REGISTER_FORM_COPY = {
  vi: {
    formTitle: "Đăng Ký Tài Khoản",
    formSubtitle: "Tạo tài khoản học tập miễn phí chỉ trong 30 giây",
    googleBtn: "Đăng ký bằng Google",
    facebookBtn: "Đăng ký bằng Facebook",
    fullNameLabel: "Họ và tên",
    fullNamePlaceholder: "Nguyễn Văn A",
    clearNameAria: "Xóa họ tên",
    emailLabel: "Email",
    clearEmailAria: "Xóa email",
    passwordLabel: "Mật khẩu",
    passwordPlaceholder: "Tối thiểu 6 ký tự",
    hidePwdAria: "Ẩn mật khẩu",
    showPwdAria: "Hiện mật khẩu",
    confirmPwdLabel: "Xác nhận mật khẩu",
    confirmPwdPlaceholder: "Nhập lại mật khẩu phía trên",
    hideConfirmAria: "Ẩn mật khẩu xác nhận",
    showConfirmAria: "Hiện mật khẩu xác nhận",
    pwdMatch: "Khớp",
    pwdMismatch: "Chưa khớp",
    termsPrefix: "Tôi đồng ý với",
    termsLink: "Điều khoản dịch vụ",
    privacyLink: "Chính sách bảo mật",
    confirmOver16Label:
      "Tôi xác nhận mình từ 16 tuổi trở lên (hoặc đã có sự đồng ý của phụ huynh/người giám hộ).",
    submitIdle: "Đăng ký",
    submitLoading: "Đang tạo tài khoản...",
    hasAccount: "Đã có tài khoản?",
    loginHere: "Đăng nhập tại đây",
    strengthLabels: ["Rất yếu", "Yếu", "Trung bình", "Khá", "Mạnh"] as const,
    errors: {
      emptyName: "Vui lòng nhập Họ và tên.",
      invalidEmail: "Vui lòng nhập địa chỉ Email hợp lệ.",
      shortPassword: "Mật khẩu phải chứa ít nhất 6 ký tự.",
      longPassword: "Mật khẩu không được vượt quá 128 ký tự.",
      whitespacePassword: "Mật khẩu không được chỉ gồm khoảng trắng.",
      mismatchPassword: "Mật khẩu xác nhận không trùng khớp.",
      acceptTerms: "Vui lòng đồng ý với Điều khoản dịch vụ và Chính sách bảo mật.",
      confirmOver16: "Vui lòng xác nhận bạn từ 16 tuổi trở lên (hoặc có sự đồng ý của phụ huynh).",
      registerFailed: "Đăng ký thất bại. Email có thể đã được sử dụng.",
    },
  },
  en: {
    formTitle: "Create Account",
    formSubtitle: "Start your free learning journey in 30 seconds",
    googleBtn: "Sign up with Google",
    facebookBtn: "Sign up with Facebook",
    fullNameLabel: "Full name",
    fullNamePlaceholder: "Alex Nguyen",
    clearNameAria: "Clear full name",
    emailLabel: "Email",
    clearEmailAria: "Clear email",
    passwordLabel: "Password",
    passwordPlaceholder: "Minimum 6 characters",
    hidePwdAria: "Hide password",
    showPwdAria: "Show password",
    confirmPwdLabel: "Confirm password",
    confirmPwdPlaceholder: "Re-enter password above",
    hideConfirmAria: "Hide confirm password",
    showConfirmAria: "Show confirm password",
    pwdMatch: "Matches",
    pwdMismatch: "Mismatch",
    termsPrefix: "I agree to the",
    termsLink: "Terms of Service",
    privacyLink: "Privacy Policy",
    confirmOver16Label:
      "I confirm that I am 16 years of age or older (or have parental/guardian consent).",
    submitIdle: "Sign up",
    submitLoading: "Creating account...",
    hasAccount: "Already have an account?",
    loginHere: "Sign in here",
    strengthLabels: ["Very weak", "Weak", "Fair", "Good", "Strong"] as const,
    errors: {
      emptyName: "Please enter your full name.",
      invalidEmail: "Please enter a valid Email address.",
      shortPassword: "Password must be at least 6 characters.",
      longPassword: "Password must not exceed 128 characters.",
      whitespacePassword: "Password cannot consist solely of whitespace.",
      mismatchPassword: "Confirmation password does not match.",
      acceptTerms: "Please accept the Terms of Service and Privacy Policy.",
      confirmOver16: "Please confirm that you are at least 16 years old (or have guardian consent).",
      registerFailed: "Registration failed. This email may already be in use.",
    },
  },
} as const;

export default function RegisterPage() {
  const router = useRouter();
  const setUserPayload = useAuthStore((state) => state.setUserPayload);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [confirmOver16, setConfirmOver16] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [dismissedOAuthError, setDismissedOAuthError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [currentLang, setCurrentLang] = useState<AuthLang>("vi");
  const locationSearch = useClientLocationSearch();
  const urlParams = new URLSearchParams(locationSearch);
  const oauthErrorCode = dismissedOAuthError ? null : urlParams.get("error");
  const explicitRedirect = sanitizeClientRedirectPath(urlParams.get("redirect"), "") || null;
  const redirectTarget = sanitizeClientRedirectPath(explicitRedirect, "/onboarding");

  // Clear stuck loading state if restored from browser bfcache
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsLoading(false);
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const t = REGISTER_FORM_COPY[currentLang];
  const shared = AUTH_SHARED_LABELS[currentLang];
  const activeErrorMessage = errorMsg || mapOAuthErrorMessage(oauthErrorCode, currentLang);

  // Password Strength Calculation
  const getPasswordStrength = () => {
    if (!password) {
      return { score: 0, text: "", color: "bg-slate-200 dark:bg-slate-800", textColor: "" };
    }
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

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
  const isPasswordMatch = confirmPassword.length > 0 && password === confirmPassword;
  const isPasswordMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setDismissedOAuthError(true);

    if (!fullName.trim()) {
      setErrorMsg(t.errors.emptyName);
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg(t.errors.invalidEmail);
      return;
    }
    if (!password || password.trim().length === 0) {
      setErrorMsg(t.errors.whitespacePassword);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(t.errors.shortPassword);
      return;
    }
    if (password.length > CLIENT_MAX_PASSWORD_LENGTH) {
      setErrorMsg(t.errors.longPassword);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(t.errors.mismatchPassword);
      return;
    }
    if (!agreeTerms) {
      setErrorMsg(t.errors.acceptTerms);
      return;
    }
    if (!confirmOver16) {
      setErrorMsg(t.errors.confirmOver16);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password, confirmOver16: true }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || t.errors.registerFailed);
        setIsLoading(false);
        return;
      }

      setUserPayload(data.user);
      setIsLoading(false);
      router.push(redirectTarget);
    } catch {
      setErrorMsg(shared.networkError);
      setIsLoading(false);
    }
  };

  const handleKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setIsCapsLockOn(e.getModifierState("CapsLock"));
  };

  const handleGoogleAuth = () => {
    setIsLoading(true);
    window.location.href = buildOAuthStartUrl("google", explicitRedirect);
  };

  const handleFacebookAuth = () => {
    setIsLoading(true);
    window.location.href = buildOAuthStartUrl("facebook", explicitRedirect);
  };

  return (
    <AuthSplitShell
      lang={currentLang}
      onLangChange={setCurrentLang}
      chrome={AUTH_CHROME_COPY[currentLang]}
      showcase={REGISTER_SHOWCASE[currentLang]}
    >
      {/* Form Header */}
      <div className="mb-5 text-left">
        <h2 className="text-2xl sm:text-[1.75rem] font-black text-main tracking-tight font-display">
          {t.formTitle}
        </h2>
        <p className="text-xs sm:text-sm font-medium text-sub mt-1">
          {t.formSubtitle}
        </p>
      </div>

      {/* Error Banner */}
      {activeErrorMessage && (
        <div
          role="alert"
          className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/50 flex items-center justify-between gap-2 text-xs font-bold text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-1"
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{activeErrorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setDismissedOAuthError(true);
            }}
            className="p-1 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-lg transition-colors cursor-pointer shrink-0"
            aria-label={shared.dismissErrorAria}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Flat 2D OAuth Buttons + Hairline Separator */}
      <AuthSocialButtons
        googleLabel={t.googleBtn}
        facebookLabel={t.facebookBtn}
        orEmailLabel={shared.orEmail}
        disabled={isLoading}
        onGoogleClick={handleGoogleAuth}
        onFacebookClick={handleFacebookAuth}
      />

      {/* Register Form */}
      <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
        {/* Field 1: Full Name */}
        <div>
          <label
            htmlFor="register-fullname-input"
            className="block text-[0.6875rem] font-bold text-sub uppercase tracking-wider mb-1.5"
          >
            {t.fullNameLabel}
          </label>
          <div className="relative">
            <UserIcon className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-theme pointer-events-none" />
            <input
              id="register-fullname-input"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t.fullNamePlaceholder}
              autoComplete="name"
              className="w-full h-11 pl-10 pr-9 rounded-xl border border-theme bg-surface-input text-main placeholder:text-muted-theme text-base sm:text-sm font-medium focus:bg-surface focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none transition-colors"
              required
            />
            {fullName && (
              <button
                type="button"
                onClick={() => setFullName("")}
                aria-label={t.clearNameAria}
                className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-auto sm:h-auto sm:p-0.5 inline-flex items-center justify-center text-muted-theme hover:text-main rounded transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Field 2: Email */}
        <div>
          <label
            htmlFor="register-email-input"
            className="block text-[0.6875rem] font-bold text-sub uppercase tracking-wider mb-1.5"
          >
            {t.emailLabel}
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-theme pointer-events-none" />
            <input
              id="register-email-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@example.com"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full h-11 pl-10 pr-9 rounded-xl border border-theme bg-surface-input text-main placeholder:text-muted-theme text-base sm:text-sm font-medium focus:bg-surface focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none transition-colors"
              required
            />
            {email && (
              <button
                type="button"
                onClick={() => setEmail("")}
                aria-label={t.clearEmailAria}
                className="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-auto sm:h-auto sm:p-0.5 inline-flex items-center justify-center text-muted-theme hover:text-main rounded transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Field 3: Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="register-password-input"
              className="block text-[0.6875rem] font-bold text-sub uppercase tracking-wider"
            >
              {t.passwordLabel}
            </label>
            {password && (
              <span className={`text-[0.6875rem] font-bold ${strength.textColor} uppercase tracking-wider`}>
                {strength.text}
              </span>
            )}
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-theme pointer-events-none" />
            <input
              id="register-password-input"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyEvent}
              onKeyUp={handleKeyEvent}
              placeholder={t.passwordPlaceholder}
              autoComplete="new-password"
              className="w-full h-11 pl-10 pr-10 rounded-xl border border-theme bg-surface-input text-main placeholder:text-muted-theme text-base sm:text-sm font-medium focus:bg-surface focus:border-brand focus:ring-2 focus:ring-brand/15 focus:outline-none transition-colors"
              required
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? t.hidePwdAria : t.showPwdAria}
              className="absolute right-1 sm:right-3.5 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-auto sm:h-auto sm:p-0.5 inline-flex items-center justify-center text-muted-theme hover:text-main transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {password && (
            <div className="mt-2 animate-in fade-in duration-200">
              <div className="grid grid-cols-4 gap-1.5 h-1.5 w-full bg-canvas-subtle rounded-full overflow-hidden p-0.5">
                {[1, 2, 3, 4].map((seg) => (
                  <div
                    key={seg}
                    className={`h-full rounded-full transition-all duration-300 ${
                      strength.score >= seg ? strength.color : "bg-transparent"
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {isCapsLockOn && (
            <div className="mt-1.5 flex items-center gap-1.5 text-[0.6875rem] font-bold text-amber-600 dark:text-amber-400 animate-in fade-in">
              <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-mono text-[0.625rem]">
                ⇪
              </span>
              <span>{shared.capsLock}</span>
            </div>
          )}
        </div>

        {/* Field 4: Confirm Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="register-confirm-password-input"
              className="block text-[0.6875rem] font-bold text-sub uppercase tracking-wider"
            >
              {t.confirmPwdLabel}
            </label>
            {confirmPassword && (
              <span
                className={`text-[0.6875rem] font-bold uppercase tracking-wider flex items-center gap-1 ${
                  isPasswordMatch ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"
                }`}
              >
                {isPasswordMatch ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>{t.pwdMatch}</span>
                  </>
                ) : (
                  <span>{t.pwdMismatch}</span>
                )}
              </span>
            )}
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-theme pointer-events-none" />
            <input
              id="register-confirm-password-input"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onKeyDown={handleKeyEvent}
              onKeyUp={handleKeyEvent}
              placeholder={t.confirmPwdPlaceholder}
              autoComplete="new-password"
              className={`w-full h-11 pl-10 pr-10 rounded-xl border bg-surface-input text-main placeholder:text-muted-theme text-base sm:text-sm font-medium focus:bg-surface focus:ring-2 focus:outline-none transition-colors ${
                isPasswordMismatch
                  ? "border-rose-300 dark:border-rose-800 focus:border-rose-500 focus:ring-rose-500/20"
                  : isPasswordMatch
                  ? "border-emerald-300 dark:border-emerald-800 focus:border-emerald-500 focus:ring-emerald-500/20"
                  : "border-theme focus:border-brand focus:ring-brand/15"
              }`}
              required
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={showConfirmPassword ? t.hideConfirmAria : t.showConfirmAria}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-theme hover:text-main transition-colors p-0.5 cursor-pointer"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Terms of Service Row */}
        <div className="pt-0.5 flex items-start gap-2.5 select-none">
          <input
            id="register-agree-terms"
            type="checkbox"
            checked={agreeTerms}
            onChange={(e) => setAgreeTerms(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-theme-strong text-brand focus:ring-brand/20 focus:ring-2 accent-[var(--color-primary)] cursor-pointer shrink-0"
          />
          <label
            htmlFor="register-agree-terms"
            className="text-xs font-medium text-sub leading-relaxed cursor-pointer"
          >
            {t.termsPrefix}{" "}
            <Link
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-brand-text font-bold hover:underline"
            >
              {t.termsLink}
            </Link>{" "}
            &{" "}
            <Link
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-brand-text font-bold hover:underline"
            >
              {t.privacyLink}
            </Link>
          </label>
        </div>

        {/* Age >= 16 Confirmation Row */}
        <div className="flex items-start gap-2.5 select-none">
          <input
            id="register-confirm-over-16"
            type="checkbox"
            checked={confirmOver16}
            onChange={(e) => setConfirmOver16(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded border-theme-strong text-brand focus:ring-brand/20 focus:ring-2 accent-[var(--color-primary)] cursor-pointer shrink-0"
          />
          <label
            htmlFor="register-confirm-over-16"
            className="text-xs font-medium text-sub leading-relaxed cursor-pointer"
          >
            {t.confirmOver16Label}
          </label>
        </div>

        {/* Single Primary Tactile CTA Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-11 mt-1.5 bg-brand hover:bg-brand-hover text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand/35"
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

      {/* Switch to Login */}
      <div className="mt-5 text-center text-xs font-medium text-sub">
        {t.hasAccount}{" "}
        <Link
          href={
            explicitRedirect
              ? `/login?redirect=${encodeURIComponent(explicitRedirect)}`
              : "/login"
          }
          className="font-bold text-brand-text hover:underline ml-1"
        >
          {t.loginHere}
        </Link>
      </div>

      {/* Hairline Security Footnote */}
      <div className="mt-5 pt-4 border-t border-theme flex items-center justify-center gap-2 text-xs font-medium text-muted-theme pb-2 sm:pb-0">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        <span>{shared.securityNote}</span>
      </div>
    </AuthSplitShell>
  );
}
