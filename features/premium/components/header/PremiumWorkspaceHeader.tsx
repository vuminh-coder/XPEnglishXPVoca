"use client";

import React from "react";
import { Receipt, ShieldCheck } from "lucide-react";
import { formatDate } from "@/shared/utils/formatDate";

export interface PremiumWorkspaceHeaderProps {
  showOrders: boolean;
  onToggleOrders: () => void;
  isPremium?: boolean;
  premiumTier?: string | null;
  premiumExpiresAt?: string | null;
}

function safeFormatExpiry(value?: string | null): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return formatDate(value);
}

export function PremiumWorkspaceHeader({
  showOrders,
  onToggleOrders,
  isPremium = false,
  premiumTier,
  premiumExpiresAt,
}: PremiumWorkspaceHeaderProps) {
  const formattedExpiry = safeFormatExpiry(premiumExpiresAt);

  return (
    <div className="space-y-4">
      <header className="pb-4 border-b border-theme flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-main leading-tight">
            Nâng cấp Premium
          </h1>
        </div>

        <button
          type="button"
          onClick={onToggleOrders}
          aria-expanded={showOrders}
          aria-controls="premium-orders-panel"
          className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
            showOrders
              ? "border-brand text-brand-text bg-brand-tint/45"
              : "border-theme text-sub hover:text-main hover:bg-canvas-subtle"
          }`}
        >
          <Receipt className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Lịch sử giao dịch</span>
        </button>
      </header>

      {isPremium && (
        <div
          role="status"
          className="rounded-xl border border-emerald-accent/35 bg-emerald-tint/60 px-4 py-3 flex items-start gap-3"
        >
          <ShieldCheck
            className="w-5 h-5 text-emerald-text shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="min-w-0 text-sm">
            <div className="font-semibold text-emerald-text">
              Đang kích hoạt Premium
            </div>
            <p className="text-xs text-sub mt-0.5 tabular-nums">
              {formattedExpiry
                ? `Hết hạn ngày ${formattedExpiry}. Gia hạn thêm sẽ cộng dồn thời hạn.`
                : premiumTier === "lifetime"
                ? "Không giới hạn thời hạn sử dụng."
                : "Tài khoản đang có quyền lợi Premium."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
