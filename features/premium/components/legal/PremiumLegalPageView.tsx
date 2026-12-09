"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { ShopSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { PageEntranceWrapper } from "@/shared/components/feedback/PageEntranceAnimation";
import { LegalDocKey, PREMIUM_LEGAL_DOCS } from "../../constants/legal";

export interface PremiumLegalPageViewProps {
  docKey: LegalDocKey;
}

export function PremiumLegalPageView({ docKey }: PremiumLegalPageViewProps) {
  const doc = PREMIUM_LEGAL_DOCS[docKey];

  return (
    <div
      className="min-h-screen bg-canvas font-sans antialiased text-main"
      suppressHydrationWarning
    >
      <AppTopHeader className="lg:hidden" showGamificationStats={false}>
        <ShopSuiteNavTabs />
      </AppTopHeader>

      <PageEntranceWrapper className="w-full max-w-6xl xl:max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 sm:pb-16 space-y-6">
        {/* Back link & update stamp */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/premium"
            className="inline-flex items-center gap-1.5 min-h-[36px] text-sm font-medium text-brand-text hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-md"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Quay lại Premium</span>
          </Link>

          <span className="text-xs text-sub tabular-nums">
            {doc.updatedLabel}
          </span>
        </div>

        {/* Title + sub-route underline tabs */}
        <header className="space-y-4 border-b border-theme">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-main leading-tight">
              {doc.title}
            </h1>
            <p className="mt-1.5 text-sm text-sub max-w-2xl">
              {doc.summary}
            </p>
          </div>

          <nav aria-label="Tài liệu pháp lý Premium" className="flex items-center gap-6 -mb-px">
            <Link
              href="/premium/terms"
              aria-current={docKey === "terms" ? "page" : undefined}
              className={`inline-flex items-center min-h-[40px] border-b-2 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                docKey === "terms"
                  ? "border-brand text-brand-text font-semibold"
                  : "border-transparent text-sub hover:text-main"
              }`}
            >
              Điều khoản sử dụng
            </Link>
            <Link
              href="/premium/privacy"
              aria-current={docKey === "privacy" ? "page" : undefined}
              className={`inline-flex items-center min-h-[40px] border-b-2 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                docKey === "privacy"
                  ? "border-brand text-brand-text font-semibold"
                  : "border-transparent text-sub hover:text-main"
              }`}
            >
              Chính sách bảo mật
            </Link>
          </nav>
        </header>

        {/* Balanced 2-column reading workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <aside className="lg:col-span-4 lg:sticky lg:top-6">
            <nav aria-label="Mục lục tài liệu" className="space-y-2">
              <div className="text-xs font-semibold text-sub pb-2 border-b border-theme">
                Mục lục
              </div>
              <ol className="space-y-1">
                {doc.sections.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex items-center min-h-[36px] px-2 -mx-2 rounded-lg text-sm text-sub hover:text-main hover:bg-canvas-subtle transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                    >
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          <div className="lg:col-span-8 lg:border-l lg:border-theme lg:pl-8 divide-y divide-[var(--xp-border)]">
            {doc.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                className="py-5 first:pt-0 last:pb-0 space-y-3 scroll-mt-20"
              >
                <h2
                  id={`${section.id}-heading`}
                  className="font-display text-lg font-bold text-main"
                >
                  {section.heading}
                </h2>

                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-sm text-sub leading-relaxed max-w-2xl"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2 pt-1 max-w-2xl">
                    {section.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-sm text-main"
                      >
                        <Check
                          className="w-4 h-4 text-emerald-text shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.contactEmail && (
                  <div>
                    <a
                      href={`mailto:${section.contactEmail}`}
                      className="inline-flex items-center min-h-[36px] text-sm font-medium text-brand-text hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded"
                    >
                      {section.contactEmail}
                    </a>
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      </PageEntranceWrapper>
    </div>
  );
}
