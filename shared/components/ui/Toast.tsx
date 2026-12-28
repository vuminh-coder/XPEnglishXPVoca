"use client";
import React from "react";
import { useNotificationStore, type ToastType } from "@/stores/notificationStore";
import {
  AlertTriangle,
  XCircle,
  Zap,
  X,
  RotateCcw,
  RotateCw,
  BookmarkCheck,
  BookmarkX,
  Shuffle,
  Copy,
  Flag,
  Mic,
  MicOff,
  CheckCircle2,
  Clock,
  Info,
  Trophy,
  Lock,
  LogIn,
  WifiOff,
  Download,
  Volume2,
  VolumeX,
  Repeat,
  Gauge,
  Type,
  Crown,
  Coins,
  Users,
  UserPlus,
  MessageSquare,
  Sparkles,
  Trash2,
  LogOut,
  Bell,
} from "lucide-react";

type ToastTone = "success" | "error" | "warning" | "info" | "neutral";

interface ToastToneStyle {
  pill: string;
  iconCircle: string;
  title: string;
  closeBtn: string;
}

const TOAST_TONE_STYLES: Record<ToastTone, ToastToneStyle> = {
  success: {
    pill: "bg-emerald-tint border-emerald-accent/30",
    iconCircle: "bg-emerald-accent text-[var(--color-primary-contrast)]",
    title: "text-emerald-text",
    closeBtn: "text-emerald-text/75 hover:text-emerald-text hover:bg-surface/80",
  },
  error: {
    pill: "bg-crimson-tint border-crimson-accent/30",
    iconCircle: "bg-crimson-accent text-[var(--color-primary-contrast)]",
    title: "text-crimson-text",
    closeBtn: "text-crimson-text/75 hover:text-crimson-text hover:bg-surface/80",
  },
  warning: {
    pill: "bg-amber-tint border-amber-accent/35",
    iconCircle: "bg-amber-accent text-[var(--text-inverse)]",
    title: "text-amber-text",
    closeBtn: "text-amber-text/75 hover:text-amber-text hover:bg-surface/80",
  },
  info: {
    pill: "bg-brand-tint border-brand-subtle",
    iconCircle: "bg-brand text-[var(--color-primary-contrast)]",
    title: "text-brand-text",
    closeBtn: "text-brand-text/75 hover:text-brand-text hover:bg-surface/80",
  },
  neutral: {
    pill: "bg-surface border-theme",
    iconCircle: "bg-canvas-subtle text-sub",
    title: "text-main",
    closeBtn: "text-muted-theme hover:text-main hover:bg-surface-hover",
  },
};

export function hasNegativeToastIntent(toast: {
  type: ToastType;
  title: string;
  message?: string;
}): boolean {
  const combined = `${toast.title || ""} ${toast.message || ""}`.toLowerCase();
  if (toast.type === "warning" || toast.type === "error") {
    return true;
  }
  return (
    combined.includes("chưa ") ||
    combined.includes("tạm khóa") ||
    combined.includes("đang khóa") ||
    combined.includes("không thể") ||
    combined.includes("thất bại") ||
    combined.includes("bị khóa")
  );
}

