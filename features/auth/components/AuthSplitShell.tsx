"use client";
import React from "react";
import Link from "next/link";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { Globe, type LucideIcon } from "lucide-react";

export type AuthLang = "vi" | "en";

export interface AuthFeatureItem {
  title: string;
  desc: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
}

export interface AuthShowcaseContent {
  kicker: string;
  heroTitleLead: string;
  heroTitleAccent: string;
  heroDesc: string;
  features: AuthFeatureItem[];
}

export interface AuthChromeText {
  rotateTitle: string;
  rotateDesc: string;
  brandTitle: string;
  langAria: string;
  copyright: string;
}

interface AuthSplitShellProps {
  lang: AuthLang;
  onLangChange: (lang: AuthLang) => void;
  chrome: AuthChromeText;
  showcase: AuthShowcaseContent;
  children: React.ReactNode;
}

/**
 * Shared unboxed 2-column reading split shell for Login & Register pages.
 * Follows Wadhah Aloui Rule 14 by exposing the 2 language options directly inline without boxed dropdowns.
 */
export function AuthSplitShell({
  lang,
  onLangChange,
  chrome,
  showcase,
  children,
}: AuthSplitShellProps) {
  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      e.target instanceof HTMLElement &&
      !e.target.closest("input") &&
      !e.target.closest("button") &&
      !e.target.closest("a")
    ) {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }
  };

  return (
    <div
      className="min-h-[100dvh] overflow-x-hidden text-main flex flex-col justify-between bg-canvas relative w-full font-sans antialiased select-text"
      onClick={handleContainerClick}
      suppressHydrationWarning
    >
      {/* Clipped Subtle Ambient Wash (never causes viewport horizontal overflow) */}
      <div
        className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none z-0"
        aria-hidden="true"
      >
        <div className="absolute -top-32 -left-28 w-[32.5rem] h-[32.5rem] rounded-full bg-[var(--color-primary)]/[0.06] dark:bg-[var(--color-primary)]/14 blur-[110px]" />
        <div className="absolute -bottom-24 -right-24 w-[28.75rem] h-[28.75rem] rounded-full bg-amber-500/[0.045] dark:bg-amber-500/10 blur-[110px]" />
      </div>

      {/* Hairline Header Bar */}
      <header className="w-full h-14 px-3.5 sm:px-6 lg:px-10 flex justify-between items-center gap-2 sm:gap-3 bg-navbar border-b border-theme backdrop-blur-md sticky top-0 z-30 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/"
            className="text-[1.0625rem] sm:text-[1.125rem] font-bold text-main flex items-center gap-1.5 whitespace-nowrap font-display leading-snug py-0.5 tracking-tight select-none hover:opacity-85 transition-opacity shrink-0"
            title={chrome.brandTitle}
          >
            <span>XP English</span>
            <span className="text-muted-theme font-normal">|</span>
            <span className="text-brand-text">XP Voca</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Unboxed Inline Bilingual Switcher (Rule 14: direct 2-option control, zero box) */}
          <div
            role="group"
            aria-label={chrome.langAria}
            className="flex items-center gap-1 sm:gap-1.5 text-xs whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5 text-muted-theme mr-0.5 shrink-0" aria-hidden="true" />
            <button
              type="button"
              aria-pressed={lang === "vi"}
              aria-label="Tiếng Việt"
              onClick={() => onLangChange("vi")}
              className={`min-h-[2.25rem] px-1.5 sm:px-1 py-1 rounded transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-brand/25 ${
                lang === "vi"
                  ? "font-bold text-brand-text"
                  : "font-medium text-sub hover:text-main"
              }`}
            >
              <span className="sm:hidden">VI</span>
              <span className="hidden sm:inline">Tiếng Việt</span>
            </button>
            <span className="text-theme-strong select-none" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              aria-pressed={lang === "en"}
              aria-label="English"
              onClick={() => onLangChange("en")}
              className={`min-h-[2.25rem] px-1.5 sm:px-1 py-1 rounded transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-brand/25 ${
                lang === "en"
                  ? "font-bold text-brand-text"
                  : "font-medium text-sub hover:text-main"
              }`}
            >
              <span className="sm:hidden">EN</span>
              <span className="hidden sm:inline">English</span>
            </button>
          </div>
        </div>
      </header>

      {/* Unboxed 2-Column Reading Split */}
      <PageEntranceWrapper
        className="flex-1 flex flex-col justify-center items-center px-4 py-5 sm:px-8 sm:py-7 lg:py-10 w-full max-w-6xl mx-auto z-10"
        suppressHydrationWarning
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
          {/* Left Column: Unboxed Editorial Capabilities & Community Proof (Desktop) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-start gap-7 pr-8 xl:pr-10 text-left select-none">
            <span className="text-[0.6875rem] font-extrabold uppercase tracking-[0.12em] text-brand-text">
              {showcase.kicker}
            </span>

            <div className="space-y-3">
              <h1 className="text-[1.875rem] xl:text-[2.125rem] font-black leading-[1.16] text-main tracking-tight font-display">
                {showcase.heroTitleLead}
                <span className="block mt-1 text-brand-text">
                  {showcase.heroTitleAccent}
                </span>
              </h1>
              <p className="text-sm xl:text-[0.9375rem] text-sub max-w-md font-medium leading-relaxed">
                {showcase.heroDesc}
              </p>
            </div>

            {/* Unboxed 2x2 Capability Strip (Hairline-Anchored) */}
            <div className="w-full max-w-lg pt-6 border-t border-theme grid grid-cols-2 gap-x-8 gap-y-5">
              {showcase.features.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0 mt-0.5`}
                    >
                      <Icon className="w-4.5 h-4.5" strokeWidth={2.2} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-main leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs font-medium text-sub mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Clean Unboxed Auth Sheet separated by vertical desktop hairline */}
          <div className="lg:col-span-6 w-full lg:border-l lg:border-theme lg:pl-12 xl:pl-16 flex justify-center items-center">
            <div className="w-full max-w-[25rem]">{children}</div>
          </div>
        </div>
      </PageEntranceWrapper>

      {/* Hairline Footer */}
      <footer className="w-full flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0 px-4 sm:px-8 lg:px-10 py-4 border-t border-theme bg-navbar backdrop-blur-md z-10 text-center sm:text-left select-none">
        <div className="hidden sm:flex items-center gap-2">
          <div className="text-xs sm:text-sm font-bold text-main flex items-center gap-1.5 whitespace-nowrap font-display leading-snug py-0.5 tracking-tight select-none">
            <span>XP English</span>
            <span className="text-muted-theme font-normal">|</span>
            <span className="text-brand-text">XP Voca</span>
          </div>
        </div>
        <p className="text-xs font-medium text-sub w-full sm:w-auto text-center sm:text-right">
          {chrome.copyright}
        </p>
      </footer>
    </div>
  );
}
