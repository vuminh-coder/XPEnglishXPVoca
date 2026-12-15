"use client";

import React from "react";
import { Gift } from "lucide-react";

const WEEKLY_REWARDS = [
  { rank: "Top 1", reward: "+200 Vàng · Huy hiệu Vô địch", accent: "text-amber-text" },
  { rank: "Top 2", reward: "+120 Vàng · Huy hiệu Á quân", accent: "text-main" },
  { rank: "Top 3", reward: "+80 Vàng · Huy hiệu Tinh anh", accent: "text-amber-accent" },
  { rank: "Top 4–10", reward: "+30 Vàng · Quà khích lệ", accent: "text-emerald-text" },
];

export const LeaderboardWeeklyRewardsWidget: React.FC = () => {
  return (
    <section aria-label="Phần thưởng đua top tuần" className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sub">
          <Gift className="w-4 h-4 text-amber-accent" />
          <span>Thưởng Đua Top Tuần</span>
        </div>
        <span className="text-[0.6875rem] font-medium text-muted-theme">
          Chủ Nhật 23:59
        </span>
      </div>

      <ul className="divide-y divide-[var(--xp-border)]">
        {WEEKLY_REWARDS.map((tier) => (
          <li
            key={tier.rank}
            className="py-2 flex items-center justify-between gap-2 text-xs"
          >
            <span className={`font-extrabold ${tier.accent}`}>{tier.rank}</span>
            <span className="font-medium text-sub text-right">
              {tier.reward}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
