"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3, ShoppingBag, Swords, Trophy } from "lucide-react";

const SHORTCUTS = [
  { href: "/analytics", label: "Thống kê học tập", Icon: BarChart3 },
  { href: "/study/pvp", label: "Đấu trường PvP", Icon: Swords },
  { href: "/shop", label: "Cửa hàng XP", Icon: ShoppingBag },
  { href: "/community/leaderboard", label: "Bảng xếp hạng", Icon: Trophy },
];

export function ProfileQuickLinks() {
  return (
    <section aria-label="Lối tắt nhanh" className="space-y-2.5">
      <h2 className="font-display text-base font-bold tracking-tight text-main">
        Lối tắt học tập
      </h2>

      <div className="divide-y divide-[var(--xp-border)]">
        {SHORTCUTS.map(({ href, label, Icon }) => (
          <Link
            key={href}
            href={href}
            className="min-h-[44px] py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-sub hover:text-brand-text transition-colors group"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon className="w-4 h-4 text-muted-theme group-hover:text-brand-text transition-colors shrink-0" />
              <span className="truncate">{label}</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-muted-theme group-hover:text-brand-text shrink-0" />
          </Link>
        ))}
      </div>
    </section>
  );
}
