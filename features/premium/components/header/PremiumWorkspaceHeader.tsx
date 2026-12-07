"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, Crown, ReceiptText, ShoppingBag, Sparkles } from "lucide-react";
import { useUserStore } from "@/stores/userStore";
import {
  PAYMENTS_CLOSED_CTA_LABEL,
  PAYMENTS_CLOSED_NOTICE_TEXT,
} from "../../constants";
import type { PlanKey, PremiumTab } from "../../types";

export interface PremiumWorkspaceHeaderProps {
  activeTab: PremiumTab;
  onChangeTab: (tab: PremiumTab) => void;
  selectedPlanKey?: PlanKey;
  pendingOrdersCount?: number;
  paymentsEnabled?: boolean;
}

const TABS: {
  id: PremiumTab;
  label: string;
  Icon: typeof Crown;
  iconClass: string;
}[] = [
  { id: "plans", label: "Bảng giá", Icon: Crown, iconClass: "text-amber-500" },
  {
    id: "comparison",
    label: "So sánh & Pro",
    Icon: Sparkles,
    iconClass: "text-brand-text",
  },
  {
    id: "orders",
    label: "Giao dịch & FAQ",
    Icon: ReceiptText,
    iconClass: "text-emerald-500 dark:text-emerald-400",
  },
];

const HEADER_LINK_CLASS =
  "h-8 px-3 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-sub hover:text-brand-text text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]";

/**
 * Editorial Workspace Header của `/premium`: đồng bộ chuẩn `/analytics` và `/community`
 * (ẩn AppTopHeader trên Desktop, tiêu đề + nút phụ viền hairline + dải tab gạch chân).
 */
export function PremiumWorkspaceHeader({
  activeTab,
  onChangeTab,
  selectedPlanKey = "yearly",
  pendingOrdersCount = 0,
  paymentsEnabled = false,
}: PremiumWorkspaceHeaderProps) {
  const user = useUserStore((s) => s.user);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const nextIdx =
      e.key === "ArrowRight" ? (idx + 1) % TABS.length : (idx - 1 + TABS.length) % TABS.length;
    onChangeTab(TABS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <header className="space-y-3 border-b border-theme">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-black text-main font-display leading-tight tracking-tight">
              Gói Hội Viên <span className="text-brand-text">XP Pro</span>
            </h1>
          </div>
          <p className="text-xs sm:text-sm font-medium text-sub mt-0.5 max-w-2xl leading-relaxed">
            Đặc quyền X2 XP cho hoạt động học tập, tặng Khiên bảo hộ Streak, trang bị Cú Vàng và huy hiệu PRO.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <Link href="/shop" className={HEADER_LINK_CLASS}>
            <ShoppingBag className="w-3.5 h-3.5 text-purple-500" />
            <span>Cửa hàng XP</span>
          </Link>
          {paymentsEnabled ? (
            <Link href={`/premium/checkout?plan=${selectedPlanKey}`} className={HEADER_LINK_CLASS}>
              <span>{user?.isPremium ? "Gia hạn VIP" : "Thanh toán đơn hàng"}</span>
              <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
            </Link>
          ) : (
            <>
              <button
                type="button"
                disabled
                aria-describedby="premium-header-payments-closed-notice"
                className="h-8 px-3 rounded-lg bg-canvas-subtle border border-theme text-muted-theme text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-not-allowed select-none"
              >
                <span>{PAYMENTS_CLOSED_CTA_LABEL}</span>
              </button>
              <span id="premium-header-payments-closed-notice" className="sr-only">
                {PAYMENTS_CLOSED_NOTICE_TEXT}
              </span>
            </>
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Nội dung gói hội viên XP Pro"
        className="flex items-center gap-3.5 sm:gap-7 -mb-px overflow-x-auto no-scrollbar"
      >
        {TABS.map(({ id, label, Icon, iconClass }, idx) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`premium-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`premium-panel-${id}`}
              onClick={() => onChangeTab(id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`relative pb-2.5 pt-1 text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer select-none transition-colors border-b-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                isActive
                  ? "border-brand text-brand-text font-extrabold"
                  : "border-transparent text-sub hover:text-main font-semibold"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "" : iconClass}`} />
              <span>{label}</span>
              {id === "orders" && pendingOrdersCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[0.6875rem] font-bold bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 tabular-nums">
                  {pendingOrdersCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}
