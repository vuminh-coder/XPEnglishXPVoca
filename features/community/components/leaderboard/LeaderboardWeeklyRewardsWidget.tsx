"use client";

import React from "react";
import { Gift } from "lucide-react";

const WEEKLY_REWARDS = [
  { rank: "Top 1", reward: "+200 Vàng · Huy hiệu Vô địch", accent: "text-amber-600 dark:text-amber-400" },
  { rank: "Top 2", reward: "+120 Vàng · Huy hiệu Á quân", accent: "text-slate-700 dark:text-slate-200" },
  { rank: "Top 3", reward: "+80 Vàng · Huy hiệu Tinh anh", accent: "text-orange-600 dark:text-orange-400" },
  { rank: "Top 4–10", reward: "+30 Vàng · Quà khích lệ", accent: "text-emerald-600 dark:text-emerald-400" },
];

export const LeaderboardWeeklyRewardsWidget: React.FC = () => {
  return (
    <section aria-label="Phần thưởng đua top tuần" className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Gift className="w-4 h-4 text-amber-500" />
          <span>Thưởng Đua Top Tuần</span>
        </div>
        <span className="text-[0.6875rem] font-medium text-slate-400 dark:text-slate-500">
          Chủ Nhật 23:59
        </span>
      </div>

      <ul className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
        {WEEKLY_REWARDS.map((tier) => (
          <li
            key={tier.rank}
            className="py-2 flex items-center justify-between gap-2 text-xs"
          >
            <span className={`font-extrabold ${tier.accent}`}>{tier.rank}</span>
            <span className="font-medium text-slate-600 dark:text-slate-300 text-right">
              {tier.reward}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
