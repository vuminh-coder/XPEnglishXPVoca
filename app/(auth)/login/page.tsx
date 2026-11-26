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
  mapOAuthErrorMessage,
  sanitizeClientRedirectPath,
  useClientLocationSearch,
} from "@/features/auth/lib/authHelpers";
import {
  BookOpen,
  Gamepad2,
  Bot,
  Headphones,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  X,
  Loader2,
} from "lucide-react";

const LOGIN_SHOWCASE: Record<AuthLang, AuthShowcaseContent> = {
  vi: {
    kicker: "Nền Tảng Học Từ Vựng Thông Minh",
    heroTitleLead: "Chào mừng bạn quay lại",
    heroTitleAccent: "Chinh phục tiếng Anh mỗi ngày",
    heroDesc:
      "Phương pháp Spaced Repetition khoa học kết hợp thi đấu PvP thời gian thực & gia sư AI kèm cặp 24/7.",
    features: [
      {
        title: "8,900+ Từ vựng",
        desc: "155 chủ đề chuẩn",
        icon: BookOpen,
        iconBg: "bg-blue-500/10 dark:bg-sky-500/15",
        iconColor: "text-[#0059bb] dark:text-sky-400",
      },
      {
        title: "Gamification & PvP",
        desc: "Thi đấu thời gian thực",
        icon: Gamepad2,
        iconBg: "bg-amber-500/10 dark:bg-amber-500/15",
        iconColor: "text-amber-600 dark:text-amber-400",
      },
      {
        title: "AI Tutor 24/7",
        desc: "Sửa lỗi & chấm bài",
        icon: Bot,
        iconBg: "bg-violet-500/10 dark:bg-violet-500/15",
        iconColor: "text-violet-600 dark:text-violet-400",
      },
      {
        title: "Listening & Speaking",
        desc: "Dictation + Shadowing",
        icon: Headphones,
        iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      },
    ],
    learnersCount: "12,450+ học viên",
    learnersDesc: "Đang học tập và thi đấu hôm nay",
  },
  en: {
    kicker: "Smart Vocabulary Learning Platform",
    heroTitleLead: "Welcome back",
    heroTitleAccent: "Master English every day",
    heroDesc:
      "Scientific Spaced Repetition paired with real-time PvP battles & a 24/7 AI language tutor.",
    features: [
      {
        title: "8,900+ Vocabulary",
        desc: "155 curated topics",
        icon: BookOpen,
        iconBg: "bg-blue-500/10 dark:bg-sky-500/15",
        iconColor: "text-[#0059bb] dark:text-sky-400",
      },
      {
        title: "Gamification & PvP",
        desc: "Real-time vocabulary duels",
        icon: Gamepad2,
        iconBg: "bg-amber-500/10 dark:bg-amber-500/15",
        iconColor: "text-amber-600 dark:text-amber-400",
      },
      {
        title: "AI Tutor 24/7",
        desc: "Instant feedback & coaching",
        icon: Bot,
        iconBg: "bg-violet-500/10 dark:bg-violet-500/15",
        iconColor: "text-violet-600 dark:text-violet-400",
      },
      {
        title: "Listening & Speaking",
        desc: "Dictation + Shadowing",
        icon: Headphones,
        iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
        iconColor: "text-emerald-600 dark:text-emerald-400",
      },
    ],
    learnersCount: "12,450+ learners",
    learnersDesc: "Studying and competing today",
  },
};

const LOGIN_FORM_COPY = {
  vi: {
    formTitle: "Đăng Nhập",
    formSubtitle: "Nhập tài khoản để tiếp tục hành trình học tập",
    googleBtn: "Đăng nhập bằng Google",
    facebookBtn: "Đăng nhập bằng Facebook",
    emailLabel: "Email / Tên đăng nhập",
    clearInputAria: "Xóa nội dung nhập",
    passwordLabel: "Mật khẩu",
    hidePwdAria: "Ẩn mật khẩu",
    showPwdAria: "Hiện mật khẩu",
    rememberMe: "Ghi nhớ đăng nhập",
    forgotPassword: "Quên mật khẩu?",
    submitIdle: "Đăng nhập",
    submitLoading: "Đang đăng nhập...",
    noAccount: "Chưa có tài khoản?",
    registerNow: "Đăng ký tài khoản ngay",
    errors: {
      emptyIdentity: "Vui lòng nhập Email hoặc Tên đăng nhập.",
      shortPassword: "Mật khẩu phải có ít nhất 6 ký tự.",
      loginFailed: "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.",
    },
  },
  en: {
    formTitle: "Sign In",
    formSubtitle: "Enter your account details to continue learning",
    googleBtn: "Sign in with Google",
    facebookBtn: "Sign in with Facebook",
    emailLabel: "Email / Username",
    clearInputAria: "Clear input",
    passwordLabel: "Password",
    hidePwdAria: "Hide password",
    showPwdAria: "Show password",
    rememberMe: "Remember me",
    forgotPassword: "Forgot password?",
    submitIdle: "Sign in",
    submitLoading: "Signing in...",
    noAccount: "Don't have an account?",
    registerNow: "Create an account",
    errors: {
      emptyIdentity: "Please enter your Email or Username.",
      shortPassword: "Password must be at least 6 characters.",
      loginFailed: "Sign in failed. Please check your credentials.",
    },
  },
} as const;

