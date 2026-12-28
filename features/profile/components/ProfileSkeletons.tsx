"use client";

import React, { type CSSProperties } from "react";
import { Award, BookOpen, Clock, Flame, ShieldCheck } from "lucide-react";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { AppTopHeaderSkeleton } from "@/shared/components/feedback/AppTopHeaderSkeleton";
import { ProfileSuiteNavTabs } from "@/shared/components/layout/nav-tabs/ProfileSuiteNavTabs";

function ProfileWorkspaceHeaderSkeleton({ title }: { title?: string }) {
  if (title) {
    return (
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme">
        <div
          aria-hidden="true"
          className="font-display text-xl sm:text-2xl font-black text-main leading-tight tracking-tight pb-1 sm:pb-3"
        >
          {title}
        </div>

        <div className="-mb-px shrink-0 overflow-x-auto no-scrollbar">
          <ProfileSuiteNavTabs />
        </div>
      </header>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme pb-2.5">
      <ShimmerBox className="h-7 w-40 max-w-full rounded-lg" />

      <div className="flex items-center gap-6 shrink-0">
        <ShimmerBox className="h-4 w-16 rounded" />
        <ShimmerBox className="h-4 w-20 rounded" />
        <ShimmerBox className="h-4 w-16 rounded" />
      </div>
    </div>
  );
}

/**
 * Framed Identity Hero skeleton matching `ProfileHeroCard` layout and pixel heights.
 */
export function ProfileHeroSkeletonSection() {
  return (
    <section
      aria-label="Đang tải tổng quan hồ sơ cá nhân"
      aria-busy="true"
      data-testid="profile-hero-skeleton"
      className="py-1 select-none"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-8">
        <div className="flex items-start justify-between gap-4 min-w-0 flex-1">
          <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
            <ShimmerCircle
              size="w-14 h-14 sm:w-16 sm:h-16"
              className="shrink-0 skeleton-row"
              style={{ "--d": "0ms" } as CSSProperties}
            />
            <div className="space-y-1 min-w-0 flex-1">
              <ShimmerBox
                className="h-[1.75rem] sm:h-[2.0625rem] w-44 max-w-full rounded-lg skeleton-row"
                style={{ "--d": "0ms" } as CSSProperties}
              />
              <ShimmerBox
                className="h-[1.125rem] w-60 max-w-full rounded skeleton-row"
                style={{ "--d": "25ms" } as CSSProperties}
              />
              <ShimmerBox
                className="h-4 w-56 max-w-full rounded skeleton-row"
                style={{ "--d": "50ms" } as CSSProperties}
              />
            </div>
          </div>
          <ShimmerBox
            className="h-10 sm:h-9 w-24 rounded-full shrink-0 skeleton-row"
            style={{ "--d": "50ms" } as CSSProperties}
          />
        </div>

        <div className="lg:w-72 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-theme lg:pl-6 space-y-1.5 shrink-0">
          <div className="flex items-baseline justify-between gap-2">
            <ShimmerBox
              className="h-4 w-28 rounded skeleton-row"
              style={{ "--d": "100ms" } as CSSProperties}
            />
            <ShimmerBox
              className="h-5 w-16 rounded skeleton-row"
              style={{ "--d": "100ms" } as CSSProperties}
            />
          </div>
          <ShimmerBox
            className="h-1.5 w-full rounded-full skeleton-row"
            style={{ "--d": "120ms" } as CSSProperties}
          />
          <div className="flex items-center justify-between">
            <ShimmerBox
              className="h-4 w-24 rounded skeleton-row"
              style={{ "--d": "150ms" } as CSSProperties}
            />
            <ShimmerBox
              className="h-4 w-9 rounded skeleton-row"
              style={{ "--d": "150ms" } as CSSProperties}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

const FRAMED_METRIC_SLOTS = [
  { label: "Từ đã học", Icon: BookOpen, tile: "bg-brand-tint text-brand-text" },
  { label: "Chuỗi Streak", Icon: Flame, tile: "bg-amber-tint text-amber-text" },
  { label: "Thời gian học", Icon: Clock, tile: "bg-emerald-tint text-emerald-text" },
  { label: "Huy hiệu", Icon: Award, tile: "bg-brand-tint text-brand-text" },
] as const;

/**
 * Framed 4-column metrics skeleton: border, tinted icon tiles, and labels remain visible immediately
 * while numeric values load inside with top-down stagger.
 */
export function ProfileMetricsSkeletonSection() {
  return (
    <section
      aria-label="Đang tải chỉ số học tập cốt lõi"
      aria-busy="true"
      className="py-2 border-t border-theme grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3.5 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] select-none"
    >
      {FRAMED_METRIC_SLOTS.map(({ label, Icon, tile }, idx) => (
        <div
          key={label}
          data-testid="profile-metric-skeleton"
          style={{ "--d": `${Math.min(idx + 3, 10) * 50}ms` } as CSSProperties}
          className={`skeleton-row py-1 flex items-center gap-3 min-w-0 ${
            idx === 0
              ? "lg:pr-5"
              : idx === FRAMED_METRIC_SLOTS.length - 1
              ? "lg:pl-5"
              : "lg:px-5"
          }`}
        >
          <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${tile}`}>
            <Icon className="w-4.5 h-4.5 sm:w-5 sm:h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 flex-1 min-w-0">
            <ShimmerBox className="h-5 sm:h-[1.5625rem] w-20 max-w-full rounded" />
            <div className="text-xs text-sub font-semibold leading-tight mt-0.5 truncate">
              {label}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}

/**
 * Framed Desk Split (8 / 4) skeleton keeping structural borders, section titles, and quick links mounted.
 */
export function ProfileDeskSplitSkeletonSection() {
  return (
    <div
      aria-busy="true"
      className="-mx-3 sm:-mx-6 lg:mx-0 border-t lg:border-b border-theme grid grid-cols-1 lg:grid-cols-12 items-stretch select-none"
    >
      <div className="lg:col-span-8 flex flex-col divide-y divide-[var(--xp-border)] bg-canvas min-w-0">
        {/* Skills panel */}
        <div className="px-4 sm:px-6 py-5 sm:py-6 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-main">
              Phân bổ kỹ năng
            </span>
            <span className="text-xs font-semibold text-brand-text">Xem thống kê</span>
          </div>
          <div className="divide-y divide-[var(--xp-border)]">
            {[0, 1].map((rowIdx) => (
              <div
                key={rowIdx}
                data-testid="profile-skill-skeleton-row"
                style={{ "--d": `${Math.min(7 + rowIdx, 12) * 50}ms` } as CSSProperties}
                className="skeleton-row py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4"
              >
                <div className="flex items-center justify-between sm:w-52 shrink-0 gap-2">
                  <ShimmerBox className="h-5 w-32 rounded" />
                  <ShimmerBox className="sm:hidden h-4 w-14 rounded" />
                </div>
                <ShimmerBox className="w-full sm:flex-1 h-2 rounded-full" />
                <ShimmerBox className="hidden sm:block w-24 h-5 rounded shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Achievements highlight panel */}
        <div className="px-4 sm:px-6 py-5 sm:py-6 flex-1 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-main">
              Thành tích
            </span>
            <span className="text-xs font-semibold text-brand-text">Xem tất cả</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {[0, 1].map((aIdx) => (
              <div
                key={aIdx}
                data-testid="profile-achievement-skeleton-row"
                style={{ "--d": `${Math.min(9 + aIdx, 12) * 50}ms` } as CSSProperties}
                className="skeleton-row py-3 border-b border-theme sm:border-b-0 flex items-start gap-3"
              >
                <ShimmerBox className="w-9 h-9 rounded-xl shrink-0" />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <ShimmerBox className="h-5 w-32 rounded" />
                  <ShimmerBox className="h-1.5 w-full rounded-full" />
                  <div className="flex items-center justify-between">
                    <ShimmerBox className="h-4 w-16 rounded" />
                    <ShimmerBox className="h-4 w-12 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inventory panel */}
      <div className="lg:col-span-4 lg:border-l border-t lg:border-t-0 border-theme px-4 sm:px-6 py-5 sm:py-6 bg-canvas min-w-0 space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-display text-base font-bold tracking-tight text-main">
            Kho đồ
          </span>
          <span className="text-xs font-semibold text-brand-text">XP Shop</span>
        </div>
        <div className="divide-y divide-[var(--xp-border)]">
          <div
            data-testid="profile-inventory-skeleton-row"
            style={{ "--d": "500ms" } as CSSProperties}
            className="skeleton-row py-3 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="w-4 h-4 text-brand-text shrink-0" aria-hidden="true" />
              <span className="text-sm font-semibold text-main truncate">
                Bùa Bảo Vệ Streak
              </span>
            </div>
            <ShimmerBox className="h-5 w-6 rounded shrink-0" />
          </div>
          {[0, 1].map((invIdx) => (
            <div
              key={invIdx}
              data-testid="profile-inventory-skeleton-row"
              style={{ "--d": `${Math.min(11 + invIdx, 12) * 50}ms` } as CSSProperties}
              className="skeleton-row py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <ShimmerBox className="w-4 h-4 rounded shrink-0" />
                <ShimmerBox className="h-5 w-36 max-w-full rounded" />
              </div>
              <ShimmerBox className="h-9 sm:h-8 w-20 rounded-full shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 1:1 Unboxed Desk Skeleton matching `app/(dashboard)/profile/page.tsx`.
 */
export function ProfileEditorialSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas text-main pb-24 sm:pb-14 font-sans select-none antialiased">
      <AppTopHeaderSkeleton
        className="lg:hidden"
        showGamificationStats={false}
      />

      <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5">
        <ProfileWorkspaceHeaderSkeleton title="Hồ sơ cá nhân" />
        <ProfileHeroSkeletonSection />
        <ProfileMetricsSkeletonSection />
        <ProfileDeskSplitSkeletonSection />
      </main>
    </div>
  );
}

/**
 * Framed filter bar + 8-cell achievement grid skeleton matching `AchievementCell` line heights 1:1.
 */
export function AchievementsLedgerSkeletonSection() {
  return (
    <div aria-busy="true" className="space-y-4 sm:space-y-5 select-none">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-theme">
        <div className="flex items-center gap-5 sm:gap-6 -mb-px overflow-x-auto max-w-full scrollbar-none">
          {["Tất cả", "Đã đạt", "Chưa đạt"].map((label, idx) => (
            <span
              key={label}
              className={`min-h-[44px] sm:min-h-0 pb-2.5 pt-1 text-xs sm:text-sm border-b-2 whitespace-nowrap shrink-0 inline-flex items-center ${
                idx === 0
                  ? "border-brand text-brand-text font-bold"
                  : "border-transparent text-sub font-medium"
              }`}
            >
              {label}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 pb-2.5 shrink-0">
          <ShimmerBox
            className="h-4 sm:h-5 w-16 rounded skeleton-row"
            style={{ "--d": "0ms" } as CSSProperties}
          />
          <span className="h-4 w-px bg-[var(--xp-border)]" aria-hidden="true" />
          <ShimmerBox
            className="h-4 sm:h-5 w-16 rounded skeleton-row"
            style={{ "--d": "50ms" } as CSSProperties}
          />
        </div>
      </div>

      <div className="-mx-3 sm:-mx-6 lg:mx-0 border-b border-theme grid grid-cols-1 md:grid-cols-2 bg-canvas">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div
            key={i}
            data-testid="achievement-skeleton-cell"
            style={{ "--d": `${Math.min(i, 7) * 50}ms` } as CSSProperties}
            className="skeleton-row px-4 sm:px-6 py-5 border-b border-theme md:odd:border-r md:[&:nth-last-child(-n+2)]:border-b-0 flex items-start gap-3.5 bg-canvas"
          >
            <ShimmerBox className="w-10 h-10 rounded-xl shrink-0" />
            <div className="space-y-2 flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-1">
                  <ShimmerBox className="h-5 sm:h-6 w-40 max-w-full rounded" />
                  <ShimmerBox className="h-4 w-full rounded" />
                </div>
                <ShimmerBox className="h-4 w-14 rounded shrink-0" />
              </div>
              <div className="space-y-1.5 pt-0.5">
                <ShimmerBox className="h-1.5 w-full rounded-full" />
                <div className="flex items-center justify-between gap-2">
                  <ShimmerBox className="h-4 w-16 rounded" />
                  <ShimmerBox className="h-4 w-24 rounded" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 1:1 Unboxed Ledger Skeleton matching `app/(dashboard)/profile/achievements/page.tsx`.
 */
export function AchievementsPageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas text-main pb-24 sm:pb-14 font-sans select-none antialiased">
      <AppTopHeaderSkeleton className="lg:hidden" showGamificationStats={false} />

      <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5">
        <ProfileWorkspaceHeaderSkeleton title="Thành tích" />
        <AchievementsLedgerSkeletonSection />
      </main>
    </div>
  );
}

/**
 * 1:1 Unboxed Desk Skeleton matching `app/(dashboard)/settings/page.tsx`.
 */
export function SettingsPageSkeleton() {
  return (
    <div className="w-full min-h-screen bg-canvas pb-24 sm:pb-14 font-sans select-none antialiased">
      <AppTopHeaderSkeleton className="lg:hidden" showGamificationStats={false} />

      <main className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-5">
        <ProfileWorkspaceHeaderSkeleton />

        {/* Unboxed Flush 7/5 Hairline Desk Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 lg:pr-8 divide-y divide-[var(--xp-border)] min-w-0">
            <div className="pb-6 space-y-5">
              <ShimmerBox className="h-5 w-40 rounded" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <ShimmerBox key={i} className="h-10 sm:h-9 rounded-full" />
                ))}
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <ShimmerBox key={i} className="h-10 sm:h-9 rounded-full" />
                ))}
              </div>
            </div>

            <div className="pt-5 space-y-4">
              <ShimmerBox className="h-9 w-full rounded" />
              <ShimmerBox className="h-9 w-full rounded" />
            </div>
          </div>

          <div className="lg:col-span-5 mt-6 lg:mt-0 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-theme lg:pl-8 divide-y divide-[var(--xp-border)] min-w-0">
            <div className="pb-6 space-y-4">
              <ShimmerBox className="h-5 w-24 rounded" />
              <div className="grid grid-cols-3 gap-2">
                <ShimmerBox className="h-9 rounded-lg" />
                <ShimmerBox className="h-9 rounded-lg" />
                <ShimmerBox className="h-9 rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((idx) => (
                  <ShimmerBox key={idx} className="h-9 rounded-lg" />
                ))}
              </div>
            </div>

            <div className="py-5 divide-y divide-[var(--xp-border)]">
              <ShimmerBox className="h-5 w-32 rounded mb-3" />
              {[1, 2, 3].map((t) => (
                <div key={t} className="py-3 flex items-center justify-between gap-4">
                  <ShimmerBox className="h-4 w-36 rounded" />
                  <ShimmerBox className="h-6 w-11 rounded-full shrink-0" />
                </div>
              ))}
            </div>

            <div className="pt-5 space-y-3">
              <ShimmerBox className="h-4 w-48 rounded" />
              <div className="flex gap-2.5">
                <ShimmerBox className="h-10 sm:h-9 w-32 rounded-full" />
                <ShimmerBox className="h-10 sm:h-9 w-24 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
