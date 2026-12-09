import { useSyncExternalStore } from "react";
import type { AuthLang } from "@/features/auth/components/AuthSplitShell";

function subscribeToPopState(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

/**
 * Hydration-safe client search string hook using `useSyncExternalStore`.
 * Always returns `""` on SSR and during initial client hydration, then swaps to `window.location.search`.
 */
export function useClientLocationSearch(): string {
  return useSyncExternalStore(
    subscribeToPopState,
    () => (typeof window !== "undefined" ? window.location.search : ""),
    () => ""
  );
}

export const CLIENT_MAX_PASSWORD_LENGTH = 128;

/**
 * Browser-safe relative redirect sanitizer (mirrors server `sanitizeRedirectPath`).
 * Blocks protocol-relative `//`, backslashes `/\evil.com`, encoded `%5c`, and control chars.
 */
export function sanitizeClientRedirectPath(
  rawRedirect: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!rawRedirect || typeof rawRedirect !== "string") return fallback;

  const trimmed = rawRedirect.trim();
  if (!trimmed || !trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  if (/[\u0000-\u001f\u007f\\]/.test(trimmed)) {
    return fallback;
  }

  const [pathAndQuery] = trimmed.split("#");
  const [pathnamePart] = pathAndQuery.split("?");
  try {
    const decodedPath = decodeURIComponent(pathnamePart);
    if (decodedPath.includes("\\") || decodedPath.startsWith("//")) {
      return fallback;
    }
  } catch {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "https://xpenglish.local");
    if (parsed.origin !== "https://xpenglish.local") {
      return fallback;
    }
    if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

export function buildOAuthStartUrl(
  provider: "google" | "facebook",
  explicitRedirect: string | null
): string {
  const base = `/api/auth/${provider}`;
  if (!explicitRedirect) return base;
  return `${base}?redirect=${encodeURIComponent(explicitRedirect)}`;
}

const OAUTH_ERROR_DICTIONARY: Record<string, Record<AuthLang, string>> = {
  google_denied: {
    vi: "Bạn đã hủy yêu cầu đăng nhập bằng Google.",
    en: "You cancelled the Google sign-in request.",
  },
  google_state_invalid: {
    vi: "Phiên xác thực Google đã hết hạn hoặc không hợp lệ. Vui lòng thử lại.",
    en: "Google authentication state expired or is invalid. Please try again.",
  },
  google_config_missing: {
    vi: "Đăng nhập Google chưa được cấu hình trên máy chủ. Vui lòng đăng nhập bằng email.",
    en: "Google sign-in is not configured on this server. Please sign in with email.",
  },
  google_token_failed: {
    vi: "Không thể xác thực mã đăng nhập Google. Vui lòng thử lại.",
    en: "Could not verify the Google authorization code. Please try again.",
  },
  google_profile_failed: {
    vi: "Không thể tải thông tin hồ sơ Google. Vui lòng thử lại.",
    en: "Could not retrieve your Google profile details. Please try again.",
  },
  google_email_unverified: {
    vi: "Email Google của bạn chưa được xác minh. Vui lòng xác minh email với Google rồi thử lại.",
    en: "Your Google email is not verified. Please verify it with Google first.",
  },
  google_no_email: {
    vi: "Tài khoản Google không cung cấp thông tin Email.",
    en: "Your Google account did not share an email address.",
  },
  google_dev_failed: {
    vi: "Đăng nhập nhanh Google ở chế độ phát triển gặp sự cố.",
    en: "Development Google quick login encountered an error.",
  },
  google_server_error: {
    vi: "Máy chủ gặp sự cố khi kết nối Google. Vui lòng thử lại sau.",
    en: "Server error while connecting to Google. Please try again later.",
  },
  facebook_denied: {
    vi: "Bạn đã hủy yêu cầu đăng nhập bằng Facebook.",
    en: "You cancelled the Facebook sign-in request.",
  },
  facebook_state_invalid: {
    vi: "Phiên xác thực Facebook đã hết hạn hoặc không hợp lệ. Vui lòng thử lại.",
    en: "Facebook authentication state expired or is invalid. Please try again.",
  },
  facebook_config_missing: {
    vi: "Đăng nhập Facebook chưa được cấu hình trên máy chủ. Vui lòng đăng nhập bằng email.",
    en: "Facebook sign-in is not configured on this server. Please sign in with email.",
  },
  facebook_token_failed: {
    vi: "Không thể xác thực mã đăng nhập Facebook. Vui lòng thử lại.",
    en: "Could not verify the Facebook authorization code. Please try again.",
  },
  facebook_profile_failed: {
    vi: "Không thể tải thông tin hồ sơ Facebook. Vui lòng thử lại.",
    en: "Could not retrieve your Facebook profile details. Please try again.",
  },
  facebook_no_email: {
    vi: "Tài khoản Facebook không cung cấp thông tin Email.",
    en: "Your Facebook account did not share an email address.",
  },
  facebook_dev_failed: {
    vi: "Đăng nhập nhanh Facebook ở chế độ phát triển gặp sự cố.",
    en: "Development Facebook quick login encountered an error.",
  },
  facebook_server_error: {
    vi: "Máy chủ gặp sự cố khi kết nối Facebook. Vui lòng thử lại sau.",
    en: "Server error while connecting to Facebook. Please try again later.",
  },
  forbidden: {
    vi: "Bạn không có quyền truy cập trang quản trị.",
    en: "You do not have permission to access the admin area.",
  },
};

export function mapOAuthErrorMessage(
  errorCode: string | null | undefined,
  lang: AuthLang
): string {
  if (!errorCode) return "";
  const entry = OAUTH_ERROR_DICTIONARY[errorCode];
  if (entry) return entry[lang];

  if (errorCode.startsWith("facebook_")) {
    return lang === "en"
      ? `Facebook sign-in error (${errorCode}). Please try again later.`
      : `Lỗi đăng nhập Facebook (${errorCode}). Vui lòng thử lại sau.`;
  }
  if (errorCode.startsWith("google_")) {
    return lang === "en"
      ? `Google sign-in error (${errorCode}). Please try again later.`
      : `Lỗi đăng nhập Google (${errorCode}). Vui lòng thử lại sau.`;
  }
  return lang === "en"
    ? `Authentication error (${errorCode}). Please try again.`
    : `Lỗi xác thực (${errorCode}). Vui lòng thử lại.`;
}

const SESSION_REASON_DICTIONARY: Record<string, Record<AuthLang, string>> = {
  session_expired: {
    vi: "Phiên đăng nhập cũ đã hết hiệu lực để nâng cấp bảo mật, vui lòng đăng nhập lại.",
    en: "Your previous session expired for a security upgrade. Please sign in again.",
  },
};

export function mapSessionReasonMessage(
  reasonCode: string | null | undefined,
  lang: AuthLang
): string {
  if (!reasonCode) return "";
  return SESSION_REASON_DICTIONARY[reasonCode]?.[lang] ?? "";
}
