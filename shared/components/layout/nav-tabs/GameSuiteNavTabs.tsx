"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Gamepad2, Swords, Trophy } from "lucide-react";

export interface GameSuiteNavTabsProps {
  className?: string;
}

export function GameSuiteNavTabs({ className = "" }: GameSuiteNavTabsProps) {
  const pathname = usePathname();

  const isGamesActive =
    pathname === "/study/games" || pathname?.startsWith("/study/games/");
  const isPvpActive =
    pathname === "/study/pvp" || pathname?.startsWith("/study/pvp/");
  const isLeaderboardActive =
    pathname === "/community/leaderboard" ||
    pathname === "/leaderboard" ||
    pathname?.startsWith("/community/leaderboard/");
  const isPracticeActive =
    pathname === "/vocabulary" ||
    pathname?.startsWith("/vocabulary/") ||
    pathname === "/study/practice" ||
    pathname?.startsWith("/study/practice/");

  const tabs = [
    {
      href: "/study/games",
      label: "Mini Games",
      active: isGamesActive,
      Icon: Gamepad2,
      hideOnSmall: false,
    },
    {
      href: "/study/pvp",
      label: "Đấu trường 1v1",
      active: isPvpActive,
      Icon: Swords,
      hideOnSmall: false,
    },
    {
      href: "/community/leaderboard",
      label: "Xếp hạng",
      active: isLeaderboardActive,
      Icon: Trophy,
      hideOnSmall: true,
    },
    {
      href: "/vocabulary",
      label: "Luyện từ vựng",
      active: isPracticeActive,
      Icon: BookOpen,
      hideOnSmall: true,
    },
  ];

  return (
    <nav
      aria-label="Điều hướng trò chơi và đấu trường"
      className={`hidden sm:inline-flex items-center gap-5 min-w-0 max-w-full max-lg:overflow-x-auto max-lg:scrollbar-none ${className}`}
    >
      {tabs.map(({ href, label, active, Icon, hideOnSmall }) => (
        <Link
          key={href}
          href={href}
          prefetch={true}
          aria-current={active ? "page" : undefined}
          className={`relative h-9 ${
            hideOnSmall ? "hidden md:inline-flex" : "inline-flex"
          } items-center gap-1.5 px-1 text-xs sm:text-sm transition-colors whitespace-nowrap ${
            active
              ? "font-bold text-brand-text"
              : "font-medium text-sub hover:text-main"
          }`}
        >
          <Icon
            className={`w-3.5 h-3.5 shrink-0 ${
              active
                ? "text-brand-text"
                : "text-muted-theme"
            }`}
          />
          <span>{label}</span>
          {active && (
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-brand"
            />
          )}
        </Link>
      ))}
    </nav>
  );
}

export default GameSuiteNavTabs;
