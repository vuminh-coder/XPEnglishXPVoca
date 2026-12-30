"use client";
import React from "react";
import {
  ShimmerBox,
  ShimmerCircle,
  ShimmerText,
} from "@/shared/components/feedback/ShimmerSkeleton";

export type AuthSkeletonVariant =
  | "login"
  | "register"
  | "forgot-password"
  | "verify-email";

interface AuthSplitSkeletonProps {
  variant?: AuthSkeletonVariant;
  fieldCount?: 1 | 2 | 4;
  titleWidthClass?: string;
}

const CAPABILITY_ICON_TONES = [
  "bg-brand-tint",
  "bg-amber-500/10 dark:bg-amber-500/15",
  "bg-violet-500/10 dark:bg-violet-500/15",
  "bg-emerald-500/10 dark:bg-emerald-500/15",
] as const;

const CAPABILITY_WIDTHS = [
  { title: "w-28", desc: "w-24" },
  { title: "w-32", desc: "w-24" },
  { title: "w-24", desc: "w-28" },
  { title: "w-32", desc: "w-24" },
] as const;

function resolveVariant(
  variant: AuthSkeletonVariant | undefined,
  fieldCount: 1 | 2 | 4 | undefined
): AuthSkeletonVariant {
  if (variant) return variant;
  if (fieldCount === 4) return "register";
  if (fieldCount === 1) return "forgot-password";
  return "login";
}

/**
 * Shared 1:1 unboxed loading skeleton matching `AuthSplitShell` and all 4 auth routes
 * (`login`, `register`, `forgot-password`, `verify-email`), with crisp `ShimmerText` bones inside pill shells.
 */
