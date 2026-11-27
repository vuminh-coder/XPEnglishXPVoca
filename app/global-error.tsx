"use client";

import React from "react";

const GLOBAL_ERROR_THEME_SCRIPT = `(function(){try{var p=localStorage.getItem('xp_theme_preference');if(!p){var l=localStorage.getItem('xp_user_settings');if(l){var s=JSON.parse(l);if(typeof s.darkMode==='boolean')p=s.darkMode?'dark':'light';}}if(p==='system'){p=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var m={light:['light','neutral'],dark:['dark','neutral'],'purple-light':['light','purple'],'purple-dark':['dark','purple'],'pink-light':['light','pink'],'pink-dark':['dark','pink'],'blue-light':['light','blue'],'blue-dark':['dark','blue']};var k=m[p]?p:'blue-light';var v=m[k];var r=document.documentElement;r.setAttribute('data-theme',v[0]);r.setAttribute('data-theme-id',k);r.setAttribute('data-palette',v[1]);r.style.colorScheme=v[0];}catch(e){}})();`;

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
      data-theme-id="blue-light"
      data-palette="blue"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: GLOBAL_ERROR_THEME_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-canvas flex items-center justify-center p-4 font-sans text-main antialiased">
        <main className="w-full max-w-md bg-surface rounded-3xl shadow-xl border border-theme p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 border border-amber-200/50 dark:border-amber-800/40 mx-auto flex items-center justify-center text-3xl shadow-sm">
            ⚡
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-bold tracking-tight text-main">
              {isChunkError ? "Cập Nhật Phiên Bản Ứng Dụng" : "Đã Xảy Ra Sự Cố Tải Trang"}
            </h1>
            <p className="text-sm text-sub leading-relaxed">
              {isChunkError
                ? "Tài nguyên hoặc phiên bản ứng dụng vừa được đồng bộ lại. Vui lòng nhấn nút bên dưới để tải lại trang."
                : "Ứng dụng gặp gián đoạn tạm thời khi tải giao diện chính. Vui lòng bấm thử lại để tiếp tục học tập."}
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              id="global-error-reload-btn"
              type="button"
              onClick={handleReload}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-white font-semibold text-sm transition-all shadow-sm cursor-pointer active:scale-95"
            >
              Tải lại trang
            </button>
            <button
              id="global-error-reset-btn"
              type="button"
              onClick={() => reset()}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-canvas-subtle hover:bg-surface-hover text-main font-medium text-sm border border-theme transition-colors cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
