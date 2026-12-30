"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Home, BookOpen, Headphones, Bot, Users, User } from "lucide-react";
import { motion } from "framer-motion";
import { useUiStore } from "@/stores/uiStore";
import { useUserStore } from "@/stores/userStore";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";

function SearchQuerySync({ onSearchChange }: { onSearchChange: (search: string) => void }) {
  const searchParams = useSearchParams();
  React.useEffect(() => {
    onSearchChange(searchParams?.toString() || "");
  }, [searchParams, onSearchChange]);
  return null;
}

interface BottomNavTab {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  isProfile?: boolean;
}

export default function BottomNav() {
  const pathname = usePathname();
  const { sidebarCollapsed, hideBottomNav } = useUiStore();
  const user = useUserStore((s) => s.user);
  const hasCheckedSession = useUserStore((s) => s.hasCheckedSession);
  const isSessionLoading = !user && !hasCheckedSession;
  const [searchStr, setSearchStr] = React.useState("");

  // Hide BottomNav on active exam screen or when studio pages explicitly request it
  const isExamActivePage =
    pathname?.match(/\/study\/exams\/[a-zA-Z0-9_-]+$/) ||
    (pathname === "/study/exam-prep" && sidebarCollapsed) ||
    pathname?.includes("/comprehension");

  const isStudioPracticeRoute = Boolean(
    pathname?.startsWith("/study/listening-speaking") ||
    pathname?.startsWith("/study/dictation") ||
    pathname?.startsWith("/study/listening") ||
    pathname?.startsWith("/study/shadowing") ||
    pathname?.startsWith("/study/reading") ||
    (pathname?.startsWith("/vocabulary") && !pathname.startsWith("/vocabulary/result")) ||
    pathname?.startsWith("/study/practice") ||
    pathname?.startsWith("/study/sentence-builder") ||
    pathname?.startsWith("/study/word-link")
  );

  const hasLessonQuery = Boolean(
    searchStr.includes("id=") ||
    searchStr.includes("lessonId=") ||
    searchStr.includes("theme=") ||
    searchStr.includes("themeId=") ||
    searchStr.includes("unit=") ||
    searchStr.includes("deck=") ||
    searchStr.includes("mode=checkpoint") ||
    pathname?.includes("/comprehension")
  );

  if (
    isExamActivePage ||
    hideBottomNav ||
    (isStudioPracticeRoute && hasLessonQuery)
  ) {
    return (
      <Suspense fallback={null}>
        <SearchQuerySync onSearchChange={setSearchStr} />
      </Suspense>
    );
  }

  const userName = user?.fullName || user?.username || "Học viên XP Voca";

  const tabs: BottomNavTab[] = [
    {
      name: "Trang chủ",
      path: "/dashboard",
      icon: Home,
    },
    {
      name: "Từ vựng",
      path: "/vocabulary",
      icon: BookOpen,
    },
    {
      name: "Nghe – Nói",
      path: "/study/listening-speaking",
      icon: Headphones,
    },
    {
      name: "Hội thoại AI",
      path: "/ai/conversation",
      icon: Bot,
    },
    {
      name: "Cộng đồng",
      path: "/community",
      icon: Users,
    },
    {
      name: "Cá nhân",
      path: "/profile",
      icon: User,
      isProfile: true,
    },
  ];

  return (
    <>
      <Suspense fallback={null}>
        <SearchQuerySync onSearchChange={setSearchStr} />
      </Suspense>
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 pb-[env(safe-area-inset-bottom,0px)] bg-navbar backdrop-blur-md border-t border-theme z-[var(--z-navbar)] select-none"
        aria-label="Mobile navigation"
      >
        <div className="h-[52px] flex items-center justify-around px-1">
          {tabs.map((tab) => {
            const isActive =
              pathname === tab.path ||
              (tab.path !== "/dashboard" && pathname?.startsWith(tab.path)) ||
              (tab.path === "/vocabulary" &&
                (pathname?.startsWith("/study/practice") ||
                  pathname?.startsWith("/study/word-link") ||
                  pathname?.startsWith("/study/sentence-builder") ||
                  pathname?.startsWith("/study/match"))) ||
              (tab.path === "/study/listening-speaking" &&
                (pathname?.startsWith("/study/dictation") ||
                  pathname?.startsWith("/study/shadowing") ||
                  pathname?.startsWith("/study/listening")));
            const Icon = tab.icon;

            return (
              <Link
                key={tab.path}
                href={tab.path}
                aria-current={isActive ? "page" : undefined}
                aria-label={tab.name}
                title={tab.name}
                onMouseEnter={() => prefetchRouteData(tab.path)}
                onTouchStart={() => prefetchRouteData(tab.path)}
                className="relative flex items-center justify-center flex-1 h-full cursor-pointer transition-transform duration-150 active:scale-90 group"
              >
                {/* Top Active Indicator Bar */}
                {isActive && (
                  <motion.div
                    layoutId="fbBottomNavActiveBar"
                    className="absolute top-0 inset-x-2.5 sm:inset-x-3.5 h-[2.5px] bg-brand rounded-b-full shadow-xs"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                  />
                )}

                <div className="relative flex items-center justify-center">
                  {tab.isProfile ? (
                    <div
                      className={`rounded-full p-[2px] transition-all duration-200 flex items-center justify-center bg-surface ${
                        isActive
                          ? "border-2 border-brand ring-2 ring-brand/20 shadow-xs"
                          : "border-2 border-theme-strong group-hover:border-brand/60 opacity-85 group-hover:opacity-100"
                      }`}
                    >
                      <UserAvatar
                        avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                        imageUrl={user?.imageUrl}
                        avatar={(user as any)?.avatar}
                        emoji={user?.avatarEmoji}
                        name={userName}
                        size="w-6 h-6"
                        loading={isSessionLoading}
                      />
                    </div>
                  ) : (
                    <Icon
                      className={`w-[1.375rem] h-[1.375rem] transition-all duration-200 ${
                        isActive
                          ? "text-brand-text stroke-[2.3] scale-105"
                          : "text-muted-theme stroke-[1.8] group-hover:text-main"
                      }`}
                    />
                  )}

                  {/* Optional notification count badge */}
                  {tab.badge && tab.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2 min-w-[0.9375rem] h-[0.9375rem] px-1 rounded-full bg-[var(--color-danger)] text-white text-[0.625rem] font-bold tabular-nums flex items-center justify-center border border-surface pointer-events-none">
                      {tab.badge}
                    </span>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