function getToastVisual(toast: { type: ToastType; title: string; message?: string }): {
  tone: ToastTone;
  icon: React.ReactNode;
} {
  const lowerTitle = (toast.title || "").toLowerCase();
  const lowerMsg = (toast.message || "").toLowerCase();

  // 1. Score fail ("Chưa đạt - X điểm" / "Chưa đạt chuẩn Cột mốc") — never hijack network "thử lại"
  if (
    lowerTitle.includes("chưa đạt chuẩn") ||
    (/^chưa đạt\b/i.test(lowerTitle) && !lowerTitle.includes("ngưỡng"))
  ) {
    return {
      tone: "error",
      icon: <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 2. Locked steps / features
  if (
    lowerTitle.includes("chưa mở khóa") ||
    lowerTitle.includes("tạm khóa") ||
    lowerTitle.includes("đang khóa") ||
    lowerTitle.includes("bị khóa")
  ) {
    return {
      tone: "warning",
      icon: <Lock className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 3. Authentication required / expired session
  if (lowerTitle.includes("đăng nhập")) {
    return {
      tone: toast.type === "error" ? "error" : toast.type === "warning" ? "warning" : "info",
      icon: <LogIn className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 4. Timeouts & rate-limiting ("quá nhanh")
  if (
    lowerTitle.includes("hết thời gian") ||
    lowerTitle.includes("hết giờ") ||
    lowerTitle.includes("hết hạn") ||
    lowerTitle.includes("timeout") ||
    lowerTitle.includes("quá nhanh")
  ) {
    return {
      tone: toast.type === "error" ? "error" : "warning",
      icon: <Clock className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 5. Microphone & speech recognition (handles errors/warnings BEFORE generic fallback)
  if (
    lowerTitle.includes("micro") ||
    lowerTitle.includes("ghi âm") ||
    lowerTitle.includes("thu âm") ||
    lowerTitle.includes("giọng nói") ||
    lowerTitle.includes("web speech") ||
    lowerTitle.includes("kênh thoại")
  ) {
    if (
      toast.type === "error" ||
      toast.type === "warning" ||
      lowerTitle.includes("không") ||
      lowerTitle.includes("chưa")
    ) {
      return {
        tone: toast.type === "error" ? "error" : "warning",
        icon: <MicOff className="w-3.5 h-3.5 stroke-[2.2]" />,
      };
    }
    return {
      tone: toast.type === "success" ? "success" : "info",
      icon: <Mic className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 6. Audio playback errors & voice accent selection
  if (
    lowerTitle.includes("phát âm thanh") ||
    lowerTitle.includes("phát phát âm") ||
    lowerTitle.includes("không thể phát từ")
  ) {
    return {
      tone: toast.type === "error" ? "error" : "warning",
      icon: <VolumeX className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("đổi giọng") || lowerTitle.includes("giọng đọc")) {
    return {
      tone: "info",
      icon: <Volume2 className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 7. Insufficient coins
  if (lowerTitle.includes("không đủ vàng")) {
    return {
      tone: "error",
      icon: <Coins className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 8. Network / server connection failures
  if (
    lowerTitle.includes("lỗi kết nối") ||
    lowerTitle.includes("lỗi mạng") ||
    lowerTitle.includes("mất kết nối") ||
    lowerTitle.includes("gián đoạn")
  ) {
    return {
      tone: toast.type === "warning" ? "warning" : "error",
      icon: <WifiOff className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 9. Informational notices that must stay `info` (daily limits, already checked-in, revealed answers)
  if (
    lowerTitle.includes("đã điểm danh hôm nay") ||
    lowerTitle.includes("giới hạn") ||
    lowerTitle.includes("mốc +50 xp") ||
    lowerTitle.includes("chưa đủ ngưỡng") ||
    lowerTitle.includes("chưa đủ điều kiện") ||
    lowerTitle.includes("đã mở đáp án") ||
    lowerTitle.includes("đã duyệt hết") ||
    lowerTitle.includes("đã tới câu cuối") ||
    lowerTitle.includes("hết lượt đoán")
  ) {
    return {
      tone: "info",
      icon: <Info className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("đang chờ xác nhận")) {
    return {
      tone: "info",
      icon: <Clock className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 10. Remaining negative intent (errors & warnings)
  if (
    hasNegativeToastIntent(toast) ||
    lowerTitle.includes("chưa ") ||
    lowerTitle.includes("không thể") ||
    lowerTitle.includes("thất bại") ||
    lowerTitle.includes("lỗi") ||
    lowerTitle.includes("vui lòng chọn")
  ) {
    if (
      toast.type === "error" ||
      ((lowerTitle.includes("lỗi") || lowerTitle.includes("thất bại")) && toast.type !== "warning")
    ) {
      return {
        tone: "error",
        icon: <XCircle className="w-3.5 h-3.5 stroke-[2.2]" />,
      };
    }
    return {
      tone: "warning",
      icon: <AlertTriangle className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  // 11. Action-specific positive & informational icons
  if (lowerTitle.includes("copy") || lowerTitle.includes("sao chép")) {
    return {
      tone: "success",
      icon: <Copy className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (
    lowerTitle.includes("tải file") ||
    lowerTitle.includes("tải dữ liệu") ||
    lowerTitle.includes("đã tải ") ||
    lowerTitle.includes("đang tạo file")
  ) {
    return {
      tone: toast.type === "success" ? "success" : toast.type === "warning" ? "warning" : "info",
      icon: <Download className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (
    lowerTitle.includes("bỏ lưu") ||
    lowerTitle.includes("bỏ ghi nhớ") ||
    lowerTitle.includes("gỡ") ||
    (lowerTitle.includes("đánh dấu") && lowerMsg.includes("gỡ"))
  ) {
    return {
      tone: "neutral",
      icon: <BookmarkX className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (
    lowerTitle.includes("sổ tay") ||
    lowerTitle.includes("sổ từ") ||
    lowerTitle.includes("lưu câu") ||
    lowerTitle.includes("lưu từ") ||
    lowerTitle.includes("lưu ghi nhớ") ||
    lowerTitle.includes("đánh dấu") ||
    lowerTitle.includes("notebook")
  ) {
    return {
      tone: toast.type === "success" ? "success" : "info",
      icon: <BookmarkCheck className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("tua lùi") || lowerTitle.includes("lùi 5s") || lowerTitle.includes("phát lại")) {
    return {
      tone: "info",
      icon: <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("tua nhanh") || lowerTitle.includes("tiến 5s")) {
    return {
      tone: "info",
      icon: <RotateCw className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("tốc độ")) {
    return {
      tone: "info",
      icon: <Gauge className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("lặp câu")) {
    return {
      tone: "info",
      icon: <Repeat className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("cỡ chữ")) {
    return {
      tone: "info",
      icon: <Type className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (
    lowerTitle.includes("ngẫu nhiên") ||
    lowerTitle.includes("shuffle") ||
    lowerTitle.includes("trộn thẻ") ||
    lowerTitle.includes("làm mới")
  ) {
    return {
      tone: "info",
      icon: <Shuffle className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("đặt lại") || lowerTitle.includes("làm lại")) {
    return {
      tone: "info",
      icon: <RotateCcw className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("báo cáo") || lowerTitle.includes("phản ánh")) {
    return {
      tone: toast.type === "success" ? "success" : "info",
      icon: <Flag className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("bật thông báo")) {
    return {
      tone: "success",
      icon: <Bell className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if ((lowerTitle.includes("premium") || lowerTitle.includes("vip")) && toast.type === "success") {
    return {
      tone: "success",
      icon: <Crown className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("đăng xuất")) {
    return {
      tone: "neutral",
      icon: <LogOut className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("xóa tài khoản") || lowerTitle.includes("dọn bộ nhớ")) {
    return {
      tone: toast.type === "info" ? "info" : "neutral",
      icon: <Trash2 className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("kết nối bạn") || lowerTitle.includes("chấp nhận")) {
    return {
      tone: "success",
      icon: <UserPlus className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (
    lowerTitle.includes("tham gia") ||
    lowerTitle.includes("rời nhóm") ||
    lowerTitle.includes("hủy kết bạn")
  ) {
    return {
      tone: toast.type === "success" ? "success" : "neutral",
      icon: <Users className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (lowerTitle.includes("bình luận")) {
    return {
      tone: "success",
      icon: <MessageSquare className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (
    lowerTitle.includes("xp mentor") ||
    lowerTitle.includes("ai tutor") ||
    lowerTitle.includes("trò chuyện tự do") ||
    lowerTitle.includes("chủ đề hội thoại") ||
    lowerTitle.includes("tạo bộ thẻ ai")
  ) {
    return {
      tone: toast.type === "success" ? "success" : "info",
      icon: <Sparkles className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (
    lowerTitle.includes("đã đạt") ||
    lowerTitle.includes("vượt qua cột mốc") ||
    lowerTitle.includes("thưởng cột mốc") ||
    lowerTitle.includes("chúc mừng") ||
    lowerTitle.includes("xuất sắc") ||
    (lowerTitle.includes("hoàn thành") && toast.type === "success")
  ) {
    return {
      tone: "success",
      icon: <Trophy className="w-3.5 h-3.5 stroke-[2.2]" />,
    };
  }

  if (toast.type === "xp" || /^\+\d+\s*xp\b/i.test(lowerTitle)) {
    return {
      tone: "warning",
      icon: <Zap className="w-3.5 h-3.5 fill-current" />,
    };
  }

  switch (toast.type) {
    case "success":
      return {
        tone: "success",
        icon: <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.2]" />,
      };
    case "warning":
      return {
        tone: "warning",
        icon: <AlertTriangle className="w-3.5 h-3.5 stroke-[2.2]" />,
      };
    case "error":
      return {
        tone: "error",
        icon: <XCircle className="w-3.5 h-3.5 stroke-[2.2]" />,
      };
    case "info":
    default:
      return {
        tone: "info",
        icon: <Info className="w-3.5 h-3.5 stroke-[2.2]" />,
      };
  }
}

const TOAST_DECORATIVE_EMOJI_RE = /(?:⚠️|[🎉⚠↺🔖📌✨⭐🔥👍👏❌✅💡💾⏳🔴🪙🏆✍️🚀📋])/gu;

function cleanEmoji(text: string): string {
  return text.replace(TOAST_DECORATIVE_EMOJI_RE, "").trim();
}

function renderToastTitle(title: string) {
  const cleaned = cleanEmoji(title);

  if (/^(?:ĐÃ ĐẠT|Đã đạt)\b/i.test(cleaned)) {
    const cleanRemainder = cleaned
      .replace(/^(?:ĐÃ ĐẠT|Đã đạt)\s*(?:[-–:]\s*)?/i, "")
      .trim();
    return (
      <span className="inline-flex items-center gap-1.5 flex-wrap">
        <span className="text-emerald-text font-extrabold tracking-tight">
          ĐÃ ĐẠT
        </span>
        {cleanRemainder && (
          <span className="text-main font-bold">
            {cleanRemainder}
          </span>
        )}
      </span>
    );
  }

  if (/^(?:CHƯA ĐẠT|Chưa đạt)\b/i.test(cleaned) && !/^chưa đạt ngưỡng\b/i.test(cleaned)) {
    const cleanRemainder = cleaned
      .replace(/^(?:CHƯA ĐẠT|Chưa đạt)\s*(?:[-–:]\s*)?/i, "")
      .trim();
    return (
      <span className="inline-flex items-center gap-1.5 flex-wrap">
        <span className="text-crimson-text font-extrabold tracking-tight">
          CHƯA ĐẠT
        </span>
        {cleanRemainder && (
          <span className="text-main font-bold">
            {cleanRemainder}
          </span>
        )}
      </span>
    );
  }

  if (/^HOÀN THÀNH\b/i.test(cleaned)) {
    const cleanRemainder = cleaned.replace(/^HOÀN THÀNH\s*(?:BÀI\s*)?/i, "").trim();
    return (
      <span className="inline-flex items-center gap-1.5 flex-wrap">
        <span className="text-emerald-text font-extrabold tracking-tight">
          HOÀN THÀNH
        </span>
        {cleanRemainder && (
          <span className="text-main font-bold">
            {cleanRemainder}
          </span>
        )}
      </span>
    );
  }

  return <span>{cleaned || title}</span>;
}

/**
 * Dashboard-aligned semantic pill notifications (`rounded-full` + solid circular icon well,
 * compact height with horizontal room so messages stay on minimal lines across all pages).
 */
export function ToastContainer() {
  const { toasts, removeToast } = useNotificationStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] right-3 left-3 sm:left-auto sm:bottom-auto sm:top-16 sm:right-6 z-[9999] flex flex-col items-end gap-1.5 pointer-events-none"
    >
      {toasts.map((toast, index) => {
        const visual = getToastVisual(toast);
        const toneStyle = TOAST_TONE_STYLES[visual.tone];

        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-fade-in-down transition-all flex justify-end max-w-full"
            style={{ animationDelay: `${index * 40}ms` }}
          >
            <div
              role={visual.tone === "error" ? "alert" : "status"}
              className={`w-auto max-w-full sm:max-w-[36rem] md:max-w-[40rem] flex items-center gap-2 border ${toneStyle.pill} rounded-full p-2 shadow-[var(--shadow-card)] transition-colors`}
            >
              <span
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center shrink-0 ${toneStyle.iconCircle}`}
                aria-hidden="true"
              >
                {visual.icon}
              </span>
              <div className="flex-1 min-w-0 pr-0.5">
                <h4
                  className={`text-xs font-semibold font-sans tracking-tight leading-tight ${toneStyle.title}`}
                >
                  {renderToastTitle(toast.title)}
                </h4>
                {toast.message && (
                  <p className="text-xs text-sub leading-tight font-normal font-sans line-clamp-2">
                    {cleanEmoji(toast.message)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className={`w-6 h-6 rounded-full transition-colors flex items-center justify-center cursor-pointer shrink-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${toneStyle.closeBtn}`}
                title="Đóng thông báo"
                aria-label="Đóng thông báo"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
