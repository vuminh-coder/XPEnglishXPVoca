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
      className={`hidden sm:inline-flex items-center gap-5 shrink-0 ${className}`}
    >
      {tabs.map(({ href, label, active, Icon }) => (
        <Link
          key={href}
          href={href}
          prefetch={true}
          aria-current={active ? "page" : undefined}
          className={`relative h-9 inline-flex items-center gap-1.5 px-1 text-xs sm:text-sm transition-colors whitespace-nowrap ${
            active
              ? "font-bold text-[#0059bb] dark:text-sky-400"
              : "font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          <Icon
            className={`w-3.5 h-3.5 shrink-0 ${
              active
                ? "text-[#0059bb] dark:text-sky-400"
                : "text-slate-400 dark:text-slate-500"
            }`}
          />
          <span>{label}</span>
          {active && (
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#0059bb] dark:bg-sky-400"
            />
          )}
        </Link>
      ))}
    </nav>
  );
}

export default ProfileSuiteNavTabs;
