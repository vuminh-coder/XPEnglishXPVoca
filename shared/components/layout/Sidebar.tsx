"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useUiStore } from "@/stores/uiStore";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  BookOpen,
  FileText,
  LogOut,
  Compass,
  Trophy,
  Headphones,
  Mic,
  PanelLeftClose,
  PanelLeft,
  ChevronDown,
  ChevronRight,

  Crown,
  Video,
  ListOrdered,
  BookMarked,
  BarChart3,
  Wand2,
  Sun,
  Moon,
  User,
  Check,
  BookText,
  Link2,
  Puzzle,
  GraduationCap,
  ShieldAlert,
} from "lucide-react";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import {
  ShimmerBox,
  ShimmerCircle,
} from "@/shared/components/feedback/ShimmerSkeleton";
import { prefetchRouteData } from "@/shared/utils/prefetchEngine";

interface SidebarLinkItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  page: string;
  badge?: string;
}

interface SidebarSection {
  title: string;
  links: SidebarLinkItem[];
}

const sections: SidebarSection[] = [
  {
    title: "TỔNG QUAN",
    links: [
      {
        name: "Trang chủ",
        path: "/dashboard",
        icon: <Home className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "dashboard",
      },
      {
        name: "Thống kê",
        path: "/analytics",
        icon: <BarChart3 className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "analytics",
      },
    ],
  },
  {
    title: "LUYỆN TẬP",
    links: [
      {
        name: "Dictation",
        path: "/study/dictation",
        icon: <Headphones className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "dictation",
      },
      {
        name: "Shadowing",
        path: "/study/shadowing",
        icon: <Mic className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "shadowing",
      },
      {
        name: "Hội thoại AI",
        path: "/ai/conversation",
        icon: <Wand2 className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "aichat",
      },
      {
        name: "Đọc hiểu",
        path: "/study/reading",
        icon: <BookText className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "reading",
      },
      {
        name: "Luyện từ vựng",
        path: "/study/practice",
        icon: <BookOpen className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "practice",
      },
      {
        name: "Nối từ",
        path: "/study/word-link",
        icon: <Link2 className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "wordlink",
      },
      {
        name: "Ghép câu",
        path: "/study/sentence-builder",
        icon: <Puzzle className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "sentencebuilder",
      },
      {
        name: "Thi thử đề",
        path: "/study/exam-prep",
        icon: <FileText className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "examprep",
      },
    ],
  },
  {
    title: "THƯ VIỆN",
    links: [
      {
        name: "Video của tôi",
        path: "/myvideo",
        icon: <Video className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "myvideo",
      },
      {
        name: "Danh sách từ",
        path: "/vocabulary",
        icon: <ListOrdered className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "vocabulary",
      },
      {
        name: "Ngữ pháp AI",
        path: "/study/grammar",
        icon: <BookMarked className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "grammar",
      },
    ],
  },
  {
    title: "TIẾN ĐỘ",
    links: [
      {
        name: "Lộ trình AI",
        path: "/roadmap",
        icon: <Compass className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "roadmap",
      },
      {
        name: "Xếp hạng",
        path: "/community/leaderboard",
        icon: <Trophy className="w-[23px] h-[23px]" strokeWidth={1.9} />,
        page: "community",
      },
    ],
  },
];

interface SidebarNavProps {
  userName?: string;
  user?: any;
  isSessionLoading?: boolean;
  onLogout: () => void;
}

