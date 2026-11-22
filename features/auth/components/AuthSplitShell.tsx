"use client";
import React from "react";
import Link from "next/link";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { Globe, Smartphone, Star, type LucideIcon } from "lucide-react";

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
  learnersCount: string;
  learnersDesc: string;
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
      className="min-h-screen overflow-x-hidden text-slate-800 dark:text-slate-200 flex flex-col justify-between bg-[#fffefb] dark:bg-[#05070b] relative w-full font-sans antialiased select-text"
      onClick={handleContainerClick}
      suppressHydrationWarning
    >
      {/* Clipped Subtle Ambient Wash (never causes viewport horizontal overflow) */}
      <div
        className="hidden md:block absolute inset-0 overflow-hidden pointer-events-none z-0"
        aria-hidden="true"
      >
        <div className="absolute -top-32 -left-28 w-[520px] h-[520px] rounded-full bg-[#0059bb]/[0.05] dark:bg-[#0059bb]/12 blur-[110px]" />
        <div className="absolute -bottom-24 -right-24 w-[460px] h-[460px] rounded-full bg-amber-500/[0.045] dark:bg-amber-500/10 blur-[110px]" />
      </div>

      {/* Mobile Orientation Warning Overlay */}
      <div
        className="hidden max-lg:landscape:flex fixed inset-0 bg-white dark:bg-[#070709] z-50 flex-col items-center justify-center p-6 text-center select-none"
        aria-hidden="true"
      >
        <Smartphone className="h-10 w-10 text-[#0059bb] dark:text-sky-400 animate-bounce mb-3 rotate-90" />
        <h3 className="text-sm font-black text-slate-900 dark:text-white font-display">
          {chrome.rotateTitle}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-1">
          {chrome.rotateDesc}
        </p>
      </div>

      {/* Hairline Header Bar */}
      <header className="w-full h-14 px-4 sm:px-6 lg:px-10 flex justify-between items-center gap-3 bg-[#fffefb]/90 dark:bg-[#05070b]/90 border-b border-slate-200/75 dark:border-slate-800/75 backdrop-blur-md sticky top-0 z-30 select-none">
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/"
            className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-1.5 font-display tracking-tight hover:opacity-85 transition-opacity whitespace-nowrap"
            title={chrome.brandTitle}
          >
            <span className="text-[#0059bb] dark:text-sky-400">XP</span> English
            <span className="text-amber-500 font-normal">|</span>
            <span className="text-amber-500">XP Voca</span>
          </Link>
        </div>

        {/* Unboxed Inline Bilingual Switcher (Rule 14: direct 2-option control, zero box) */}
        <div
          role="group"
          aria-label={chrome.langAria}
          className="flex items-center gap-1.5 text-xs whitespace-nowrap"
        >
          <Globe className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 mr-0.5 shrink-0" aria-hidden="true" />
          <button
            type="button"
            aria-pressed={lang === "vi"}
            onClick={() => onLangChange("vi")}
            className={`px-1 py-1 rounded transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#0059bb]/25 ${
              lang === "vi"
                ? "font-bold text-[#0059bb] dark:text-sky-400"
                : "font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            Tiếng Việt
          </button>
          <span className="text-slate-300 dark:text-slate-700 select-none" aria-hidden="true">
            /
          </span>
          <button
            type="button"
            aria-pressed={lang === "en"}
            onClick={() => onLangChange("en")}
            className={`px-1 py-1 rounded transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[#0059bb]/25 ${
              lang === "en"
                ? "font-bold text-[#0059bb] dark:text-sky-400"
                : "font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            English
          </button>
        </div>
      </header>

      {/* Unboxed 2-Column Reading Split */}
      <PageEntranceWrapper
        className="flex-1 flex flex-col justify-center items-center px-5 py-7 sm:px-8 lg:py-10 w-full max-w-6xl mx-auto z-10"
        suppressHydrationWarning
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
          {/* Left Column: Unboxed Editorial Capabilities & Community Proof (Desktop) */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-start gap-7 pr-8 xl:pr-10 text-left select-none">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#0059bb] dark:text-sky-400">
              {showcase.kicker}
            </span>

            <div className="space-y-3">
              <h1 className="text-[30px] xl:text-[34px] font-black leading-[1.16] text-slate-900 dark:text-white tracking-tight font-display">
                {showcase.heroTitleLead}
                <span className="block mt-1 text-[#0059bb] dark:text-sky-400">
                  {showcase.heroTitleAccent}
                </span>
              </h1>
              <p className="text-sm xl:text-[15px] text-slate-600 dark:text-slate-400 max-w-md font-medium leading-relaxed">
                {showcase.heroDesc}
              </p>
            </div>

            {/* Unboxed 2x2 Capability Strip (Hairline-Anchored) */}
            <div className="w-full max-w-lg pt-6 border-t border-slate-200/75 dark:border-slate-800/75 grid grid-cols-2 gap-x-8 gap-y-5">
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
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Unboxed Community Proof Row */}
            <div className="w-full max-w-lg pt-5 border-t border-slate-200/75 dark:border-slate-800/75 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2 overflow-hidden shrink-0">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/80 dark:text-blue-200 font-black text-[11px] ring-2 ring-[#fffefb] dark:ring-[#05070b]">
                    M
                  </span>
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/80 dark:text-amber-200 font-black text-[11px] ring-2 ring-[#fffefb] dark:ring-[#05070b]">
                    H
                  </span>
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/80 dark:text-emerald-200 font-black text-[11px] ring-2 ring-[#fffefb] dark:ring-[#05070b]">
                    L
                  </span>
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-violet-100 text-violet-700 dark:bg-violet-900/80 dark:text-violet-200 font-black text-[11px] ring-2 ring-[#fffefb] dark:ring-[#05070b]">
                    K
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {showcase.learnersCount}
                    </span>
                  </div>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {showcase.learnersDesc}
                  </p>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-xs font-bold shrink-0">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>4.9 / 5</span>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Unboxed Auth Sheet separated by vertical desktop hairline */}
          <div className="lg:col-span-6 w-full lg:border-l lg:border-slate-200/75 dark:lg:border-slate-800/75 lg:pl-12 xl:pl-16 flex justify-center items-center">
            <div className="w-full max-w-[400px]">{children}</div>
          </div>
        </div>
      </PageEntranceWrapper>

      {/* Hairline Footer */}
      <footer className="w-full flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-0 px-4 sm:px-8 lg:px-10 py-4 border-t border-slate-200/75 dark:border-slate-800/75 bg-[#fffefb]/90 dark:bg-[#05070b]/90 backdrop-blur-md z-10 text-center sm:text-left select-none">
        <div className="hidden sm:flex items-center gap-2">
          <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1 font-display tracking-tight">
            <span className="text-[#0059bb] dark:text-sky-400">XP</span> English
            <span className="text-amber-500 font-normal">|</span>
            <span className="text-amber-500">XP Voca</span>
          </div>
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 w-full sm:w-auto text-center sm:text-right">
          {chrome.copyright}
        </p>
      </footer>
    </div>
  );
}
