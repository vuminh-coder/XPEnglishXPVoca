"use client";

import React from "react";
import Link from "next/link";
import {
  MessageSquare,
  Trophy,
  UserPlus,
  Users,
  PenSquare,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import type { CommunityTab } from "../../types";

interface CommunityWorkspaceHeaderProps {
  activeTab: CommunityTab;
  onChangeTab: (tab: CommunityTab) => void;
  isAuthenticatedUser?: boolean;
  onFocusPostComposer?: () => void;
  onFocusFriendSearch?: () => void;
  onFocusGroupCreate?: () => void;
}

const COMMUNITY_TABS: {
  id: CommunityTab;
  label: string;
  Icon: typeof Trophy;
  accentClass: string;
}[] = [
  { id: "FEED", label: "Bảng Tin", Icon: MessageSquare, accentClass: "text-brand-text" },
  { id: "LEADERBOARD", label: "Xếp Hạng", Icon: Trophy, accentClass: "text-amber-500" },
  { id: "FRIENDS", label: "Bạn Bè", Icon: UserPlus, accentClass: "text-sky-600 dark:text-sky-400" },
  { id: "GROUPS", label: "Nhóm Học", Icon: Users, accentClass: "text-indigo-500 dark:text-indigo-400" },
];

const TAB_HEADINGS: Record<CommunityTab, { title: string; subtitle: string }> = {
  FEED: {
    title: "Cộng Đồng Học Tập",
    subtitle: "Chia sẻ kinh nghiệm học từ vựng, mẹo thi TOEIC/IELTS cùng cộng đồng XP English",
  },
  LEADERBOARD: {
    title: "Bảng Xếp Hạng Học Viên",
    subtitle: "Vinh danh top học viên tích lũy XP và thời gian luyện tập nổi bật · Reset 23:59 Chủ Nhật",
  },
  FRIENDS: {
    title: "Bạn Đồng Hành Học Tập",
    subtitle: "Kết nối bạn bè để duy trì chuỗi streak đôi và thi đấu từ vựng 1v1",
  },
  GROUPS: {
    title: "Câu Lạc Bộ & Nhóm Học",
    subtitle: "Tham gia nhóm luyện thi theo chủ đề và theo dõi bảng xếp hạng nội bộ nhóm",
  },
};

const HEADER_BTN_CLASS =
  "h-8 px-3 rounded-lg bg-canvas-subtle hover:bg-surface-hover border border-theme text-main hover:text-brand-text text-xs font-semibold inline-flex items-center gap-1.5 transition-colors active:scale-95 cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]";

/**
 * Editorial Workspace Header đồng bộ chuẩn Analytics & Dashboard:
 * Tiêu đề phẳng + nút hành động phụ viền hairline gọn nhẹ (không lạm dụng CTA xanh to).
 */
export const CommunityWorkspaceHeader: React.FC<CommunityWorkspaceHeaderProps> = ({
  activeTab,
  onChangeTab,
  isAuthenticatedUser = false,
  onFocusPostComposer,
  onFocusFriendSearch,
  onFocusGroupCreate,
}) => {
  const { title, subtitle } = TAB_HEADINGS[activeTab];

  const renderHeaderAction = () => {
    if (activeTab === "LEADERBOARD") {
      return (
        <Link href="/study/practice" className={HEADER_BTN_CLASS}>
          <span>Vào luyện tập</span>
          <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
        </Link>
      );
    }

    if (activeTab === "FEED") {
      return (
        <button type="button" onClick={onFocusPostComposer} className={HEADER_BTN_CLASS}>
          <PenSquare className="w-3.5 h-3.5 opacity-80" />
          <span>Viết bài</span>
        </button>
      );
    }

    if (activeTab === "FRIENDS") {
      if (!isAuthenticatedUser) return null;
      return (
        <button type="button" onClick={onFocusFriendSearch} className={HEADER_BTN_CLASS}>
          <UserPlus className="w-3.5 h-3.5 opacity-80" />
          <span>Tìm bạn</span>
        </button>
      );
    }

    if (activeTab === "GROUPS") {
      return (
        <button type="button" onClick={onFocusGroupCreate} className={HEADER_BTN_CLASS}>
          <Plus className="w-3.5 h-3.5 opacity-80" />
          <span>Tạo nhóm</span>
        </button>
      );
    }

    return null;
  };

  return (
    <div className="space-y-3 border-b border-slate-200/80 dark:border-slate-800/80">
      {/* Row 1: Page Title & Crisp Hairline Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-display leading-tight">
            {title}
          </h1>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
            {subtitle}
          </p>
        </div>

        <div className="hidden sm:flex items-center shrink-0">
          {renderHeaderAction()}
        </div>
      </div>

      {/* Row 2: 4 Community Navigation Underline Tabs (Visible on Desktop & Mobile) */}
      <div
        role="tablist"
        aria-label="Điều hướng Cộng đồng XP English"
        className="flex items-center gap-3.5 sm:gap-7 -mb-px overflow-x-auto no-scrollbar"
      >
        {COMMUNITY_TABS.map(({ id, label, Icon, accentClass }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeTab(id)}
              className={`relative min-h-[2.25rem] sm:min-h-0 pb-2.5 pt-1 text-xs sm:text-[0.8125rem] flex items-center gap-1.5 whitespace-nowrap cursor-pointer select-none transition-colors border-b-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)] ${
                isActive
                  ? "border-brand text-brand-text font-extrabold"
                  : "border-transparent text-sub hover:text-main font-semibold"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "" : accentClass}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
