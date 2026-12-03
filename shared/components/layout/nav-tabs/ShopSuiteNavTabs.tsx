"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Crown, User } from "lucide-react";

export interface ShopSuiteNavTabsProps {
  className?: string;
}

/**
 * Underline navigation tabs matching ProfileSuiteNavTabs & GameSuiteNavTabs.
 * Replaces legacy boxed HeaderPillContainer for Cửa hàng · Nâng cấp Premium · Hồ sơ.
 */
export function ShopSuiteNavTabs({ className = "" }: ShopSuiteNavTabsProps) {
  const pathname = usePathname();

  const isShopActive = pathname === "/shop" || pathname?.startsWith("/shop/");
  const isPremiumActive = pathname === "/premium" || pathname?.startsWith("/premium/");
  const isProfileActive = pathname === "/profile" || pathname?.startsWith("/profile/");

  const tabs = [
    {
      href: "/shop",
      label: "Cửa hàng",
      active: isShopActive,
      Icon: ShoppingBag,
      inactiveIconClass: "text-purple-500/80 dark:text-purple-400/80",
    },
    {
      href: "/premium",
      label: "Nâng cấp Premium",
      active: isPremiumActive,
      Icon: Crown,
      inactiveIconClass: "text-amber-500 dark:text-amber-400",
    },
    {
      href: "/profile",
      label: "Hồ sơ",
      active: isProfileActive,
      Icon: User,
      inactiveIconClass: "text-slate-400 dark:text-slate-500",
    },
  ];

  return (
    <nav
      aria-label="Điều hướng cửa hàng và hội viên"
      className={`hidden sm:inline-flex items-center gap-5 min-w-0 max-w-full max-lg:overflow-x-auto max-lg:scrollbar-none ${className}`}
    >
      {tabs.map(({ href, label, active, Icon, inactiveIconClass }) => (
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
              active ? "text-brand-text" : inactiveIconClass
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

export default ShopSuiteNavTabs;
