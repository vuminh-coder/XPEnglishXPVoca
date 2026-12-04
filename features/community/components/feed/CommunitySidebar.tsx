"use client";

import React from "react";
import Link from "next/link";
import { Trophy, Users, ArrowRight } from "lucide-react";
import { UserAvatar, formatCleanName } from "@/shared/components/feedback/UserAvatar";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/SkeletonLoaders";
import { useSidebarData } from "../../hooks/useSidebarData";

interface CommunitySidebarProps {
  user?: any;
}

export const CommunitySidebar: React.FC<CommunitySidebarProps> = ({ user }) => {
  const { topLearners, studyGroups, loading } = useSidebarData(user);

  return (
    <aside className="space-y-5 divide-y divide-[var(--xp-border)] [&>*:not(:first-child)]:pt-5">
      {/* Section 1: Weekly Top 3 Sync */}
      <section aria-label="Top 3 học viên tuần này" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-muted-theme">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Dẫn Đầu Tuần Này</span>
          </div>
          <Link
            href="/community/leaderboard"
            className="text-[0.6875rem] font-bold text-brand-text hover:underline inline-flex items-center gap-0.5"
          >
            <span>Chi tiết</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-2.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2.5">
                  <ShimmerCircle className="w-7 h-7" />
                  <ShimmerBox className="h-3.5 w-24 rounded" />
                </div>
                <ShimmerBox className="h-3.5 w-14 rounded" />
              </div>
            ))}
          </div>
        ) : topLearners.length === 0 ? (
          <p className="text-xs text-sub">
            Chưa có dữ liệu bảng xếp hạng tuần này.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--xp-border)]">
            {topLearners.map((learner, idx) => {
              const name = formatCleanName(learner.fullName || learner.username || "Học viên XP");
              return (
                <li
                  key={learner.id || idx}
                  className="py-2.5 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-5 text-center font-mono text-xs font-black shrink-0 ${
                        idx === 0
                          ? "text-amber-600 dark:text-amber-400"
                          : idx === 1
                          ? "text-sub"
                          : "text-orange-600 dark:text-orange-400"
                      }`}
                    >
                      #{learner.rank || idx + 1}
                    </span>
                    <UserAvatar
                      avatar={learner.avatar}
                      avatarUrl={learner.avatarUrl}
                      emoji={learner.avatarEmoji}
                      name={name}
                      size="w-7 h-7"
                      className="shrink-0"
                    />
                    <span className="text-xs font-bold text-main truncate">
                      {name}
                      {learner.isCurrentUser && (
                        <span className="ml-1 text-[0.625rem] font-extrabold text-brand-text">
                          (Bạn)
                        </span>
                      )}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold tabular-nums text-brand-text shrink-0">
                    {Number(learner.xp || 0).toLocaleString("vi-VN")} XP
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Section 2: Active Study Groups */}
      <section aria-label="Câu lạc bộ học tập nổi bật" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-muted-theme">
            <Users className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
            <span>Nhóm Học Nổi Bật</span>
          </div>
          <Link
            href="/community/groups"
            className="text-[0.6875rem] font-bold text-brand-text hover:underline inline-flex items-center gap-0.5"
          >
            <span>Tất cả</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="divide-y divide-[var(--xp-border)]">
            {[0, 1, 2].map((i) => (
              <div key={i} className="py-2.5 flex items-center justify-between gap-2.5">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <ShimmerBox className="h-3.5 w-36 rounded" />
                  <ShimmerBox className="h-2.5 w-24 rounded" />
                </div>
                <ShimmerBox className="h-7 w-18 rounded-lg shrink-0" />
              </div>
            ))}
          </div>
        ) : studyGroups.length === 0 ? (
          <p className="text-xs text-sub">
            Chưa có câu lạc bộ nào được tạo.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--xp-border)]">
            {studyGroups.map((group) => (
              <li key={group.id} className="py-2.5 flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-main truncate">
                    {group.name}
                  </p>
                  <p className="text-[0.6875rem] font-medium text-sub">
                    {group.memberCount} thành viên · {group.tag || "Cộng đồng"}
                  </p>
                </div>
                <Link
                  href="/community/groups"
                  className="h-7 px-2.5 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-main hover:text-brand-text text-[0.6875rem] font-semibold inline-flex items-center shrink-0 transition-colors"
                >
                  {group.joined ? "Đã tham gia" : "Xem nhóm"}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </aside>
  );
};
