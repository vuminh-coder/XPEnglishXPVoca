"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  ArrowLeft,
  User,
  LogOut,
  ChevronRight,
  Bot,
  Search,
  X,
  Coins,
  Settings,
} from "lucide-react";
import { getThemeMeta, resolveThemeId, useUiStore } from "@/stores/uiStore";
import { useUserStore } from "@/stores/userStore";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import {
  ThemeMenuSublist,
  ThemeModeIcon,
} from "@/shared/components/feedback/ThemeSelector";

/* =========================================================================
   1. REUSABLE PILL HELPER SUB-COMPONENTS
   ========================================================================= */

export interface HeaderPillContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function HeaderPillContainer({ children, className = "" }: HeaderPillContainerProps) {
  return (
    <div
      className={`p-0.5 sm:p-1 rounded-xl bg-canvas-subtle border border-theme hidden sm:inline-flex items-center gap-0.5 shrink-0 max-w-full overflow-x-auto scrollbar-none ${className}`}
    >
      {children}
    </div>
  );
}

export interface HeaderPillItemProps {
  active?: boolean;
  href?: string;
  onClick?: () => void;
  icon?: React.ReactNode;
  label: string;
  /** Hide the text label on mobile screens (below sm: 640px) */
  hideLabelOnSmall?: boolean;
  /** Hide the entire pill on mobile screens */
  hideOnSmall?: boolean;
  /** Hide the entire pill on medium screens (below md: 768px) */
  hideOnMedium?: boolean;
  /** Framer Motion layoutId for smooth sliding active indicator */
  layoutId?: string;
  className?: string;
}

export function HeaderPillItem({
  active = false,
  href,
  onClick,
  icon,
  label,
  hideLabelOnSmall,
  hideOnSmall = false,
  hideOnMedium = false,
  layoutId,
  className = "",
}: HeaderPillItemProps) {
  // Adaptive Mobile Behavior: Active tab shows [Icon + Text], Inactive tabs show [Icon only] on mobile (< sm: 640px)
  const shouldHideTextOnMobile = hideLabelOnSmall !== undefined ? hideLabelOnSmall : !active;

  const content = (
    <>
      {icon && <span className="shrink-0 flex items-center justify-center">{icon}</span>}
      <span className={shouldHideTextOnMobile ? "hidden sm:inline" : "inline"}>
        {label}
      </span>
    </>
  );

  const responsiveClasses = `${hideOnSmall ? "hidden sm:inline-flex" : ""} ${
    hideOnMedium ? "hidden md:inline-flex" : ""
  }`;

  const baseClasses = `px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm transition-colors duration-150 active:scale-[0.98] cursor-pointer select-none flex items-center justify-center gap-1.5 shrink-0 ${responsiveClasses} ${className}`;

  if (active) {
    return (
      <span
        title={label}
        className={`${baseClasses} font-bold text-main cursor-default relative`}
      >
        {layoutId ? (
          <motion.span
            layoutId={layoutId}
            transition={{ type: "spring", stiffness: 450, damping: 32, mass: 0.8 }}
            className="absolute inset-0 bg-surface rounded-lg shadow-2xs z-0"
          />
        ) : (
          <span className="absolute inset-0 bg-surface rounded-lg shadow-2xs z-0" />
        )}
        <span className="relative z-10 flex items-center justify-center gap-1.5">{content}</span>
      </span>
    );
  }

  if (href) {
    return (
      <Link
        href={href}
        prefetch={true}
        onClick={onClick}
        title={label}
        className={`${baseClasses} font-semibold text-sub hover:text-main hover:bg-surface/60`}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={`${baseClasses} font-semibold text-sub hover:text-main hover:bg-surface/60`}
    >
      {content}
    </button>
  );
}

/* =========================================================================
   2. MASTER APPTOPHEADER COMPONENT
   ========================================================================= */

export interface HeaderSearchProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  onClear?: () => void;
  /** When true, hides the search input on desktop header (useful when the page has its own prominent desktop search dock) */
  hideDesktopInput?: boolean;
}

