"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { THEME_INIT_SCRIPT } from "@/shared/utils/themeInitScript";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunkError =
    error?.message?.includes("ChunkLoadError") ||
    error?.message?.includes("Loading chunk") ||
    error?.message?.includes("Failed to fetch dynamically imported module");

  const handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    } else {
      reset();
    }
  };

  return (
    <html
      lang="vi"
      data-theme="light"
      data-theme-id="light"
      data-palette="blue"
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" data-xp-theme-color="true" content="#f7f9fc" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-canvas flex items-center justify-center p-4 font-sans text-main antialiased">
        <main className="w-full max-w-md bg-surface rounded-3xl shadow-xl border border-theme p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-amber-tint text-amber-text border border-theme mx-auto flex items-center justify-center shadow-sm">
            <AlertTriangle className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold tracking-tight text-main">
              {isChunkError ? "Cập nhật phiên bản ứng dụng" : "Đã xảy ra sự cố tải trang"}
            </h1>
            <p className="text-sm text-sub leading-relaxed">
              {isChunkError
                ? "Tài nguyên hoặc phiên bản ứng dụng vừa được đồng bộ lại. Vui lòng bấm tải lại trang để tiếp tục."
                : "Ứng dụng gặp gián đoạn tạm thời khi tải giao diện chính. Vui lòng bấm thử lại để tiếp tục học tập."}
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              id="global-error-reload-btn"
              type="button"
              onClick={handleReload}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-[var(--color-primary-contrast)] font-semibold text-sm transition-all shadow-sm cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]"
            >
              Tải lại trang
            </button>
            <button
              id="global-error-reset-btn"
              type="button"
              onClick={() => reset()}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-canvas-subtle hover:bg-surface-hover text-main font-medium text-sm border border-theme transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]"
            >
              Thử lại
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
