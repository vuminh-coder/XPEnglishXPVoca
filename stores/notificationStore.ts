import { create } from "zustand";

export type ToastType = "success" | "info" | "warning" | "error" | "xp";
export type ToastCategory = "xp" | "challenge" | "streak" | "general";

export interface Toast {
  id: string;
  type: ToastType;
  category?: ToastCategory;
  title: string;
  message?: string;
  duration?: number;
}

const NOTIFICATIONS_PREF_KEY = "xp_notifications_enabled";

function isToastCategoryAllowed(toast: Omit<Toast, "id">): boolean {
  if (typeof window === "undefined") return true;
  try {
    const activeId = localStorage.getItem("xp_voca_active_userId");
    const rawSettings =
      (activeId ? localStorage.getItem(`xp_user_settings_${activeId}`) : null) ??
      localStorage.getItem("xp_user_settings");
    if (!rawSettings) return true;
    const prefs = JSON.parse(rawSettings) as Record<string, unknown>;
    const text = `${toast.title || ""} ${toast.message || ""}`.toLowerCase();

    const isXpToast =
      toast.category === "xp" ||
      toast.type === "xp" ||
      (/\+\d+\s*(?:xp|coins?|vàng)/i.test(text) && !/streak|điểm danh/i.test(text));
    if (isXpToast && prefs.notifyXp === false) return false;

    const isChallengeToast =
      toast.category === "challenge" ||
      /nhiệm vụ|thử thách|challenge|rương thưởng/i.test(text);
    if (isChallengeToast && prefs.notifyChallenge === false) return false;

    const isStreakToast =
      toast.category === "streak" ||
      /streak|chuỗi|điểm danh/i.test(text);
    if (isStreakToast && prefs.notifyStreak === false) return false;
  } catch {
    return true;
  }
  return true;
}

function readInitialNotifPref(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(NOTIFICATIONS_PREF_KEY) !== "0";
  } catch {
    return true;
  }
}

interface NotificationState {
  toasts: Toast[];
  notificationsEnabled: boolean;
  initNotificationPref: () => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  toggleNotifications: () => boolean;
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  toasts: [],
  notificationsEnabled: true,

  initNotificationPref: () => {
    const enabled = readInitialNotifPref();
    set(enabled ? { notificationsEnabled: true } : { notificationsEnabled: false, toasts: [] });
  },

  setNotificationsEnabled: (enabled) => {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(NOTIFICATIONS_PREF_KEY, enabled ? "1" : "0");
      }
    } catch {}
    set(enabled ? { notificationsEnabled: true } : { notificationsEnabled: false, toasts: [] });
  },

  toggleNotifications: () => {
    const next = !get().notificationsEnabled;
    get().setNotificationsEnabled(next);
    return next;
  },

  addToast: (toast) => {
    if (!get().notificationsEnabled) return;
    if (!isToastCategoryAllowed(toast)) return;

    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newToast: Toast = { ...toast, id, duration: toast.duration ?? 4000 };

    set((state) => ({
      toasts: [...state.toasts.slice(-2), newToast], // Max 3 toasts at once
    }));

    // Auto-dismiss
    setTimeout(() => {
      get().removeToast(id);
    }, newToast.duration);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearAll: () => set({ toasts: [] }),
}));