export interface AppTopHeaderProps {
  /** Slot for the Page-Specific Mode Switcher Pill / Breadcrumb / Custom Title (Left Side) */
  children?: React.ReactNode;
  /** Optional custom left action (overrides or complements children) */
  leftContent?: React.ReactNode;
  /** Optional custom back button callback (if provided, replaces the hamburger menu) */
  onBack?: () => void;
  /** Optional search props for adaptive desktop input & mobile search overlay */
  searchProps?: HeaderSearchProps;
  /** Whether to show Gamification stats chips (Streak 🔥, Gold 🪙) (default: false) */
  showGamificationStats?: boolean;
  /** Optional custom right-side actions */
  rightExtraActions?: React.ReactNode;
  /** Optional desktop-specific right content (e.g. search bars & action buttons) */
  rightDesktopContent?: React.ReactNode;
  /** Optional mobile-specific right content (e.g. compact stats & action buttons for < sm screens) */
  rightMobileContent?: React.ReactNode;
  /** When true, completely hides the mobile search icon button */
  hideMobileSearch?: boolean;
  /** Custom replacement for the mobile search button (e.g. Share button on Profile page) */
  customMobileSearchReplacement?: React.ReactNode;
  /** Optional mobile (< sm) horizontal sub-navigation strip rendered cleanly below the 50px top bar */
  mobileSubNav?: React.ReactNode;
  /** Additional container classes */
  className?: string;
}

