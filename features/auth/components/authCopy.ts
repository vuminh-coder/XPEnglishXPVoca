import type { AuthChromeText, AuthLang } from "./AuthSplitShell";

export const AUTH_CHROME_COPY: Record<AuthLang, AuthChromeText> = {
  vi: {
    rotateTitle: "Vui lòng xoay dọc điện thoại",
    rotateDesc: "XP English hoạt động tốt nhất ở chế độ màn hình dọc.",
    brandTitle: "XP English | XP Voca Trang Chủ",
    langAria: "Chọn ngôn ngữ giao diện",
    copyright: "© 2026 XP English / XP Voca. Đã bảo lưu mọi quyền.",
  },
  en: {
    rotateTitle: "Please rotate your phone",
    rotateDesc: "XP English works best in portrait orientation.",
    brandTitle: "XP English | XP Voca Home",
    langAria: "Select interface language",
    copyright: "© 2026 XP English / XP Voca. All rights reserved.",
  },
};

export const AUTH_SHARED_LABELS: Record<
  AuthLang,
  {
    orEmail: string;
    capsLock: string;
    securityNote: string;
    dismissErrorAria: string;
    networkError: string;
  }
> = {
  vi: {
    orEmail: "Hoặc bằng email",
    capsLock: "Caps Lock đang bật",
    securityNote: "Bảo mật SSL 256-bit • Mã hóa tài khoản an toàn",
    dismissErrorAria: "Đóng thông báo",
    networkError: "Đã xảy ra lỗi kết nối máy chủ. Vui lòng thử lại sau.",
  },
  en: {
    orEmail: "Or continue with email",
    capsLock: "Caps Lock is on",
    securityNote: "256-bit SSL secured • Encrypted account protection",
    dismissErrorAria: "Dismiss notification",
    networkError: "Server connection error. Please try again later.",
  },
};
