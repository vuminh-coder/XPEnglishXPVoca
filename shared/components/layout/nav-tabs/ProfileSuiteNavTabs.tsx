"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Award, Settings, User } from "lucide-react";

export interface ProfileSuiteNavTabsProps {
  className?: string;
}

export function ProfileSuiteNavTabs({ className = "" }: ProfileSuiteNavTabsProps) {
  const pathname = usePathname();

  const isProfileActive = pathname === "/profile";
  const isAchievementsActive =
    pathname === "/profile/achievements" || pathname?.startsWith("/profile/achievements/");
  const isSettingsActive =
    pathname === "/settings" || pathname?.startsWith("/settings/");

  const tabs = [
    {
      href: "/profile",
      label: "Hồ sơ",
      active: isProfileActive,
      Icon: User,
    },
    {
      href: "/profile/achievements",
      label: "Thành tích",
      active: isAchievementsActive,
      Icon: Award,
    },
    {
      href: "/settings",
      label: "Cài đặt",
      active: isSettingsActive,
      Icon: Settings,
    },
  ];

  return (
    <nav
      aria-label="Điều hướng hồ sơ"
      className={`hidden sm:inline-flex items-center gap-5 min-w-0 max-w-full max-lg:overflow-x-auto max-lg:scrollbar-none ${className}`}
    >
      {tabs.map(({ href, label, active, Icon }) => (
        <Link
          key={href}
          href={href}
          prefetch={true}
          aria-current={active ? "page" : undefined}
          className={`relative h-9 inline-flex items-center gap-1.5 px-1 text-xs sm:text-sm transition-colors whitespace-nowrap ${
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

export default ProfileSuiteNavTabs;
