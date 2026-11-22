"use client";
import React from "react";

interface AuthSocialButtonsProps {
  googleLabel: string;
  facebookLabel: string;
  orEmailLabel: string;
  disabled?: boolean;
  onGoogleClick: () => void;
  onFacebookClick: () => void;
}

/**
 * Flat 2D Google & Facebook OAuth trigger buttons paired with an email hairline separator.
 */
export function AuthSocialButtons({
  googleLabel,
  facebookLabel,
  orEmailLabel,
  disabled = false,
  onGoogleClick,
  onFacebookClick,
}: AuthSocialButtonsProps) {
  return (
    <>
      <div className="grid grid-cols-2 gap-3 mb-5">
        <button
          type="button"
          onClick={onGoogleClick}
          disabled={disabled}
          title={googleLabel}
          aria-label={googleLabel}
          className="h-11 border border-slate-200/90 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0c0e12] hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0059bb]/20"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Google</span>
        </button>

        <button
          type="button"
          onClick={onFacebookClick}
          disabled={disabled}
          title={facebookLabel}
          aria-label={facebookLabel}
          className="h-11 border border-slate-200/90 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0c0e12] hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0059bb]/20"
        >
          <svg className="w-4 h-4 text-[#1877F2] shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          <span>Facebook</span>
        </button>
      </div>

      <div className="flex items-center gap-3 my-4">
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-800" />
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
          {orEmailLabel}
        </span>
        <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-800" />
      </div>
    </>
  );
}
