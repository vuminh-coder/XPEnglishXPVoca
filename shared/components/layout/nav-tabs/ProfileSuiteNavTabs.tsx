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
      className={`inline-flex items-center gap-5 sm:gap-6 min-w-0 max-w-full overflow-x-auto scrollbar-none ${className}`}
    >
      {tabs.map(({ href, label, active, Icon }) => (
        <Link
          key={href}
          href={href}
          prefetch={true}
          aria-current={active ? "page" : undefined}
          className={`relative h-10 inline-flex items-center gap-1.5 px-0.5 text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-md ${
            active
              ? "font-bold text-brand-text"
              : "font-medium text-sub hover:text-main"
          }`}
        >
          <Icon
            className={`w-4 h-4 shrink-0 ${
              active ? "text-brand-text" : "text-muted-theme"
            }`}
            aria-hidden="true"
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