export default function LoginPage() {
  const router = useRouter();
  const setUserPayload = useAuthStore((state) => state.setUserPayload);

  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentLang, setCurrentLang] = useState<AuthLang>("vi");
  const [dismissedOAuthError, setDismissedOAuthError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const locationSearch = useClientLocationSearch();
  const urlParams = new URLSearchParams(locationSearch);
  const oauthErrorCode = dismissedOAuthError ? null : urlParams.get("error");
  const explicitRedirect = sanitizeClientRedirectPath(urlParams.get("redirect"), "") || null;
  const redirectTarget = sanitizeClientRedirectPath(explicitRedirect, "/dashboard");

  // Clear stuck loading state if browser restores /login from bfcache on Back navigation
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsLoading(false);
      }
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const t = LOGIN_FORM_COPY[currentLang];
  const shared = AUTH_SHARED_LABELS[currentLang];
  const activeErrorMessage = errorMsg || mapOAuthErrorMessage(oauthErrorCode, currentLang);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setDismissedOAuthError(true);

    if (!emailOrUsername.trim()) {
      setErrorMsg(t.errors.emptyIdentity);
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg(t.errors.shortPassword);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailOrUsername, password, rememberMe }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || t.errors.loginFailed);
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
      showcase={LOGIN_SHOWCASE[currentLang]}
    >
      {/* Form Header */}
      <div className="mb-6 text-left">
        <h2 className="text-2xl sm:text-[28px] font-black text-slate-900 dark:text-white tracking-tight font-display">
          {t.formTitle}
        </h2>
        <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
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

      {/* Auth Form */}
      <form onSubmit={handleLoginSubmit} className="space-y-4">
        {/* Field 1: Email / Username */}
        <div>
          <label
            htmlFor="login-username-input"
            className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5"
          >
            {t.emailLabel}
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
            <input
              id="login-username-input"
              type="text"
              value={emailOrUsername}
              onChange={(e) => setEmailOrUsername(e.target.value)}
              placeholder="user@example.com"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full h-11 pl-10 pr-9 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0c0e12] text-slate-900 dark:text-white placeholder:text-slate-400 text-base sm:text-sm font-medium focus:border-[#0059bb] focus:ring-2 focus:ring-[#0059bb]/15 focus:outline-none transition-colors"
              required
            />
            {emailOrUsername && (
              <button
                type="button"
                onClick={() => setEmailOrUsername("")}
                aria-label={t.clearInputAria}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Field 2: Password */}
        <div>
          <label
            htmlFor="login-password-input"
            className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5"
          >
            {t.passwordLabel}
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
            <input
              id="login-password-input"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyEvent}
              onKeyUp={handleKeyEvent}
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0c0e12] text-slate-900 dark:text-white placeholder:text-slate-400 text-base sm:text-sm font-medium focus:border-[#0059bb] focus:ring-2 focus:ring-[#0059bb]/15 focus:outline-none transition-colors"
              required
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? t.hidePwdAria : t.showPwdAria}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors p-0.5 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {isCapsLockOn && (
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 animate-in fade-in">
              <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-mono text-[10px]">
                ⇪
              </span>
              <span>{shared.capsLock}</span>
            </div>
          )}
        </div>

        {/* Auxiliary Row: Remember Me & Forgot Password */}
        <div className="flex items-center justify-between pt-0.5">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-[#0059bb] focus:ring-[#0059bb]/20 focus:ring-2 accent-[#0059bb] cursor-pointer"
            />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t.rememberMe}
            </span>
          </label>
          <Link
            href="/forgot-password"
            className="text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline"
          >
            {t.forgotPassword}
          </Link>
        </div>

        {/* Single Primary Flat CTA Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full h-11 mt-2 bg-[#0059bb] hover:bg-[#004696] text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0059bb]/35"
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

      {/* Register Prompt */}
      <div className="mt-5 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        {t.noAccount}{" "}
        <Link
          href={explicitRedirect ? `/register?redirect=${encodeURIComponent(explicitRedirect)}` : "/register"}
          className="font-bold text-[#0059bb] dark:text-sky-400 hover:underline ml-1"
        >
          {t.registerNow}
        </Link>
      </div>

      {/* Hairline Security Footnote */}
      <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800/75 flex items-center justify-center gap-2 text-[11px] font-medium text-slate-400 dark:text-slate-500">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
        <span>{shared.securityNote}</span>
      </div>
    </AuthSplitShell>
  );
}