export function AppTopHeader({
  children,
  leftContent,
  onBack,
  searchProps,
  showGamificationStats = false,
  rightExtraActions,
  rightDesktopContent,
  rightMobileContent,
  hideMobileSearch = false,
  customMobileSearchReplacement,
  mobileSubNav,
  className = "",
}: AppTopHeaderProps) {
  const pathname = usePathname();
  const { toggleSidebar, theme } = useUiStore();
  const activeThemeMeta = getThemeMeta(resolveThemeId(theme));
  const user = useUserStore((s) => s.user);
  const hasCheckedSession = useUserStore((s) => s.hasCheckedSession);
  const logout = useUserStore((s) => s.logout);
  const isSessionLoading = !user && !hasCheckedSession;
  const isAiDismissed = useAiChatbotStore((s) => s.isDismissed);
  const isAiActive = !isAiDismissed;

  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showThemeSubmenu, setShowThemeSubmenu] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Auto-focus mobile search input when overlay opens
  useEffect(() => {
    if (isMobileSearchOpen && mobileSearchInputRef.current) {
      mobileSearchInputRef.current.focus();
    }
  }, [isMobileSearchOpen]);

  // Close mobile search on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMobileSearchOpen) {
        setIsMobileSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileSearchOpen]);

  // Close user menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
        setShowThemeSubmenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close user menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowUserMenu(false);
        setShowThemeSubmenu(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close user menu and mobile search on route change
  useEffect(() => {
    setShowUserMenu(false);
    setShowThemeSubmenu(false);
    setIsMobileSearchOpen(false);
  }, [pathname]);

  const userName = user?.fullName || user?.username || "Học viên XP Voca";

  const headerBar = (
    <div
      className={`w-full h-[50px] sm:h-14 bg-navbar backdrop-blur-md px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-1.5 sm:gap-4 select-none shrink-0 border-b border-theme shadow-[0_1px_3px_rgba(15,23,42,0.03)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.3)] ${
        mobileSubNav ? "relative" : `sticky top-0 max-lg:z-[var(--z-navbar)] z-30 ${className}`
      }`}
    >
      {/* ─── LEFT SECTION: Hamburger Toggle / Back + Custom Page Mode Switcher ─── */}
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full sm:rounded-xl bg-transparent sm:bg-canvas-subtle hover:bg-transparent sm:hover:bg-surface-hover text-main border-0 sm:border sm:border-theme shadow-none sm:shadow-2xs flex items-center justify-center transition-all cursor-pointer active:scale-90 shrink-0"
            aria-label="Quay lại"
            title="Quay lại"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2] sm:stroke-[2]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleSidebar}
            className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-full sm:rounded-xl bg-transparent sm:bg-canvas-subtle hover:bg-transparent sm:hover:bg-surface-hover text-main border-0 sm:border sm:border-theme shadow-none sm:shadow-2xs flex items-center justify-center transition-all cursor-pointer active:scale-90 shrink-0"
            aria-label="Mở danh mục thanh bên"
            title="Mở thanh bên"
          >
            <Menu className="w-5.5 h-5.5 sm:w-5 sm:h-5 stroke-[2.2]" />
          </button>
        )}

        {/* Mobile Website Brand Logo (< sm) */}
        {!onBack && (
          <Link
            href="/dashboard"
            className="sm:hidden flex items-center gap-1 shrink-0 select-none group"
            title="Trang chủ XP English"
          >
            <span className="text-[0.8125rem] sm:text-[0.9375rem] font-black text-main flex items-center gap-1 font-display tracking-tight whitespace-nowrap">
              <span className="text-brand-text">XP</span> English
              <span className="text-amber-500 font-normal">|</span>
              <span className="text-amber-500">XP Voca</span>
            </span>
          </Link>
        )}

        {/* Custom Mode Switcher Pill / Left Content Slot (Hidden on mobile if on normal page with tabs) */}
        <div className={`items-center gap-2 sm:gap-3 min-w-0 flex-1 ${!onBack ? "hidden sm:flex" : "flex"}`}>
          {children || leftContent}
        </div>
      </div>

      {/* ─── RIGHT SECTION: Search, Gamification, Custom Actions & User Avatar ─── */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* 1. Integrated Desktop Search Input */}
        {searchProps && !searchProps.hideDesktopInput && (
          <div className="relative w-44 sm:w-56 lg:w-64 xl:w-72 hidden lg:flex items-center">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-theme pointer-events-none" />
            <input
              type="text"
              value={searchProps.value}
              onChange={(e) => searchProps.onChange(e.target.value)}
              placeholder={searchProps.placeholder || "Tìm kiếm bài học..."}
              className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm font-medium rounded-xl bg-surface-input border-[1.5px] border-theme text-main placeholder:text-muted-theme focus:outline-none focus:bg-surface focus:border-brand focus:ring-2 focus:ring-brand/15 transition-all"
            />
            {searchProps.value && (
              <button
                type="button"
                onClick={() => {
                  searchProps.onChange("");
                  if (searchProps.onClear) searchProps.onClear();
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                title="Xóa tìm kiếm"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* 2. Mobile Search Icon Trigger or Custom Replacement (Below lg) */}
        {!hideMobileSearch && (
          customMobileSearchReplacement !== undefined ? (
            customMobileSearchReplacement
          ) : searchProps ? (
            <button
              type="button"
              onClick={() => setIsMobileSearchOpen(true)}
              className={`${
                searchProps.hideDesktopInput ? "flex" : "lg:hidden"
              } w-9 h-9 sm:w-10 sm:h-10 rounded-full sm:rounded-xl bg-transparent sm:bg-canvas-subtle hover:bg-transparent sm:hover:bg-surface-hover text-main border-0 sm:border sm:border-theme shadow-none sm:shadow-2xs flex items-center justify-center transition-all cursor-pointer active:scale-90 shrink-0`}
              title="Mở tìm kiếm"
              aria-label="Mở tìm kiếm"
            >
              <Search className="w-5 h-5 sm:w-4.5 sm:h-4.5 stroke-[2.2] sm:stroke-[2]" />
            </button>
          ) : null
        )}

        {/* 3. Custom Desktop Right Content (e.g. Action Buttons) */}
        {rightDesktopContent && (
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            {rightDesktopContent}
          </div>
        )}

        {/* 3.1 Custom Mobile Right Content (visible on < sm only) */}
        {rightMobileContent && (
          <div className="sm:hidden flex items-center gap-1.5 shrink-0">
            {rightMobileContent}
          </div>
        )}

        {/* 4. Gamification Chips: Streak 🔥 & Coins 🪙 */}
        {showGamificationStats && (
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Streak Flame Chip */}
            <Link
              href="/analytics"
              className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/40 border border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 font-black font-display text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs hover:border-amber-300 dark:hover:border-amber-700 transition-all cursor-pointer active:scale-95 group"
              title={`Chuỗi học tập liên tục: ${user?.currentStreak ?? 1} ngày`}
            >
              <img
                src="/images/streak-flame-crystal.png"
                alt="Streak"
                className="w-4 h-4 sm:w-4.5 sm:h-4.5 object-contain filter drop-shadow-xs group-hover:scale-110 transition-transform"
              />
              <span className="tabular-nums">{user?.currentStreak ?? 1}</span>
            </Link>

            {/* Coins / Gold Chip */}
            <Link
              href="/shop"
              className="h-8 sm:h-9 px-2 sm:px-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-amber-700 dark:text-amber-300 font-bold font-mono text-xs hidden sm:flex lg:hidden items-center gap-1 shadow-2xs hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-all cursor-pointer active:scale-95"
              title={`Số Vàng hiện có: ${user?.coins ?? 0} Vàng`}
            >
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span className="tabular-nums">{user?.coins ?? 0}</span>
            </Link>
          </div>
        )}

        {/* 5. Custom Extra Actions (if any) */}
        {rightExtraActions}

        {/* 6. User Avatar with Interactive Floating Popover Menu (Mobile only, Desktop uses Left Sidebar) */}
        <div className="relative shrink-0 lg:hidden" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowThemeSubmenu(false);
            }}
            className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full hover:ring-2 hover:ring-brand/30 transition-all cursor-pointer active:scale-95 shrink-0 ${
              showUserMenu ? "ring-2 ring-brand" : ""
            }`}
            title="Menu tài khoản"
            aria-expanded={showUserMenu}
            aria-haspopup="menu"
          >
            <UserAvatar
              avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
              imageUrl={user?.imageUrl}
              avatar={(user as any)?.avatar}
              emoji={user?.avatarEmoji}
              name={userName}
              size="w-7 h-7 sm:w-8.5 sm:h-8.5"
              className="ring-1.5 ring-theme"
              loading={isSessionLoading}
            />
          </button>

          {/* Floating Dropdown Popover */}
          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="absolute right-0 top-full mt-2 w-64 sm:w-[16.875rem] p-1.5 sm:p-2 rounded-2xl bg-surface border border-theme shadow-xl shadow-slate-300/40 dark:shadow-black/70 space-y-1 select-none z-[9999]"
              >
                {/* 0. Mini User Profile Summary Header */}
                {(() => {
                  const emailPrefix = user?.email && user.email.includes("@") ? user.email.split("@")[0] : "";
                  const isStrippedUsername = Boolean(
                    user?.username && emailPrefix && emailPrefix.replace(/[^a-zA-Z0-9_]/g, "") === user.username
                  );
                  const displayHandle = isStrippedUsername
                    ? emailPrefix
                    : (user?.username || emailPrefix || "learner");

                  return (
                    <div className="p-2.5 rounded-xl bg-canvas-subtle border border-theme flex items-center gap-2.5">
                      <UserAvatar
                        avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                        imageUrl={user?.imageUrl}
                        avatar={(user as any)?.avatar}
                        emoji={user?.avatarEmoji}
                        name={userName}
                        size="w-9 h-9"
                        className="ring-2 ring-theme shadow-2xs"
                        loading={isSessionLoading}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-main truncate">
                          {userName}
                        </p>
                        <p className="text-[0.6875rem] font-medium text-sub font-sans truncate tracking-tight">
                          @{displayHandle}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[0.5625rem] font-bold font-mono bg-brand-tint text-brand-text border border-brand-subtle shrink-0 shadow-2xs">
                        Lv.{user?.level || 1}
                      </span>
                    </div>
                  );
                })()}

                {/* 1. Hồ sơ cá nhân */}
                <Link
                  href="/profile"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-[0.8125rem] text-main hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-sub stroke-[1.8]" />
                  <span>Hồ sơ cá nhân</span>
                </Link>

                {/* 2. Cài đặt tài khoản */}
                <Link
                  href="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-[0.8125rem] text-main hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-sub stroke-[1.8]" />
                  <span>Cài đặt tài khoản</span>
                </Link>

                {/* Divider */}
                <div className="my-1 border-t border-theme" />

                {/* 3. Giao diện 8 sắc thái */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowThemeSubmenu(!showThemeSubmenu)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium text-[0.8125rem] text-main hover:bg-surface-hover transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <ThemeModeIcon
                        option={activeThemeMeta}
                        className="w-4 h-4"
                        strokeWidth={1.9}
                      />
                      <span>Giao diện</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[0.6875rem] font-semibold text-sub">
                        {activeThemeMeta.label}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 text-muted-theme stroke-[1.8] transition-transform duration-200 ${
                          showThemeSubmenu ? "rotate-90 text-brand-text" : ""
                        }`}
                      />
                    </div>
                  </button>

                  <AnimatePresence>
                    {showThemeSubmenu && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, y: -2 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -2 }}
                        transition={{ duration: 0.15 }}
                        className="my-1 ml-3 pl-2 border-l-2 border-theme overflow-hidden"
                      >
                        <ThemeMenuSublist
                          compact
                          className="max-h-60 overflow-y-auto pr-0.5"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 4. Khôi phục / Bật tắt Trợ lý AI XP Mentor (Nút Bật/Tắt Toggle Switch) */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    useAiChatbotStore.getState().setIsDismissed(!isAiDismissed);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      useAiChatbotStore.getState().setIsDismissed(!isAiDismissed);
                    }
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl font-medium text-[0.8125rem] text-main hover:bg-surface-hover transition-colors cursor-pointer select-none group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Bot className="w-4 h-4 text-brand-text stroke-[1.8] shrink-0" />
                    <span className="whitespace-nowrap">Trợ lý XP Mentor</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs font-semibold transition-colors ${
                        isAiActive
                          ? "text-brand-text font-bold"
                          : "text-muted-theme"
                      }`}
                    >
                      {isAiActive ? "Bật" : "Tắt"}
                    </span>
                    {/* Modern iOS / Tailwind Toggle Switch */}
                    <div
                      aria-label="Bật tắt trợ lý XP Mentor"
                      role="switch"
                      aria-checked={isAiActive}
                      className={`relative w-8 h-4.5 rounded-full p-0.5 transition-colors duration-200 ease-in-out shrink-0 ${
                        isAiActive
                          ? "bg-brand"
                          : "bg-theme-strong"
                      }`}
                    >
                      <div
                        className={`w-3.5 h-3.5 rounded-full bg-white shadow-xs transform transition-transform duration-200 ease-in-out ${
                          isAiActive ? "translate-x-3.5" : "translate-x-0"
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className="my-1 border-t border-theme" />

                {/* 5. Logout Action */}
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-[0.8125rem] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-rose-600 dark:text-rose-400 stroke-[1.8]" />
                  <span>Đăng xuất</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ─── EXPANDABLE FULL-WIDTH MOBILE SEARCH OVERLAY ─── */}
      <AnimatePresence>
        {isMobileSearchOpen && searchProps && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute inset-0 z-50 bg-surface/98 backdrop-blur-md px-3 sm:px-4 flex items-center gap-2 border-b border-theme"
          >
            <Search className="w-5 h-5 sm:w-4.5 sm:h-4.5 stroke-[2.2] sm:stroke-[2] text-main shrink-0" />
            <input
              ref={mobileSearchInputRef}
              type="text"
              value={searchProps.value}
              onChange={(e) => searchProps.onChange(e.target.value)}
              placeholder={searchProps.placeholder || "Tìm kiếm bài học, chủ đề..."}
              className="flex-1 h-9 px-1 text-base sm:text-sm font-medium bg-transparent text-main placeholder:text-muted-theme focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                if (searchProps.value) {
                  searchProps.onChange("");
                  if (searchProps.onClear) searchProps.onClear();
                }
                setIsMobileSearchOpen(false);
              }}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-main hover:bg-surface-hover transition-colors cursor-pointer shrink-0 active:scale-90"
              title="Đóng tìm kiếm"
              aria-label="Đóng tìm kiếm"
            >
              <X className="w-5 h-5 sm:w-4.5 sm:h-4.5 stroke-[2.2] sm:stroke-[2]" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (!mobileSubNav) {
    return headerBar;
  }

  return (
    <div className={`w-full sticky top-0 max-lg:z-[var(--z-navbar)] z-30 shrink-0 ${className}`}>
      {headerBar}
      <div className="sm:hidden w-full h-10 bg-navbar/95 backdrop-blur-md border-b border-theme px-2.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {mobileSubNav}
      </div>
    </div>
  );
}

export default AppTopHeader;
