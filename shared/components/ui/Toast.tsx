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
  Headphones,
  CheckCircle2,
  Clock,
  Info,
  Trophy,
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
  const combined = `${lowerTitle} ${lowerMsg}`;

  if (
    combined.includes("chưa đạt") ||
    combined.includes("thử lại") ||
    combined.includes("luyện lại")
  ) {
    return {
      tone: "error",
      icon: <RotateCcw className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (
    hasNegativeToastIntent(toast) ||
    combined.includes("chưa hoàn thành") ||
    combined.includes("vui lòng chọn")
  ) {
    if (toast.type === "error" || combined.includes("lỗi") || combined.includes("thất bại")) {
      return {
        tone: "error",
        icon: <XCircle className="w-4 h-4 stroke-[2.2]" />,
      };
    }
    return {
      tone: "warning",
      icon: <AlertTriangle className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (
    combined.includes("đã đạt") ||
    combined.includes("hoàn thành") ||
    combined.includes("xuất sắc") ||
    combined.includes("chúc mừng")
  ) {
    return {
      tone: "success",
      icon: <Trophy className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (
    combined.includes("hết thời gian") ||
    combined.includes("thời gian") ||
    combined.includes("timeout")
  ) {
    return {
      tone: "warning",
      icon: <Clock className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("tua lùi") || combined.includes("lùi 5s")) {
    return {
      tone: "info",
      icon: <RotateCcw className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("tua nhanh") || combined.includes("tiến 5s")) {
    return {
      tone: "info",
      icon: <RotateCw className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (
    combined.includes("bỏ lưu") ||
    combined.includes("gỡ khỏi danh sách") ||
    combined.includes("unbookmark")
  ) {
    return {
      tone: "neutral",
      icon: <BookmarkX className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (
    combined.includes("sổ tay") ||
    combined.includes("lưu câu") ||
    combined.includes("lưu từ") ||
    combined.includes("bookmark")
  ) {
    return {
      tone: toast.type === "success" ? "success" : "info",
      icon: <BookmarkCheck className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("ngẫu nhiên") || combined.includes("đổi bài") || combined.includes("shuffle")) {
    return {
      tone: "info",
      icon: <Shuffle className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("báo cáo") || combined.includes("report")) {
    return {
      tone: toast.type === "success" ? "success" : "info",
      icon: <Flag className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("copy") || combined.includes("sao chép") || combined.includes("clipboard")) {
    return {
      tone: "success",
      icon: <Copy className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (
    combined.includes("micro") ||
    combined.includes("ghi âm") ||
    combined.includes("thu âm") ||
    combined.includes("phát âm")
  ) {
    if (toast.type === "error" || toast.type === "warning") {
      return {
        tone: "error",
        icon: <MicOff className="w-4 h-4 stroke-[2.2]" />,
      };
    }
    return {
      tone: toast.type === "success" ? "success" : "info",
      icon: <Mic className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("nghe") || combined.includes("audio") || combined.includes("âm thanh")) {
    return {
      tone: toast.type === "success" ? "success" : "info",
      icon: <Headphones className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  switch (toast.type) {
    case "success":
      return {
        tone: "success",
        icon: <CheckCircle2 className="w-4 h-4 stroke-[2.2]" />,
      };
    case "warning":
      return {
        tone: "warning",
        icon: <AlertTriangle className="w-4 h-4 stroke-[2.2]" />,
      };
    case "error":
      return {
        tone: "error",
        icon: <XCircle className="w-4 h-4 stroke-[2.2]" />,
      };
    case "xp":
      return {
        tone: "warning",
        icon: <Zap className="w-4 h-4 fill-current" />,
      };
    case "info":
    default:
      return {
        tone: "info",
        icon: <Info className="w-4 h-4 stroke-[2.2]" />,
      };
  }
}

const TOAST_DECORATIVE_EMOJI_RE = /(?:⚠️|[🎉⚠↺🔖📌✨⭐🔥👍👏❌✅💡💾⏳🔴🪙])/gu;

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

  if (/^(?:CHƯA ĐẠT|Chưa đạt)\b/i.test(cleaned)) {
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
 * matching the Check-in & Quick Action pills across all pages).
 */
export function ToastContainer() {
  const { toasts, removeToast } = useNotificationStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] right-3 left-3 sm:left-auto sm:bottom-auto sm:top-16 sm:right-6 z-[9999] flex flex-col items-end gap-2 pointer-events-none"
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
              className={`w-auto max-w-full sm:max-w-[26rem] flex items-center gap-2.5 sm:gap-3 border ${toneStyle.pill} rounded-full pl-2.5 pr-2.5 py-2 shadow-[var(--shadow-card)] transition-colors`}
            >
              <span
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shrink-0 ${toneStyle.iconCircle}`}
                aria-hidden="true"
              >
                {visual.icon}
              </span>
              <div className="flex-1 min-w-0">
                <h4
                  className={`text-xs sm:text-[0.8125rem] font-semibold font-sans tracking-tight leading-snug ${toneStyle.title}`}
                >
                  {renderToastTitle(toast.title)}
                </h4>
                {toast.message && (
                  <p className="text-xs text-sub mt-0.5 leading-snug font-normal font-sans line-clamp-2 sm:line-clamp-none sm:whitespace-normal">
                    {cleanEmoji(toast.message)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className={`w-7 h-7 rounded-full transition-colors flex items-center justify-center cursor-pointer shrink-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${toneStyle.closeBtn}`}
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