export function AuthSplitSkeleton({
  variant,
  fieldCount,
  titleWidthClass = "w-36",
}: AuthSplitSkeletonProps) {
  const resolvedVariant = resolveVariant(variant, fieldCount);
  const isRegister = resolvedVariant === "register";
  const isLogin = resolvedVariant === "login";
  const isForgotPassword = resolvedVariant === "forgot-password";
  const isVerifyEmail = resolvedVariant === "verify-email";
  const hasSocialButtons = isLogin || isRegister;
  const inputRounding = isForgotPassword ? "rounded-xl" : "rounded-full";
  const inputHeight = isForgotPassword ? "h-11" : "h-11 sm:h-10";

  const fields = isRegister
    ? [
        { labelW: "w-24", valueW: "w-36", hasEye: false },
        { labelW: "w-14", valueW: "w-44", hasEye: false },
        { labelW: "w-20", valueW: "w-32", hasEye: true },
        { labelW: "w-32", valueW: "w-40", hasEye: true },
      ]
    : isLogin
    ? [
        { labelW: "w-36", valueW: "w-40", hasEye: false },
        { labelW: "w-20", valueW: "w-28", hasEye: true },
      ]
    : isVerifyEmail
    ? [{ labelW: "w-28", valueW: "w-48", hasEye: false }]
    : [{ labelW: "w-24", valueW: "w-44", hasEye: false }];

  return (
    <div
      className="min-h-[100dvh] overflow-x-hidden text-main flex flex-col justify-between bg-canvas relative w-full font-sans antialiased select-none"
      aria-busy="true"
      aria-label="Đang tải trang xác thực..."
    >
      {/* Hairline Header Bar matching AuthSplitShell */}
      <header className="w-full h-14 px-3.5 sm:px-6 lg:px-10 flex justify-between items-center gap-2 sm:gap-3 bg-navbar border-b border-theme backdrop-blur-md sticky top-0 z-30">
        <ShimmerText className="h-5 w-40" />
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <ShimmerCircle size="w-3.5 h-3.5" />
          <ShimmerText className="h-3.5 w-8 sm:w-16" />
          <span className="text-theme-strong select-none text-xs" aria-hidden="true">
            /
          </span>
          <ShimmerText className="h-3.5 w-7 sm:w-12" />
        </div>
      </header>

      {/* Main Content Unboxed 2-Column Reading Split */}
      <main className="flex-1 flex flex-col justify-center items-center px-4 py-5 sm:px-8 sm:py-7 lg:py-10 w-full max-w-6xl mx-auto z-10">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
          {/* Left Column Skeleton (Desktop — 1:1 with AuthSplitShell) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-start gap-7 pr-8 xl:pr-10">
            <ShimmerText className="h-3 w-48 bg-brand/20" />

            <div className="space-y-3 w-full">
              <div className="space-y-2">
                <ShimmerText className="h-7 xl:h-8 w-3/4" />
                <ShimmerText className="h-7 xl:h-8 w-4/5 bg-brand/20" />
              </div>
              <div className="space-y-1.5 max-w-md">
                <ShimmerText className="h-3.5 w-full" />
                <ShimmerText className="h-3.5 w-4/5" />
              </div>
            </div>

            {/* Unboxed 2x2 Capability Strip (Hairline-Anchored) */}
            <div className="w-full max-w-lg pt-6 border-t border-theme grid grid-cols-2 gap-x-8 gap-y-5">
              {CAPABILITY_WIDTHS.map((widths, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl ${CAPABILITY_ICON_TONES[idx]} flex items-center justify-center shrink-0 mt-0.5`}
                  >
                    <ShimmerBox className="w-4.5 h-4.5 rounded-md" />
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0 pt-0.5">
                    <ShimmerText className={`h-3.5 ${widths.title}`} />
                    <ShimmerText className={`h-3 ${widths.desc}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Clean Unboxed Auth Sheet separated by vertical hairline */}
          <div className="lg:col-span-6 w-full lg:border-l lg:border-theme lg:pl-12 xl:pl-16 flex justify-center items-center">
            <div className="w-full max-w-[25rem]">
              {/* Form Header */}
              <div className={`${isRegister ? "mb-4" : "mb-5"} space-y-1.5 text-left`}>
                <ShimmerText className={`h-7 sm:h-8 ${titleWidthClass}`} />
                <ShimmerText className="h-3.5 w-64 max-w-full" />
              </div>

              {/* Flat 2D Pill OAuth Buttons + Hairline Separator (Login & Register) */}
              {hasSocialButtons && (
                <>
                  <div className="grid grid-cols-2 gap-2.5 mb-4">
                    <div className="h-11 sm:h-10 rounded-full bg-surface border border-theme px-3 flex items-center justify-center gap-2">
                      <ShimmerCircle size="w-4 h-4" />
                      <ShimmerText className="h-3.5 w-14" />
                    </div>
                    <div className="h-11 sm:h-10 rounded-full bg-surface border border-theme px-3 flex items-center justify-center gap-2">
                      <ShimmerCircle size="w-4 h-4" className="bg-brand/20" />
                      <ShimmerText className="h-3.5 w-16" />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 my-4">
                    <div className="h-px flex-1 bg-theme" />
                    <ShimmerText className="h-3 w-24" />
                    <div className="h-px flex-1 bg-theme" />
                  </div>
                </>
              )}

              {/* Form Fields */}
              <div className={isRegister ? "space-y-3.5" : "space-y-4"}>
                {fields.map((field, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <ShimmerText className={`h-3 ${field.labelW}`} />
                    <div
                      className={`w-full ${inputHeight} ${inputRounding} border border-theme bg-surface-input px-4 flex items-center justify-between gap-2.5`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <ShimmerCircle size="w-4 h-4" />
                        <ShimmerText className={`h-3.5 ${field.valueW} max-w-full`} />
                      </div>
                      {field.hasEye && (
                        <ShimmerBox className="w-4 h-4 rounded-md shrink-0" />
                      )}
                    </div>
                  </div>
                ))}

                {/* Auxiliary Row (Login Remember/Forgot OR Register Terms Checkbox) */}
                {isLogin && (
                  <div className="flex items-center justify-between pt-0.5">
                    <div className="inline-flex items-center gap-2">
                      <ShimmerBox className="w-4 h-4 rounded shrink-0" />
                      <ShimmerText className="h-3.5 w-28" />
                    </div>
                    <ShimmerText className="h-3.5 w-24 bg-brand/20" />
                  </div>
                )}

                {isRegister && (
                  <div className="pt-0.5 flex items-start gap-2.5">
                    <ShimmerBox className="w-4 h-4 mt-0.5 rounded shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <ShimmerText className="h-3.5 w-full" />
                      <ShimmerText className="h-3.5 w-4/5" />
                    </div>
                  </div>
                )}

                {/* Single Primary Pill CTA (rounded-xl only on forgot-password) */}
                <div
                  className={`w-full ${inputHeight} ${inputRounding} mt-1 bg-brand/20 border border-brand-subtle flex items-center justify-center gap-2`}
                >
                  <ShimmerText className="h-3.5 w-24 bg-brand/30" />
                  <ShimmerBox className="w-4 h-4 rounded-md bg-brand/30" />
                </div>

                {isForgotPassword && (
                  <div className="pt-1 flex justify-center">
                    <ShimmerText className="h-3.5 w-44 bg-brand/20" />
                  </div>
                )}
              </div>

              {/* Switch Auth Mode Link */}
              <div className="mt-5 flex justify-center">
                <ShimmerText className="h-3.5 w-44" />
              </div>

              {/* Hairline Security Footnote */}
              <div className="mt-5 pt-4 border-t border-theme flex items-center justify-center gap-2 pb-2 sm:pb-0">
                <ShimmerCircle
                  size="w-3.5 h-3.5"
                  className="bg-emerald-500/25"
                />
                <ShimmerText className="h-3 w-56 max-w-full" />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Hairline Footer matching AuthSplitShell */}
      <footer className="w-full flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0 px-4 sm:px-8 lg:px-10 py-4 border-t border-theme bg-navbar backdrop-blur-md">
        <ShimmerText className="h-4 w-36 hidden sm:block" />
        <ShimmerText className="h-3.5 w-56 max-w-full" />
      </footer>
    </div>
  );
}