function SidebarNavInner({
  userName = "Học viên XP Voca",
  user,
  isSessionLoading = false,
  onLogout,
}: SidebarNavProps) {
  const pathname = usePathname();
  const {
    theme,
    setTheme,
    toggleTheme,
    sidebarOpen,
    sidebarCollapsed,
    toggleSidebar,
    toggleSidebarCollapsed,
  } = useUiStore();
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const [showThemeSubmenu, setShowThemeSubmenu] = React.useState(false);
  const userMenuRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setShowUserMenu(false);
        setShowThemeSubmenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      <div
        className={`left-sidebar select-none transition-all duration-200 ease-[cubic-bezier(0.2,0.9,0.1,1)] ${
          sidebarOpen ? "open" : ""
        } ${sidebarCollapsed ? "collapsed" : ""}`}
      >
        {/* 1. TOP BRAND HEADER */}
        <div
          className={`flex items-center justify-between px-4 min-h-[60px] lg:h-[60px] shrink-0 ${
            sidebarCollapsed ? "lg:px-2" : "lg:px-4"
          }`}
        >
          {/* Desktop View (>= 1024px) */}
          <div className="hidden lg:flex items-center justify-between w-full">
            {sidebarCollapsed ? (
              /* Show compact logo icon when collapsed on Desktop without corner clipping */
              <Link
                href="/dashboard"
                className="mx-auto flex items-center justify-center w-9 h-9 p-0.5 overflow-visible transition-transform active:scale-95 select-none"
                title="Trang chủ"
              >
                <Image
                  src="/icons/icon-any-192x192.png"
                  alt="XP Logo"
                  width={32}
                  height={32}
                  className="w-8 h-8 object-contain block select-none pointer-events-none shrink-0"
                />
              </Link>
            ) : (
              /* When expanded on Desktop: Brand Text + Collapse Toggle Button */
              <>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 group shrink-0"
                >
                  <div className="text-[18px] sm:text-[19px] font-black text-slate-900 dark:text-white flex items-center gap-1 whitespace-nowrap font-display leading-snug py-0.5 tracking-tight select-none">
                    <span className="text-[#0059bb]">XP</span> English
                    <span className="text-amber-500 font-normal">|</span>
                    <span className="text-amber-500">XP Voca</span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={toggleSidebarCollapsed}
                  className="p-0.5 bg-transparent hover:bg-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0 border-0 outline-none flex items-center justify-center"
                  title="Thu gọn thanh bên"
                  aria-label="Thu gọn thanh bên"
                >
                  <PanelLeftClose className="w-[21px] h-[21px] stroke-[2]" />
                </button>
              </>
            )}
          </div>

          {/* Mobile View (< 1024px): ALWAYS Expanded Brand Text & Close Drawer Button */}
          <div className="flex lg:hidden items-center justify-between w-full">
            <Link
              href="/dashboard"
              onClick={() => sidebarOpen && toggleSidebar()}
              className="flex items-center gap-1.5 group shrink-0"
            >
              <div className="text-[18px] sm:text-[19px] font-black text-slate-900 dark:text-white flex items-center gap-1 whitespace-nowrap font-display leading-snug py-0.5 tracking-tight select-none">
                <span className="text-[#0059bb]">XP</span> English
                <span className="text-amber-500 font-normal">|</span>
                <span className="text-amber-500">XP Voca</span>
              </div>
            </Link>

            <button
              type="button"
              onClick={toggleSidebar}
              className="p-0.5 bg-transparent hover:bg-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0 border-0 outline-none flex items-center justify-center"
              title="Đóng thanh bên"
              aria-label="Đóng thanh bên"
            >
              <PanelLeftClose className="w-[21px] h-[21px] stroke-[2]" />
            </button>
          </div>
        </div>

        {/* 2. NAVIGATION LINKS */}
        <div
          className={`sidebar-nav flex-1 overflow-y-auto px-2.5 pb-8 lg:pb-2 py-3.5 space-y-4 hide-scrollbar select-none ${
            sidebarCollapsed ? "lg:py-1.5 lg:space-y-0.5" : "lg:py-3.5 lg:space-y-4"
          }`}
        >
          {sections.map((section, idx) => (
            <div key={idx} className="sidebar-section">
              {/* Section Header Divider */}
              <div
                className={`items-center gap-2 px-2.5 mb-2 select-none flex ${
                  sidebarCollapsed ? "lg:hidden" : "lg:flex"
                }`}
              >
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 font-display shrink-0">
                  {section.title}
                </span>
                <div className="h-[1px] flex-1 border-b border-dashed border-slate-200 dark:border-white/10" />
              </div>

              {/* Section Links */}
              <div className="space-y-0.5">
                {section.links.map((link) => {
                  const isActive =
                    pathname === link.path ||
                    (link.path !== "/" && pathname.startsWith(link.path)) ||
                    (link.path === "/study/dictation" && pathname?.startsWith("/study/listening")) ||
                    (link.path === "/community/leaderboard" && pathname?.startsWith("/community"));

                  return (
                    <React.Fragment key={link.path}>
                      <Link
                        href={link.path}
                        title={sidebarCollapsed ? link.name : undefined}
                        aria-current={isActive ? "page" : undefined}
                        onMouseEnter={() => prefetchRouteData(link.path)}
                        onTouchStart={() => prefetchRouteData(link.path)}
                        onClick={() => {
                          if (sidebarOpen) toggleSidebar();
                        }}
                        className={`sidebar-link ${
                          isActive
                            ? "active bg-[#e8edf5] text-slate-900 dark:bg-slate-800 dark:text-white font-extrabold"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-900/60 font-semibold"
                        } transition-all duration-200 flex items-center justify-between px-3.5 py-2.5 w-full rounded-xl relative ${
                          sidebarCollapsed
                            ? "lg:justify-center lg:px-0 lg:w-11 lg:h-10 lg:mx-auto lg:rounded-xl lg:before:!hidden"
                            : "lg:justify-between lg:px-3.5 lg:py-2.5 lg:w-full lg:rounded-xl"
                        }`}
                      >
                        <div
                          className={`flex items-center gap-3.5 min-w-0 overflow-visible ${
                            sidebarCollapsed ? "lg:justify-center" : ""
                          }`}
                        >
                          <span className="sidebar-link-icon text-current shrink-0 flex items-center justify-center">
                            {link.icon}
                          </span>
                          <span
                            className={`font-bold text-[14.5px] whitespace-nowrap overflow-visible select-none inline-block pr-1 ${
                              sidebarCollapsed ? "lg:hidden" : "lg:inline-block"
                            }`}
                          >
                            {link.name === "Hội thoại AI" || link.name === "Lộ trình AI" ? (
                              <>
                                {link.name.slice(0, -3)}{" "}
                                <span className="ml-4 bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent text-[16.5px] leading-none font-black tracking-wide">
                                  AI
                                </span>
                              </>
                            ) : (
                              link.name
                            )}
                          </span>
                          {link.badge && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-xs shrink-0 inline-block ${
                                sidebarCollapsed ? "lg:hidden" : "lg:inline-block"
                              }`}
                            >
                              {link.badge}
                            </span>
                          )}
                        </div>
                      </Link>

                      {/* Inline Premium Upgrade Link under Xếp hạng (Mobile ONLY) */}
                      {link.name === "Xếp hạng" && (
                        <Link
                          href="/premium"
                          onClick={() => sidebarOpen && toggleSidebar()}
                          className={`sidebar-link font-bold transition-all duration-200 flex items-center justify-between px-3.5 py-2.5 w-full rounded-xl lg:hidden mt-1 ${
                            user?.isPremium
                              ? "text-amber-700 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/40 hover:bg-amber-100/70"
                              : "text-[#0059bb] dark:text-sky-400 hover:bg-blue-50/70 dark:hover:bg-blue-950/40"
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0 overflow-visible">
                            <span className="sidebar-link-icon shrink-0">
                              <Crown className="w-[23px] h-[23px] text-amber-500" strokeWidth={1.8} />
                            </span>
                            <span className="font-bold text-[14.5px] whitespace-nowrap overflow-visible select-none pr-1">
                              {user?.isPremium ? "Hội viên PRO VIP" : "Nâng cấp Premium"}
                            </span>
                          </div>
                          <span className="shrink-0 text-amber-500 font-bold">{user?.isPremium ? "👑" : "➔"}</span>
                        </Link>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ))}

          {/* DESKTOP ONLY: Expand Sidebar Button & Theme Switcher when Collapsed */}
          {sidebarCollapsed && (
            <div className="pt-2 border-t border-slate-100 dark:border-white/5 hidden lg:flex flex-col items-center gap-1">
              <button
                type="button"
                onClick={toggleSidebarCollapsed}
                className="w-11 h-10 bg-transparent hover:bg-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center justify-center border-none outline-none"
                title="Mở rộng thanh bên"
                aria-label="Mở rộng thanh bên"
              >
                <PanelLeft className="w-[22px] h-[22px] stroke-[1.9]" />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="w-11 h-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer flex items-center justify-center border-none outline-none"
                title={
                  theme === "dark"
                    ? "Chuyển sang giao diện Sáng"
                    : "Chuyển sang giao diện Tối"
                }
              >
                {theme === "dark" ? (
                  <Sun
                    className="w-[23px] h-[23px] text-amber-400"
                    strokeWidth={1.9}
                  />
                ) : (
                  <Moon
                    className="w-[23px] h-[23px] text-indigo-500"
                    strokeWidth={1.9}
                  />
                )}
              </button>
            </div>
          )}
        </div>

        {/* 3. SIDEBAR FOOTER: USER PROFILE & THEME TOGGLE (DESKTOP ONLY) */}
        <div
          className={`sidebar-footer shrink-0 hidden lg:block border-t border-slate-100 dark:border-slate-800/80 ${
            sidebarCollapsed
              ? "lg:p-2.5 lg:space-y-0 lg:bg-white dark:lg:bg-slate-900 lg:z-20"
              : "lg:p-3.5 lg:space-y-3"
          }`}
        >
          {/* Desktop Expanded Premium Card */}
          <div className={`${sidebarCollapsed ? "hidden" : "hidden lg:block"}`}>
            <Link
              href="/premium"
              className={`w-full py-3 px-4 rounded-xl border text-[13px] font-black flex items-center justify-between transition-colors shadow-2xs ${
                user?.isPremium
                  ? "bg-amber-50/90 dark:bg-amber-950/40 border-amber-300/80 dark:border-amber-800/80 text-amber-700 dark:text-amber-300 hover:bg-amber-100/90"
                  : "bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/40 text-[#0059bb] dark:text-sky-400 hover:bg-blue-100/80"
              }`}
            >
              <span className="flex items-center gap-2">
                <Crown
                  className={`w-4 h-4 ${
                    user?.isPremium ? "text-amber-500 fill-amber-500" : "text-amber-500"
                  }`}
                  strokeWidth={2}
                />{" "}
                {user?.isPremium ? "Hội viên PRO VIP" : "Nâng cấp Premium"}
              </span>
              <span>{user?.isPremium ? "👑" : "➔"}</span>
            </Link>
          </div>

          <div ref={userMenuRef} className="relative">
            {/* FLOATING POPOVER DROPDOWN MENU */}
            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={
                    sidebarCollapsed
                      ? { opacity: 0, x: -8, scale: 0.96 }
                      : { opacity: 0, y: 6, scale: 0.97 }
                  }
                  animate={
                    sidebarCollapsed
                      ? { opacity: 1, x: 0, scale: 1 }
                      : { opacity: 1, y: 0, scale: 1 }
                  }
                  exit={
                    sidebarCollapsed
                      ? { opacity: 0, x: -8, scale: 0.96 }
                      : { opacity: 0, y: 6, scale: 0.97 }
                  }
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className={`absolute z-[9999] p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-xl shadow-slate-300/40 dark:shadow-black/70 space-y-0.5 select-none ${
                    sidebarCollapsed
                      ? "bottom-full mb-2 left-0 right-0 lg:left-full lg:ml-3 lg:bottom-0 lg:w-64 lg:right-auto"
                      : "bottom-full mb-2 left-0 right-0 min-w-[248px]"
                  }`}
                >
                  {/* 1. Hồ sơ & Định hướng / Quản trị */}
                  <Link
                    href="/profile"
                    onMouseEnter={() => prefetchRouteData("/profile")}
                    onTouchStart={() => prefetchRouteData("/profile")}
                    onClick={() => {
                      setShowUserMenu(false);
                      if (sidebarOpen) toggleSidebar();
                    }}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-[14px] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <User className="w-[18px] h-[18px] text-slate-700 dark:text-slate-200 stroke-[1.8] shrink-0" />
                    <span>Hồ sơ</span>
                  </Link>

                  <Link
                    href="/onboarding"
                    onClick={() => {
                      setShowUserMenu(false);
                      if (sidebarOpen) toggleSidebar();
                    }}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-[14px] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <GraduationCap className="w-[18px] h-[18px] text-[#0059bb] dark:text-sky-400 stroke-[1.8] shrink-0" />
                    <span>Kiểm tra trình độ</span>
                  </Link>

                  {user?.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => {
                        setShowUserMenu(false);
                        if (sidebarOpen) toggleSidebar();
                      }}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-[14px] text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ShieldAlert className="w-[18px] h-[18px] text-amber-600 dark:text-amber-400 stroke-[1.8] shrink-0" />
                      <span>Quản trị Admin</span>
                    </Link>
                  )}

                  {/* 2. Giao diện Sáng/Tối */}
                  <div className="my-1 border-t border-slate-100 dark:border-white/10" />

                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowThemeSubmenu(!showThemeSubmenu)}
                      className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl font-medium text-[14px] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <div className="flex items-center gap-3 shrink-0">
                        {theme === "dark" ? (
                          <Moon className="w-[18px] h-[18px] text-slate-700 dark:text-slate-200 stroke-[1.8] shrink-0" />
                        ) : (
                          <Sun className="w-[18px] h-[18px] text-slate-700 dark:text-slate-200 stroke-[1.8] shrink-0" />
                        )}
                        <span>Giao diện</span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {theme === "dark" ? "Tối" : "Sáng"}
                        </span>
                        <ChevronRight
                          className={`w-[18px] h-[18px] text-slate-400 stroke-[1.8] transition-transform duration-200 shrink-0 ${
                            showThemeSubmenu ? "rotate-90 text-[#0059bb]" : ""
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
                          className="my-1 ml-3 pl-2 border-l-2 border-slate-200 dark:border-slate-800 space-y-0.5 overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setTheme("light");
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              theme === "light"
                                ? "bg-slate-100 dark:bg-slate-800 text-[#0059bb] dark:text-sky-400 font-bold"
                                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Sun className="w-3.5 h-3.5 text-slate-700 dark:text-slate-200 stroke-[1.8]" />
                              <span>Sáng</span>
                            </div>
                            {theme === "light" && (
                              <Check className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setTheme("dark");
                            }}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                              theme === "dark"
                                ? "bg-slate-100 dark:bg-slate-800 text-[#0059bb] dark:text-sky-400 font-bold"
                                : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Moon className="w-3.5 h-3.5 text-slate-700 dark:text-slate-200 stroke-[1.8]" />
                              <span>Tối</span>
                            </div>
                            {theme === "dark" && (
                              <Check className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
                            )}
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* 3. Đăng xuất */}
                  <div className="my-1 border-t border-slate-100 dark:border-white/10" />

                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-[14px] text-[#f04438] dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="w-[18px] h-[18px] text-[#f04438] dark:text-rose-400 stroke-[1.8] shrink-0" />
                    <span>Đăng xuất</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* USER CARD TRIGGER */}
            {sidebarCollapsed ? (
              <>
                {/* Desktop Collapsed Compact Avatar Button */}
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="hidden lg:flex w-11 h-11 rounded-full items-center justify-center mx-auto shadow-2xs hover:opacity-90 transition-opacity cursor-pointer border-none outline-none overflow-hidden shrink-0"
                  title={userName}
                >
                  <UserAvatar
                    avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                    imageUrl={user?.imageUrl}
                    avatar={(user as any)?.avatar}
                    emoji={user?.avatarEmoji}
                    name={userName}
                    size="w-11 h-11"
                    className="w-full h-full"
                    loading={isSessionLoading}
                  />
                </button>

                {/* Mobile Full User Card Button (Always full width & readable on Mobile Drawer) */}
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex lg:hidden w-full items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-all cursor-pointer text-left shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <UserAvatar
                      avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                      imageUrl={user?.imageUrl}
                      avatar={(user as any)?.avatar}
                      emoji={user?.avatarEmoji}
                      name={userName}
                      size="w-[38px] h-[38px]"
                      loading={isSessionLoading}
                    />
                    {isSessionLoading ? (
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <ShimmerBox className="h-[14px] w-24 rounded-md bg-slate-200 dark:bg-slate-700" />
                        <ShimmerBox className="h-[11px] w-32 rounded-md bg-slate-100 dark:bg-slate-800" />
                      </div>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <span className="text-[14px] font-bold text-slate-900 dark:text-white truncate block">
                          {userName}
                        </span>
                        <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block truncate mt-0.5">
                          {user?.email ||
                            (user?.username
                              ? `@${user.username}`
                              : "Thành viên XP Voca")}
                        </span>
                      </div>
                    )}
                  </div>

                  <ChevronDown
                    className={`w-[18px] h-[18px] text-slate-400 shrink-0 stroke-[1.8] transition-transform duration-200 ${
                      showUserMenu ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </>
            ) : (
              /* Expanded Full User Card Button (Desktop & Mobile) */
              <button
                type="button"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 transition-all cursor-pointer text-left shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <UserAvatar
                    avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                    imageUrl={user?.imageUrl}
                    avatar={(user as any)?.avatar}
                    emoji={user?.avatarEmoji}
                    name={userName}
                    size="w-[38px] h-[38px]"
                    loading={isSessionLoading}
                  />
                  {isSessionLoading ? (
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <ShimmerBox className="h-[14px] w-24 rounded-md bg-slate-200 dark:bg-slate-700" />
                      <ShimmerBox className="h-[11px] w-32 rounded-md bg-slate-100 dark:bg-slate-800" />
                    </div>
                  ) : (
                    <div className="min-w-0 flex-1">
                      <span className="text-[14px] font-bold text-slate-900 dark:text-white truncate block">
                        {userName}
                      </span>
                      <span className="text-xs font-medium text-slate-400 dark:text-slate-500 block truncate mt-0.5">
                        {user?.email ||
                          (user?.username
                            ? `@${user.username}`
                            : "Thành viên XP Voca")}
                      </span>
                    </div>
                  )}
                </div>

                <ChevronDown
                  className={`w-[18px] h-[18px] text-slate-400 shrink-0 stroke-[1.8] transition-transform duration-200 ${
                    showUserMenu ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}
          </div>
        </div>
      </div>

      <div
        className={`sidebar-overlay ${sidebarOpen ? "active" : ""}`}
        onClick={toggleSidebar}
      ></div>
    </>
  );
}

const LINK_WIDTH_MAP: Record<string, string> = {
  "Trang chủ": "w-[72px]",
  "Phát âm IPA": "w-[92px]",
  "Dictation": "w-[64px]",
  "Shadowing": "w-[80px]",
  "Hội thoại AI": "w-[86px]",
  "Đọc hiểu": "w-[74px]",
  "Luyện từ vựng": "w-[98px]",
  "Thi thử đề": "w-[76px]",
  "Video của tôi": "w-[94px]",
  "Danh sách từ": "w-[92px]",
  "Ngữ pháp AI": "w-[86px]",
  "Lộ trình AI": "w-[82px]",
  "Thống kê": "w-[62px]",
  "Xếp hạng": "w-[70px]",
};

export function SidebarSkeleton({
  collapsed = false,
  open = false,
}: {
  collapsed?: boolean;
  open?: boolean;
}) {
  const pathname = usePathname();

  return (
    <>
      <div
        aria-busy="true"
        aria-label="Đang tải thanh bên..."
        className={`left-sidebar select-none transition-all duration-200 ease-[cubic-bezier(0.2,0.9,0.1,1)] ${
          open ? "open" : ""
        } ${collapsed ? "collapsed" : ""}`}
      >
        {/* 1. TOP BRAND HEADER SKELETON */}
        <div
          className={`flex items-center justify-between px-4 min-h-[60px] lg:h-[60px] shrink-0 ${
            collapsed ? "lg:px-2" : "lg:px-4"
          }`}
        >
          {/* Desktop View (>= 1024px) */}
          <div className="hidden lg:flex items-center justify-between w-full">
            {collapsed ? (
              /* Compact logo icon when collapsed on Desktop */
              <div className="mx-auto flex items-center justify-center w-8 h-8 my-[1.5px] py-[0.5px] select-none">
                <ShimmerBox className="w-8 h-8 rounded-lg bg-[#0059bb]/30 dark:bg-sky-400/25" />
              </div>
            ) : (
              /* When expanded on Desktop: Brand Text + Collapse Toggle Button */
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <div className="text-[18px] sm:text-[19.5px] font-black flex items-center gap-1 leading-none tracking-tight select-none font-display">
                    <ShimmerBox className="h-[22px] w-7 rounded bg-[#0059bb]/30 dark:bg-[#0059bb]/40" />
                    <ShimmerBox className="h-[22px] w-16 rounded bg-slate-200/90 dark:bg-slate-700/80" />
                    <div className="h-4 w-1 rounded-full bg-amber-400/40" />
                    <ShimmerBox className="h-[22px] w-20 rounded bg-amber-500/25 dark:bg-amber-400/25" />
                  </div>
                </div>

                <div className="p-1.5 py-[7px] my-[1px] rounded text-slate-400 shrink-0">
                  <ShimmerBox className="w-[22px] h-[22px] rounded-md" />
                </div>
              </>
            )}
          </div>

          {/* Mobile View (< 1024px): ALWAYS Expanded Brand Text & Close Drawer Button */}
          <div className="flex lg:hidden items-center justify-between w-full">
            <div className="flex items-center gap-2 min-w-0">
              <div className="text-[18px] sm:text-[19.5px] font-black flex items-center gap-1 leading-none tracking-tight select-none font-display">
                <ShimmerBox className="h-[22px] w-7 rounded bg-[#0059bb]/30 dark:bg-[#0059bb]/40" />
                <ShimmerBox className="h-[22px] w-16 rounded bg-slate-200/90 dark:bg-slate-700/80" />
                <div className="h-4 w-1 rounded-full bg-amber-400/40" />
                <ShimmerBox className="h-[22px] w-20 rounded bg-amber-500/25 dark:bg-amber-400/25" />
              </div>
            </div>

            <div className="p-1.5 py-[7px] my-[1px] rounded text-slate-400 shrink-0">
              <ShimmerBox className="w-[22px] h-[22px] rounded-md" />
            </div>
          </div>
        </div>

        {/* 2. NAVIGATION SKELETON */}
        <div
          className={`sidebar-nav flex-1 overflow-y-auto px-2.5 pb-8 lg:pb-2 py-3.5 space-y-4 hide-scrollbar select-none ${
            collapsed ? "lg:py-1.5 lg:space-y-0.5" : "lg:py-3.5 lg:space-y-4"
          }`}
        >
          {sections.map((section, sIdx) => (
            <div key={sIdx} className="sidebar-section">
              {/* Section Header Divider */}
              <div
                className={`items-center gap-2 px-2.5 mb-2 select-none flex ${
                  collapsed ? "lg:hidden" : "lg:flex"
                }`}
              >
                <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 font-display shrink-0">
                  {section.title}
                </span>
                <div className="h-[1px] flex-1 border-b border-dashed border-slate-200 dark:border-white/10" />
              </div>

              {/* Section Links */}
              <div className="space-y-0.5">
                {section.links.map((link) => {
                  const isActive =
                    pathname === link.path ||
                    (link.path !== "/" && pathname?.startsWith(link.path)) ||
                    (link.path === "/community/leaderboard" && pathname?.startsWith("/community")) ||
                    (!pathname && link.path === "/dashboard");

                  return (
                    <React.Fragment key={link.path}>
                      <div
                        className={`sidebar-link ${
                          isActive
                            ? "active bg-[#e8edf5] text-slate-900 dark:bg-slate-800 dark:text-white font-extrabold"
                            : "font-semibold"
                        } transition-all duration-200 flex items-center justify-between px-3.5 py-2.5 w-full rounded-xl relative ${
                          collapsed
                            ? "lg:justify-center lg:px-0 lg:w-11 lg:h-10 lg:mx-auto lg:rounded-xl lg:before:!hidden"
                            : "lg:justify-between lg:px-3.5 lg:py-2.5 lg:w-full lg:rounded-xl"
                        }`}
                      >
                        <div
                          className={`flex items-center gap-3.5 min-w-0 ${
                            collapsed ? "lg:justify-center" : ""
                          }`}
                        >
                          <span className="sidebar-link-icon text-current shrink-0 flex items-center justify-center">
                            <ShimmerBox
                              className={`w-[23px] h-[23px] rounded-md ${
                                isActive
                                  ? "bg-[#0059bb]/30 dark:bg-sky-400/30"
                                  : "bg-slate-200/90 dark:bg-slate-700/80"
                              }`}
                            />
                          </span>
                          <span
                            className={`font-bold text-[14.5px] truncate inline-flex items-center ${
                              collapsed ? "lg:hidden" : "lg:inline-flex"
                            }`}
                          >
                            <ShimmerBox
                              className={`h-[16px] rounded-md ${
                                LINK_WIDTH_MAP[link.name] || "w-[72px]"
                              } ${
                                isActive
                                  ? "bg-slate-300 dark:bg-slate-600"
                                  : "bg-slate-200/90 dark:bg-slate-700/80"
                              }`}
                            />
                          </span>
                          {link.badge && (
                            <span
                              className={`shrink-0 inline-flex items-center ${
                                collapsed ? "lg:hidden" : "lg:inline-flex"
                              }`}
                            >
                              <ShimmerBox
                                className={`h-[17px] rounded-full ${
                                  link.badge === "HOT"
                                    ? "w-[32px] bg-rose-500/25 dark:bg-rose-500/35"
                                    : "w-[24px] bg-purple-500/25 dark:bg-purple-500/35"
                                }`}
                              />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Inline Premium Upgrade Link under Xếp hạng (Mobile ONLY) */}
                      {link.name === "Xếp hạng" && (
                        <div
                          className="sidebar-link font-bold transition-all duration-200 flex items-center justify-between px-3.5 py-2.5 w-full rounded-xl lg:hidden mt-1 bg-blue-50/50 dark:bg-blue-950/30"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="sidebar-link-icon shrink-0 flex items-center justify-center">
                              <ShimmerBox className="w-[23px] h-[23px] rounded-md bg-amber-500/30 dark:bg-amber-400/30" />
                            </span>
                            <ShimmerBox className="h-[16px] w-[128px] rounded-md bg-[#0059bb]/30 dark:bg-sky-400/25" />
                          </div>
                          <ShimmerBox className="w-4 h-4 rounded-sm bg-amber-500/30 shrink-0" />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ))}

          {/* DESKTOP ONLY: Expand Sidebar Button & Theme Switcher when Collapsed */}
          {collapsed && (
            <div className="pt-2 border-t border-slate-100 dark:border-white/5 hidden lg:flex flex-col items-center gap-1">
              <div className="w-11 h-10 rounded-xl flex items-center justify-center">
                <ShimmerBox className="w-[23px] h-[23px] rounded-md" />
              </div>
              <div className="w-11 h-10 rounded-xl flex items-center justify-center">
                <ShimmerBox className="w-[23px] h-[23px] rounded-md" />
              </div>
            </div>
          )}
        </div>

        {/* 3. SIDEBAR FOOTER SKELETON (DESKTOP ONLY) */}
        <div
          className={`sidebar-footer shrink-0 hidden lg:block border-t border-slate-100 dark:border-slate-800/80 ${
            collapsed
              ? "lg:p-2.5 lg:space-y-0 lg:bg-white dark:lg:bg-slate-900 lg:z-20"
              : "lg:p-3.5 lg:space-y-3"
          }`}
        >
          {/* Desktop Expanded Premium Card Skeleton */}
          <div className={`${collapsed ? "hidden" : "hidden lg:block"}`}>
            <div className="w-full py-3 px-4 rounded-xl border border-blue-200/80 dark:border-blue-800/40 bg-blue-50/70 dark:bg-blue-950/40 flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-2 min-w-0">
                <ShimmerBox className="w-4 h-4 rounded-sm bg-amber-400/50" />
                <ShimmerBox className="h-[14px] w-[128px] rounded-md bg-[#0059bb]/30 dark:bg-sky-400/30" />
              </div>
              <ShimmerBox className="w-4 h-4 rounded-sm bg-amber-400/50 shrink-0" />
            </div>
          </div>

          <div className="relative">
            {collapsed ? (
              /* Desktop Collapsed Compact Avatar Button Skeleton */
              <div className="hidden lg:flex w-11 h-11 rounded-full items-center justify-center mx-auto shadow-2xs overflow-hidden shrink-0">
                <ShimmerCircle size="w-11 h-11" />
              </div>
            ) : (
              /* Expanded Full User Card Skeleton */
              <div className="w-full flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xs">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <ShimmerCircle size="w-[38px] h-[38px]" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <ShimmerBox className="h-[15px] w-28 rounded-md bg-slate-300 dark:bg-slate-600" />
                    <ShimmerBox className="h-[12px] w-36 rounded-md bg-slate-200/80 dark:bg-slate-700/70" />
                  </div>
                </div>

                <ShimmerBox className="w-[18px] h-[18px] rounded-md bg-slate-200/80 dark:bg-slate-700/70 shrink-0 ml-2" />
              </div>
            )}
          </div>
        </div>
      </div>

      {open && <div className="sidebar-overlay active" />}
    </>
  );
}

export default function Sidebar() {
  const [mounted, setMounted] = React.useState(false);
  const { user, hasCheckedSession, logout } = useAuthStore();
  const { sidebarCollapsed, sidebarOpen } = useUiStore();
  const isSessionLoading = !user && !hasCheckedSession;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <SidebarSkeleton collapsed={sidebarCollapsed} open={sidebarOpen} />;
  }

  const currentUser = user || {
    fullName: "Học viên XP Voca",
    username: "learner",
  };

  return (
    <SidebarNavInner
      userName={currentUser.fullName || currentUser.username || "Học viên XP Voca"}
      user={currentUser}
      isSessionLoading={isSessionLoading}
      onLogout={logout}
    />
  );
}
