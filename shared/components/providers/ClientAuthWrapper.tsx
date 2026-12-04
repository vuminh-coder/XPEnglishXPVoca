"use client";
import React from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import { useAuthStore } from "@/stores/authStore";
import {
  useUiStore,
  THEME_STORAGE_KEY,
  DEFAULT_THEME_ID,
  normalizeLegacyThemePreference,
  applyThemeAttributesToDocument,
} from "@/stores/uiStore";

// Dynamically import FloatingAiChatbot (ssr: false) so it doesn't inflate the critical root layout chunk
const FloatingAiChatbot = dynamic(
  () => import("@/features/ai/components/FloatingAiChatbot/FloatingAiChatbot"),
  { ssr: false }
);

function AuthStateSyncer() {
  const checkSession = useAuthStore((state) => state.checkSession);

  React.useEffect(() => {
    checkSession();
  }, [checkSession]);

  return null;
}

export default function ClientAuthWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      // 1. ChunkLoadError / Dynamic import failure auto-recovery
      const handleChunkError = (event: ErrorEvent | PromiseRejectionEvent) => {
        const error = "error" in event ? event.error : "reason" in event ? event.reason : null;
        const message = event instanceof ErrorEvent ? event.message : error?.message || String(error || "");
        if (
          message.includes("ChunkLoadError") ||
          message.includes("Loading chunk") ||
          message.includes("Failed to fetch dynamically imported module")
        ) {
          console.warn("[XP English] ChunkLoadError detected, performing recovery reload...", event);
          const lastReload = sessionStorage.getItem("xp_last_chunk_reload");
          const now = Date.now();
          // Debounce reload: at most once every 10 seconds to prevent reload loops
          if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
            sessionStorage.setItem("xp_last_chunk_reload", String(now));
            window.location.reload();
          }
        }
      };
      window.addEventListener("error", handleChunkError);
      window.addEventListener("unhandledrejection", handleChunkError);

      // 2. Restore user theme preference and safely auto-migrate legacy palette keys to light/dark
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      const normalizedSaved = normalizeLegacyThemePreference(savedTheme);
      if (normalizedSaved) {
        useUiStore.getState().setTheme(normalizedSaved);
      } else {
        let migratedTheme: string | null = null;
        try {
          const legacySettings = localStorage.getItem("xp_user_settings");
          if (legacySettings) {
            const parsed = JSON.parse(legacySettings) as { darkMode?: boolean };
            if (typeof parsed.darkMode === "boolean") {
              migratedTheme = parsed.darkMode ? "dark" : "light";
            }
          }
        } catch {
          // Ignore malformed legacy settings
        }
        if (migratedTheme === "dark" || migratedTheme === "light") {
          useUiStore.getState().setTheme(migratedTheme);
        } else {
          useUiStore.setState({ theme: DEFAULT_THEME_ID });
          applyThemeAttributesToDocument(DEFAULT_THEME_ID);
        }
      }

      // Listen for OS color-scheme changes when user explicitly tracks 'system'
      const mediaQuery =
        typeof window.matchMedia === "function"
          ? window.matchMedia("(prefers-color-scheme: dark)")
          : null;
      const handleSystemThemeChange = () => {
        if (useUiStore.getState().theme === "system") {
          applyThemeAttributesToDocument("system");
        }
      };
      mediaQuery?.addEventListener?.("change", handleSystemThemeChange);

      // 3. Service Worker registration: Only register in production.
      // In development mode, unregister any lingering service workers to avoid intercepting localhost dev chunks & causing timeouts.
      if ("serviceWorker" in navigator) {
        if (process.env.NODE_ENV === "production") {
          navigator.serviceWorker
            .register("/sw.js")
            .then((reg) => console.log("Service Worker registered:", reg.scope))
            .catch((err) => console.warn("Service Worker registration failed:", err));
        } else {
          navigator.serviceWorker.getRegistrations().then((registrations) => {
            for (const registration of registrations) {
              registration.unregister();
            }
          });
        }
      }

      return () => {
        window.removeEventListener("error", handleChunkError);
        window.removeEventListener("unhandledrejection", handleChunkError);
        mediaQuery?.removeEventListener?.("change", handleSystemThemeChange);
      };
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div suppressHydrationWarning>
        <AuthStateSyncer />
        {children}
        <FloatingAiChatbot />
        <div id="toast-container" className="toast-container"></div>
      </div>
    </MotionConfig>
  );
}
