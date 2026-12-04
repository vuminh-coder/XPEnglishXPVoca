"use client";

import React from "react";
import { Bot, Crown, FileText, ShieldCheck } from "lucide-react";
import { useUserStore } from "@/stores/userStore";

/**
 * Dải 4 chỉ số tổng quan dạng Editorial Hairline (`divide-x`),
 * đồng bộ 1:1 với `AnalyticsMetricsBar` và `GameHeroBanner`.
 */
export function PremiumMetricsStrip() {
  const user = useUserStore((s) => s.user);
  const isPremium = Boolean(user?.isPremium);
  const tierLabel = user?.premiumTier ? user.premiumTier.toUpperCase() : "VIP";
  const expiresLabel = user?.premiumExpiresAt
    ? new Date(user.premiumExpiresAt).toLocaleDateString("vi-VN")
    : null;

  const items = [
    {
      Icon: Crown,
      wellClass: "bg-amber-500/12 text-amber-600 dark:bg-amber-500/18 dark:text-amber-400",
      value: isPremium ? `PRO ${tierLabel}` : "~2.300 đ/ngày",
      label: isPremium
        ? expiresLabel
          ? `Hạn dùng: ${expiresLabel}`
          : "Kích hoạt trọn đời"
        : "Tiết kiệm 45% gói năm",
    },
    {
      Icon: FileText,
      wellClass: "bg-brand-tint text-brand-text",
      value: "39 đề thi",
      label: "TOEIC & IELTS 4 kỹ năng",
    },
    {
      Icon: Bot,
      wellClass: "bg-purple-500/12 text-purple-600 dark:bg-purple-500/18 dark:text-purple-400",
      value: "Gia sư AI 24/7",
      label: "Chấm IPA & hội thoại AI",
    },
    {
      Icon: ShieldCheck,
      wellClass: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/18 dark:text-emerald-400",
      value: "Hoàn tiền 7 ngày",
      label: "VietQR tự động 10–30s",
    },
  ];

  return (
    <dl
      aria-label="Tổng quan quyền lợi XP Pro"
      className="py-1 grid grid-cols-2 lg:grid-cols-4 gap-x-3.5 gap-y-3 lg:gap-0 lg:divide-x lg:divide-[var(--xp-border)] pb-4 border-b border-theme"
    >
      {items.map(({ Icon, wellClass, value, label }, idx) => (
        <div
          key={value}
          className={`flex items-center gap-2.5 sm:gap-3 min-w-0 ${
            idx === 0
              ? "lg:pr-5"
              : idx === items.length - 1
              ? "lg:pl-5"
              : "lg:px-5"
          }`}
        >
          <span
            aria-hidden="true"
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl ${wellClass} shrink-0 flex items-center justify-center`}
          >
            <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.1]" />
          </span>
          <div className="min-w-0">
            <dd className="text-[0.8125rem] min-[375px]:text-sm sm:text-base font-black text-main font-display tabular-nums leading-tight break-words">
              {value}
            </dd>
            <dt className="text-xs font-medium text-sub leading-snug mt-0.5">
              {label}
            </dt>
          </div>
        </div>
      ))}
    </dl>
  );
}
