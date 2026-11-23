"use client";

import React from "react";
import Link from "next/link";
import { Award, ArrowUpRight } from "lucide-react";
import { LeaderboardUser } from "../../types";
import type { LeaderboardCriterion, LeaderboardPeriod } from "../../hooks/useLeaderboardData";

interface LeaderboardUserStatusWidgetProps {
  currentUserItem?: LeaderboardUser;
  userRankNum: number | string;
  period: LeaderboardPeriod;
  criterion: LeaderboardCriterion;
  isAuthenticatedUser: boolean;
}

const PERIOD_RANK_LABELS: Record<LeaderboardPeriod, string> = {
  week: "Hạng tuần này",
  month: "Hạng tháng này",
  all: "Hạng mọi thời đại",
};

const CRITERION_METRIC_LABELS: Record<LeaderboardPeriod, Record<LeaderboardCriterion, string>> = {
  week: { xp: "XP tuần này", time: "Phút học tuần" },
  month: { xp: "XP tháng này", time: "Phút học tháng" },
  all: { xp: "Tổng điểm XP", time: "Tổng phút học" },
};

export const LeaderboardUserStatusWidget: React.FC<LeaderboardUserStatusWidgetProps> = ({
  currentUserItem,
  userRankNum,
  period,
  criterion,
  isAuthenticatedUser,
}) => {
  const rankLabel = PERIOD_RANK_LABELS[period];
  const metricLabel = CRITERION_METRIC_LABELS[period][criterion];

  const metricValue = currentUserItem
    ? criterion === "xp"
      ? Number(currentUserItem.xp || 0)
      : Number(currentUserItem.minutesStudied || 0)
    : 0;
  const metricUnit = criterion === "xp" ? "XP" : "phút";

  return (
    <section aria-label="Thứ hạng hiện tại của bạn" className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Award className="w-4 h-4 text-[#0059bb] dark:text-sky-400" />
          <span>Vị trí của bạn</span>
        </div>
        {isAuthenticatedUser && currentUserItem && (
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            Đang xếp hạng
          </span>
        )}
      </div>

      {!isAuthenticatedUser ? (
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
            Bạn đang xem bảng xếp hạng với tư cách Khách. Đăng nhập để lưu XP và ghi danh cạnh tranh top đầu.
          </p>
          <Link
            href="/login"
            className="w-full h-8 px-3 rounded-lg bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:text-[#0059bb] dark:hover:text-sky-400 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Đăng nhập để lưu hạng</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {rankLabel}
              </div>
              <div className="mt-0.5 text-2xl font-black tabular-nums text-slate-900 dark:text-white leading-tight">
                {currentUserItem ? `#${userRankNum}` : "-"}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {metricLabel}
              </div>
              <div className="mt-0.5 text-2xl font-black tabular-nums text-[#0059bb] dark:text-sky-400 leading-tight">
                {metricValue.toLocaleString("vi-VN")}{" "}
                <span className="text-xs font-bold">{metricUnit}</span>
              </div>
            </div>
          </div>

          {!currentUserItem && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
              Bạn chưa ghi nhận hoạt động trong chu kỳ này. Hãy hoàn thành 1 bài học để góp mặt.
            </p>
          )}

          {/* Mobile-only quick practice link */}
          <Link
            href="/study/practice"
            className="sm:hidden w-full h-8 px-3 rounded-lg bg-[#f5f7fa] hover:bg-slate-200/75 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 hover:text-[#0059bb] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Vào luyện tập</span>
            <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
          </Link>
        </div>
      )}
    </section>
  );
};
