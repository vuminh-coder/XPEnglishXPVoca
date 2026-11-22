import { create } from "zustand";

export type ToastType = "success" | "info" | "warning" | "error" | "xp";

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

const NOTIFICATIONS_PREF_KEY = "xp_notifications_enabled";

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
