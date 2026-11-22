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

const accentBorderMap: Record<ToastType, string> = {
  success: "border-l-emerald-500",
  info: "border-l-[#0059bb] dark:border-l-sky-400",
  warning: "border-l-amber-500",
  error: "border-l-rose-500",
  xp: "border-l-amber-500",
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

function getToastVisual(toast: { type: ToastType; title: string; message?: string }) {
  const lowerTitle = (toast.title || "").toLowerCase();
  const lowerMsg = (toast.message || "").toLowerCase();
  const combined = `${lowerTitle} ${lowerMsg}`;

  if (
    combined.includes("chưa đạt") ||
    combined.includes("thử lại") ||
    combined.includes("luyện lại")
  ) {
    return {
      color: "text-rose-600 dark:text-rose-400",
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
        color: "text-rose-600 dark:text-rose-400",
        icon: <XCircle className="w-4 h-4 stroke-[2.2]" />,
      };
    }
    return {
      color: "text-amber-600 dark:text-amber-400",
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
      color: "text-emerald-600 dark:text-emerald-400",
      icon: <Trophy className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (
    combined.includes("hết thời gian") ||
    combined.includes("thời gian") ||
    combined.includes("timeout")
  ) {
    return {
      color: "text-amber-600 dark:text-amber-400",
      icon: <Clock className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("tua lùi") || combined.includes("lùi 5s")) {
    return {
      color: "text-[#0059bb] dark:text-sky-400",
      icon: <RotateCcw className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("tua nhanh") || combined.includes("tiến 5s")) {
    return {
      color: "text-[#0059bb] dark:text-sky-400",
      icon: <RotateCw className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (
    combined.includes("bỏ lưu") ||
    combined.includes("gỡ khỏi danh sách") ||
    combined.includes("unbookmark")
  ) {
    return {
      color: "text-slate-600 dark:text-slate-400",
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
      color: "text-[#0059bb] dark:text-sky-400",
      icon: <BookmarkCheck className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("ngẫu nhiên") || combined.includes("đổi bài") || combined.includes("shuffle")) {
    return {
      color: "text-[#0059bb] dark:text-sky-400",
      icon: <Shuffle className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("báo cáo") || combined.includes("report")) {
    return {
      color: "text-[#0059bb] dark:text-sky-400",
      icon: <Flag className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("copy") || combined.includes("sao chép") || combined.includes("clipboard")) {
    return {
      color: "text-emerald-600 dark:text-emerald-400",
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
        color: "text-rose-600 dark:text-rose-400",
        icon: <MicOff className="w-4 h-4 stroke-[2.2]" />,
      };
    }
    return {
      color: "text-[#0059bb] dark:text-sky-400",
      icon: <Mic className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  if (combined.includes("nghe") || combined.includes("audio") || combined.includes("âm thanh")) {
    return {
      color: "text-[#0059bb] dark:text-sky-400",
      icon: <Headphones className="w-4 h-4 stroke-[2.2]" />,
    };
  }

  switch (toast.type) {
    case "success":
      return {
        color: "text-emerald-600 dark:text-emerald-400",
        icon: <CheckCircle2 className="w-4 h-4 stroke-[2.2]" />,
      };
    case "warning":
      return {
        color: "text-amber-600 dark:text-amber-400",
        icon: <AlertTriangle className="w-4 h-4 stroke-[2.2]" />,
      };
    case "error":
      return {
        color: "text-rose-600 dark:text-rose-400",
        icon: <XCircle className="w-4 h-4 stroke-[2.2]" />,
      };
    case "xp":
      return {
        color: "text-amber-500 dark:text-amber-400",
        icon: <Zap className="w-4 h-4 fill-current" />,
      };
    case "info":
    default:
      return {
        color: "text-[#0059bb] dark:text-sky-400",
        icon: <Info className="w-4 h-4 stroke-[2.2]" />,
      };
  }
}

const TOAST_DECORATIVE_EMOJI_RE = /(?:⚠️|[🎉⚠↺🔖📌✨⭐🔥👍👏❌✅💡💾⏳🔴])/gu;

function cleanEmoji(text: string): string {
  return text.replace(TOAST_DECORATIVE_EMOJI_RE, "").trim();
}

function getToastAccentClass(toast: { type: ToastType; title: string }) {
  if (/^CHƯA ĐẠT\b/i.test(cleanEmoji(toast.title))) {
    return "border-l-rose-500";
  }
  return accentBorderMap[toast.type];
}

function renderToastTitle(title: string) {
  const cleaned = cleanEmoji(title);

  if (/^(?:ĐÃ ĐẠT|Đã đạt)\b/i.test(cleaned)) {
    const cleanRemainder = cleaned
      .replace(/^(?:ĐÃ ĐẠT|Đã đạt)\s*(?:[-–:]\s*)?/i, "")
      .trim();
    return (
      <span className="inline-flex items-center gap-1.5 flex-wrap">
        <span className="text-emerald-600 dark:text-emerald-400 font-extrabold tracking-tight">
          ĐÃ ĐẠT
        </span>
        {cleanRemainder && (
          <span className="text-slate-900 dark:text-white font-bold">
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
        <span className="text-rose-600 dark:text-rose-400 font-extrabold tracking-tight">
          CHƯA ĐẠT
        </span>
        {cleanRemainder && (
          <span className="text-slate-900 dark:text-white font-bold">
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
        <span className="text-emerald-600 dark:text-emerald-400 font-extrabold tracking-tight">
          HOÀN THÀNH
        </span>
        {cleanRemainder && (
          <span className="text-slate-900 dark:text-white font-bold">
            {cleanRemainder}
          </span>
        )}
      </span>
    );
  }

  return <span>{cleaned || title}</span>;
}

/**
 * Unboxed notification rail: replaces heavy rounded-2xl / shadow-xl floating toast boxes
 * with clean paper-washed hairline strips and left semantic accent bars.
 */
export function ToastContainer() {
  const { toasts, removeToast } = useNotificationStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 right-3 sm:bottom-auto sm:top-16 sm:right-6 z-[9999] flex flex-col items-end gap-2 pointer-events-none"
    >
      {toasts.map((toast, index) => {
        const visual = getToastVisual(toast);
        const accentClass = getToastAccentClass(toast);

        return (
          <div
            key={toast.id}
            className="pointer-events-auto animate-fade-in-down transition-all flex justify-end"
            style={{ animationDelay: `${index * 40}ms` }}
          >
            <div
              className={`w-auto max-w-[300px] sm:max-w-sm flex items-start gap-2.5 border-l-2 ${accentClass} pl-3 pr-2 py-2 bg-[#fffefb]/95 dark:bg-slate-950/95 backdrop-blur-md transition-colors`}
            >
              <span className={`shrink-0 mt-0.5 ${visual.color}`} aria-hidden="true">
                {visual.icon}
              </span>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs sm:text-[13px] font-bold font-sans tracking-tight text-slate-900 dark:text-white leading-snug">
                  {renderToastTitle(toast.title)}
                </h4>
                {toast.message && (
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-snug font-normal font-sans line-clamp-2 sm:line-clamp-none sm:whitespace-normal">
                    {cleanEmoji(toast.message)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors flex items-center justify-center cursor-pointer shrink-0 mt-0.5"
                title="Đóng thông báo"
                aria-label="Đóng thông báo"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
