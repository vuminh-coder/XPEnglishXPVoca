"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import {
  readPersistedSidebarCollapsed,
  useUiStore,
} from "@/stores/uiStore";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  BookOpen,
  FileText,
  LogOut,
  Compass,
  Trophy,
  Headphones,
  PanelLeftClose,
  PanelLeft,
  ChevronDown,
  Crown,
  Video,
  ListOrdered,
  BookMarked,
  BarChart3,
  Wand2,
  User,
  BookText,
  GraduationCap,
  ShieldAlert,
  Sun,
  Moon,
  Bot,
} from "lucide-react";
import { ThemeMenuSublist } from "@/shared/components/feedback/ThemeSelector";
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
    title: "Chính",
    links: [
      {
        name: "Trang chủ",
        path: "/dashboard",
        icon: <Home className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "dashboard",
      },
      {
        name: "Thống kê",
        path: "/analytics",
        icon: <BarChart3 className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "analytics",
      },
    ],
  },
  {
    title: "Luyện tập",
    links: [
      {
        name: "Luyện Nghe – Nói",
        path: "/study/listening-speaking",
        icon: <Headphones className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "listening-speaking",
      },
      {
        name: "Hội thoại AI",
        path: "/ai/conversation",
        icon: <Wand2 className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "aichat",
      },
      {
        name: "Đọc hiểu",
        path: "/study/reading",
        icon: <BookText className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "reading",
      },
      {
        name: "Luyện Từ & Câu",
        path: "/study/practice",
        icon: <BookOpen className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "practice",
      },
      {
        name: "Thi thử đề",
        path: "/study/exam-prep",
        icon: <FileText className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "examprep",
      },
    ],
  },
  {
    title: "Tài liệu",
    links: [
      {
        name: "Video của tôi",
        path: "/myvideo",
        icon: <Video className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "myvideo",
      },
      {
        name: "Danh sách từ",
        path: "/vocabulary",
        icon: <ListOrdered className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "vocabulary",
      },
      {
        name: "Ngữ pháp AI",
        path: "/study/grammar",
        icon: <BookMarked className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "grammar",
      },
    ],
  },
  {
    title: "Tiến độ",
    links: [
      {
        name: "Lộ trình AI",
        path: "/roadmap",
        icon: <Compass className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
        page: "roadmap",
      },
      {
        name: "Xếp hạng",
        path: "/community/leaderboard",
        icon: <Trophy className="w-[1.375rem] h-[1.375rem]" strokeWidth={1.85} />,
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
    resolvedTheme,
    toggleTheme,
    sidebarOpen,
    sidebarCollapsed,
    toggleSidebar,
    toggleSidebarCollapsed,
  } = useUiStore();
  const activeIsDark = resolvedTheme === "dark";
  const isAiDismissed = useAiChatbotStore((state) => state.isDismissed);
  const isAiActive = !isAiDismissed;
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const userMenuRef = React.useRef<HTMLDivElement | null>(null);
  const navRef = React.useRef<HTMLElement | null>(null);
  const isPointerInteractionRef = React.useRef(false);
  const [scrollFades, setScrollFades] = React.useState<{
    top: boolean;
    bottom: boolean;
  }>({ top: false, bottom: false });
  const [collapsedTooltip, setCollapsedTooltip] = React.useState<{
    key: string;
    label: string;
    top: number;
    left: number;
  } | null>(null);

  const isDesktopViewport = () =>
    typeof window === "undefined" || window.innerWidth >= 1024;

  const showCollapsedTooltip = React.useCallback(
    (key: string, label: string, target: HTMLElement, fromFocus = false) => {
      if (!sidebarCollapsed || !isDesktopViewport()) return;
      if (fromFocus && isPointerInteractionRef.current) return;
      const rect = target.getBoundingClientRect();
      const hasCoords =
        rect.width > 0 || rect.height > 0 || rect.top > 0 || rect.left > 0;
      setCollapsedTooltip({
        key,
        label,
        top: hasCoords ? rect.top + rect.height / 2 : 0,
        left: hasCoords ? rect.right + 10 : 78,
      });
    },
    [sidebarCollapsed]
  );

  React.useEffect(() => {
    const onPointerDown = () => {
      isPointerInteractionRef.current = true;
    };
    const onKeyDown = () => {
      isPointerInteractionRef.current = false;
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  const clearCollapsedTooltip = React.useCallback((key?: string) => {
    setCollapsedTooltip((prev) => {
      if (!prev) return null;
      if (key && prev.key !== key) return prev;
      return null;
    });
  }, []);

  React.useEffect(() => {
    setCollapsedTooltip(null);
  }, [sidebarCollapsed, pathname]);

  React.useEffect(() => {
    if (!sidebarCollapsed || !collapsedTooltip) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCollapsedTooltip(null);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [sidebarCollapsed, collapsedTooltip]);

  const updateScrollFades = React.useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 2) {
      setScrollFades((prev) =>
        prev.top || prev.bottom ? { top: false, bottom: false } : prev
      );
      return;
    }
    const top = el.scrollTop > 2;
    const bottom = el.scrollTop < maxScroll - 2;
    setScrollFades((prev) =>
      prev.top === top && prev.bottom === bottom ? prev : { top, bottom }
    );
  }, []);

  React.useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    // Reset to top on mount / route change so first items never stay clipped behind header,
    // then scroll only when the active item sits outside the visible viewport frame.
    el.scrollTop = 0;
    const activeEl = el.querySelector('[aria-current="page"]') as HTMLElement | null;
    if (activeEl) {
      const elRect = el.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      const hasLayoutMetrics = elRect.height > 0 && activeRect.height > 0;
      if (hasLayoutMetrics) {
        const padding = 8;
        if (activeRect.top < elRect.top + padding) {
          el.scrollTop = Math.max(
            0,
            el.scrollTop - (elRect.top + padding - activeRect.top)
          );
        } else if (activeRect.bottom > elRect.bottom - padding) {
          el.scrollTop += activeRect.bottom - (elRect.bottom - padding);
        }
      } else if (typeof activeEl.scrollIntoView === "function") {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }

    updateScrollFades();

    const onResize = () => updateScrollFades();
    window.addEventListener("resize", onResize);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => updateScrollFades());
      observer.observe(el);
    }

    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
  }, [pathname, sidebarCollapsed, sidebarOpen, updateScrollFades]);

  React.useEffect(() => {
    if (!sidebarOpen || typeof window === "undefined") return;
    if (window.innerWidth >= 1024) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggleSidebar();
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [sidebarOpen, toggleSidebar]);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setShowUserMenu(false);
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
          className={`flex items-center justify-between px-4 min-h-[3.5rem] shrink-0 border-b border-theme/60 ${
            sidebarCollapsed
              ? "lg:h-auto lg:px-2 lg:py-2"
              : "lg:h-[3.75rem] lg:px-4"
          }`}
        >
          {/* Desktop View (>= 1024px) */}
          <div
            className={`hidden lg:flex w-full ${
              sidebarCollapsed
                ? "flex-col items-center gap-1"
                : "items-center justify-between"
            }`}
          >
            {sidebarCollapsed ? (
              /* Collapsed Desktop: Wordmark-synced monogram + always-visible Expand button */
              <>
                <Link
                  href="/dashboard"
                  aria-label="Trang chủ XP English"
                  data-testid="sidebar-collapsed-wordmark"
                  aria-describedby={
                    collapsedTooltip?.key === "collapsed-brand"
                      ? "sidebar-collapsed-tooltip"
                      : undefined
                  }
                  onMouseEnter={(e) =>
                    showCollapsedTooltip("collapsed-brand", "Trang chủ", e.currentTarget)
                  }
                  onMouseLeave={() => clearCollapsedTooltip("collapsed-brand")}
                  onFocus={(e) =>
                    showCollapsedTooltip("collapsed-brand", "Trang chủ", e.currentTarget, true)
                  }
                  onBlur={() => clearCollapsedTooltip("collapsed-brand")}
                  className="mx-auto flex items-center justify-center w-10 h-8 rounded-lg overflow-visible hover:bg-surface-hover transition-colors focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 select-none"
                >
                  <span className="font-display font-bold text-[1.0625rem] tracking-tight leading-none">
                    <span className="text-main">X</span>
                    <span className="text-brand-text">P</span>
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setCollapsedTooltip(null);
                    toggleSidebarCollapsed();
                  }}
                  onMouseEnter={(e) =>
                    showCollapsedTooltip(
                      "collapsed-expand",
                      "Mở rộng thanh bên",
                      e.currentTarget
                    )
                  }
                  onMouseLeave={() => clearCollapsedTooltip("collapsed-expand")}
                  onFocus={(e) =>
                    showCollapsedTooltip(
                      "collapsed-expand",
                      "Mở rộng thanh bên",
                      e.currentTarget,
                      true
                    )
                  }
                  onBlur={() => clearCollapsedTooltip("collapsed-expand")}
                  aria-describedby={
                    collapsedTooltip?.key === "collapsed-expand"
                      ? "sidebar-collapsed-tooltip"
                      : undefined
                  }
                  className="w-10 h-8 rounded-lg bg-transparent text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer shrink-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
                  aria-label="Mở rộng thanh bên"
                >
                  <PanelLeft className="w-[1.1875rem] h-[1.1875rem] stroke-[1.9]" />
                </button>
              </>
            ) : (
              /* When expanded on Desktop: Brand Text + Collapse Toggle Button */
              <>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-2 shrink-0"
                >
                  <div className="text-[1.0625rem] sm:text-[1.125rem] font-bold text-main flex items-center gap-1.5 whitespace-nowrap font-display leading-snug py-0.5 tracking-tight select-none">
                    <span>XP English</span>
                    <span className="text-muted-theme font-normal">|</span>
                    <span className="text-brand-text">XP Voca</span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={toggleSidebarCollapsed}
                  className="w-8 h-8 rounded-lg bg-transparent hover:bg-surface-hover text-sub hover:text-main transition-colors cursor-pointer shrink-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
                  title="Thu gọn thanh bên"
                  aria-label="Thu gọn thanh bên"
                >
                  <PanelLeftClose className="w-[1.25rem] h-[1.25rem] stroke-[1.9]" />
                </button>
              </>
            )}
          </div>

          {/* Mobile View (< 1024px): ALWAYS Expanded Brand Text & Close Drawer Button */}
          <div className="flex lg:hidden items-center justify-between w-full">
            <Link
              href="/dashboard"
              onClick={() => sidebarOpen && toggleSidebar()}
              className="flex items-center gap-1.5 shrink-0"
            >
              <div className="text-[1.0625rem] sm:text-[1.125rem] font-bold text-main flex items-center gap-1.5 whitespace-nowrap font-display leading-snug py-0.5 tracking-tight select-none">
                <span>XP English</span>
                <span className="text-muted-theme font-normal">|</span>
                <span className="text-brand-text">XP Voca</span>
              </div>
            </Link>

            <button
              type="button"
              onClick={toggleSidebar}
              className="p-1 bg-transparent hover:bg-transparent text-sub hover:text-main transition-colors cursor-pointer shrink-0 border-0 outline-none flex items-center justify-center"
              title="Đóng thanh bên"
              aria-label="Đóng thanh bên"
            >
              <PanelLeftClose className="w-[1.25rem] h-[1.25rem] stroke-[1.9]" />
            </button>
          </div>
        </div>

        {/* 2. NAVIGATION LINKS (Bounded middle region with scroll edge fade cues) */}
        <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
          <div
            aria-hidden="true"
            data-testid="sidebar-fade-top"
            className={`pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[var(--bg-sidebar)] via-[var(--bg-sidebar)]/85 to-transparent z-10 transition-opacity duration-150 ${
              scrollFades.top ? "opacity-100" : "opacity-0"
            }`}
          />
          <nav
            ref={navRef}
            aria-label="Điều hướng chính"
            onScroll={() => {
              updateScrollFades();
              clearCollapsedTooltip();
            }}
            className={`sidebar-nav flex-1 min-h-0 overflow-y-auto px-2.5 pb-6 lg:pb-2.5 py-2.5 space-y-2.5 select-none ${
              sidebarCollapsed ? "lg:py-1.5 lg:space-y-0.5" : "lg:py-3 lg:space-y-2.5"
            }`}
          >
            {sections.map((section, idx) => (
              <div
                key={idx}
                className={`sidebar-section ${
                  sidebarCollapsed ? "lg:!mb-1" : ""
                }`}
              >
                {/* Sentence-case Section Header */}
                <div
                  className={`px-3 mb-1 select-none flex items-center ${
                    sidebarCollapsed ? "lg:hidden" : "lg:flex"
                  }`}
                >
                  <span className="text-xs font-semibold text-muted-theme shrink-0">
                    {section.title}
                  </span>
                </div>

                {/* Section Links */}
                <div className="space-y-0.5">
                  {section.links.map((link) => {
                    const isActive =
                      pathname === link.path ||
                      (link.path !== "/" && pathname.startsWith(link.path)) ||
                      (link.path === "/study/listening-speaking" &&
                        (pathname?.startsWith("/study/dictation") ||
                          pathname?.startsWith("/study/shadowing") ||
                          pathname?.startsWith("/study/listening"))) ||
                      (link.path === "/study/practice" &&
                        (pathname?.startsWith("/study/word-link") ||
                          pathname?.startsWith("/study/sentence-builder") ||
                          pathname?.startsWith("/study/match"))) ||
                      (link.path === "/community/leaderboard" && pathname?.startsWith("/community"));

                    return (
                      <React.Fragment key={link.path}>
                        <Link
                          href={link.path}
                          aria-label={sidebarCollapsed ? link.name : undefined}
                          aria-describedby={
                            sidebarCollapsed && collapsedTooltip?.key === link.path
                              ? "sidebar-collapsed-tooltip"
                              : undefined
                          }
                          aria-current={isActive ? "page" : undefined}
                          onMouseEnter={(e) => {
                            prefetchRouteData(link.path);
                            if (sidebarCollapsed) {
                              showCollapsedTooltip(link.path, link.name, e.currentTarget);
                            }
                          }}
                          onMouseLeave={() => clearCollapsedTooltip(link.path)}
                          onFocus={(e) => {
                            if (sidebarCollapsed) {
                              showCollapsedTooltip(link.path, link.name, e.currentTarget, true);
                            }
                          }}
                          onBlur={() => clearCollapsedTooltip(link.path)}
                          onTouchStart={() => prefetchRouteData(link.path)}
                          onClick={() => {
                            clearCollapsedTooltip();
                            if (sidebarOpen) toggleSidebar();
                          }}
                          className={`sidebar-link ${
                            isActive
                              ? "active bg-brand-tint text-brand-text font-semibold"
                              : "text-sub hover:text-main hover:bg-surface-hover font-medium"
                          } transition-colors duration-150 flex items-center justify-between px-3.5 py-2 w-full rounded-xl relative focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2 ${
                            sidebarCollapsed
                              ? "lg:justify-center lg:px-0 lg:w-11 lg:h-9 lg:mx-auto lg:rounded-xl lg:before:!hidden"
                              : "lg:justify-between lg:px-3.5 lg:py-2 lg:w-full lg:rounded-xl"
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
                              className={`font-semibold text-[0.875rem] whitespace-nowrap overflow-visible select-none inline-block pr-1 ${
                                sidebarCollapsed ? "lg:hidden" : "lg:inline-block"
                              }`}
                            >
                              {link.name}
                            </span>
                            {link.badge && (
                              <span
                                className={`px-2 py-0.5 rounded-md text-[0.6875rem] font-semibold bg-brand-tint text-brand-text shrink-0 inline-block ${
                                  sidebarCollapsed ? "lg:hidden" : "lg:inline-block"
                                }`}
                              >
                                {link.badge}
                              </span>
                            )}
                          </div>
                        </Link>

                        {/* Inline Account Upgrade Link under Xếp hạng (Mobile ONLY) */}
                        {link.name === "Xếp hạng" && (
                          <Link
                            href="/premium"
                            onClick={() => sidebarOpen && toggleSidebar()}
                            className={`sidebar-link font-semibold transition-colors flex items-center justify-between px-3 py-2 w-full rounded-lg lg:hidden mt-1 border border-theme ${
                              user?.isPremium
                                ? "text-amber-text bg-amber-tint/70 hover:bg-amber-tint"
                                : "text-brand-text bg-surface hover:bg-surface-hover"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="sidebar-link-icon shrink-0">
                                <Crown className="w-[1.25rem] h-[1.25rem] text-amber-text" strokeWidth={1.85} />
                              </span>
                              <span className="font-semibold text-[0.875rem] whitespace-nowrap select-none">
                                Nâng cấp Premium
                              </span>
                            </div>
                          </Link>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ))}

          </nav>
          <div
            aria-hidden="true"
            data-testid="sidebar-fade-bottom"
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[var(--bg-sidebar)] via-[var(--bg-sidebar)]/85 to-transparent z-10 transition-opacity duration-150 ${
              scrollFades.bottom ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        {/* 3. SIDEBAR FOOTER: USER PROFILE & THEME TOGGLE */}
        <div
          className={`sidebar-footer shrink-0 border-t border-theme p-3 ${
            sidebarCollapsed
              ? "lg:px-2 lg:py-2 lg:space-y-1.5 lg:bg-sidebar lg:z-20"
              : "lg:p-3.5 lg:space-y-3"
          }`}
        >
          {/* Desktop Collapsed Quick Theme Switcher (kept in fixed footer above avatar) */}
          {sidebarCollapsed && (() => {
            const toggleLabel = activeIsDark
              ? "Chuyển sang chế độ sáng"
              : "Chuyển sang chế độ tối";
            return (
              <div className="hidden lg:flex justify-center">
                <button
                  type="button"
                  onClick={toggleTheme}
                  onMouseEnter={(e) =>
                    showCollapsedTooltip("collapsed-theme", toggleLabel, e.currentTarget)
                  }
                  onMouseLeave={() => clearCollapsedTooltip("collapsed-theme")}
                  onFocus={(e) =>
                    showCollapsedTooltip("collapsed-theme", toggleLabel, e.currentTarget, true)
                  }
                  onBlur={() => clearCollapsedTooltip("collapsed-theme")}
                  aria-describedby={
                    collapsedTooltip?.key === "collapsed-theme"
                      ? "sidebar-collapsed-tooltip"
                      : undefined
                  }
                  aria-label={toggleLabel}
                  className="w-10 h-9 rounded-xl hover:bg-surface-hover text-sub hover:text-main transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
                >
                  {activeIsDark ? (
                    <Moon className="w-[1.25rem] h-[1.25rem] text-current shrink-0" strokeWidth={1.9} aria-hidden="true" />
                  ) : (
                    <Sun className="w-[1.25rem] h-[1.25rem] text-current shrink-0" strokeWidth={1.9} aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })()}
          {/* Desktop Expanded Upgrade Link */}
          <div className={`${sidebarCollapsed ? "hidden" : "hidden lg:block"}`}>
            <Link
              href="/premium"
              className={`w-full py-2.5 px-3 rounded-lg border text-xs font-semibold flex items-center gap-2 transition-colors ${
                user?.isPremium
                  ? "bg-amber-tint/70 border-theme text-amber-text hover:bg-amber-tint"
                  : "bg-surface border-theme text-brand-text hover:bg-surface-hover"
              }`}
            >
              <Crown
                className="w-4 h-4 text-amber-text shrink-0"
                strokeWidth={1.9}
              />
              <span>Nâng cấp Premium</span>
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
                  className={`absolute z-[9999] p-1.5 rounded-2xl bg-surface border border-theme shadow-[var(--shadow-modal)] max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain space-y-0.5 select-none ${
                    sidebarCollapsed
                      ? "bottom-full mb-2 left-0 right-0 lg:left-full lg:ml-3 lg:bottom-0 lg:w-64 lg:right-auto"
                      : "bottom-full mb-2 left-0 right-0 lg:right-auto lg:w-64"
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
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-[0.875rem] text-main hover:bg-surface-hover transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <User className="w-[1.125rem] h-[1.125rem] text-sub stroke-[1.8] shrink-0" />
                    <span>Hồ sơ</span>
                  </Link>

                  <Link
                    href="/onboarding"
                    onClick={() => {
                      setShowUserMenu(false);
                      if (sidebarOpen) toggleSidebar();
                    }}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-[0.875rem] text-main hover:bg-surface-hover transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <GraduationCap className="w-[1.125rem] h-[1.125rem] text-brand-text stroke-[1.8] shrink-0" />
                    <span>Kiểm tra trình độ</span>
                  </Link>

                  {user?.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      onClick={() => {
                        setShowUserMenu(false);
                        if (sidebarOpen) toggleSidebar();
                      }}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-[0.875rem] text-amber-text hover:bg-amber-tint transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ShieldAlert className="w-[1.125rem] h-[1.125rem] text-amber-text stroke-[1.8] shrink-0" />
                      <span>Quản trị Admin</span>
                    </Link>
                  )}

                  {/* 2. Theme Selector (Mode + Palette) & AI Mentor Toggle — Desktop only (Mobile uses AppTopHeader) */}
                  <div className="hidden lg:block">
                    <div className="my-1.5 border-t border-theme" />
                    <div className="px-1 py-1 space-y-1.5">
                      <span className="block px-0.5 text-xs font-semibold text-main">
                        Giao diện
                      </span>
                      <ThemeMenuSublist compact />
                    </div>

                    <div className="my-1 border-t border-theme" />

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
                            className={`w-3.5 h-3.5 rounded-full bg-[var(--color-primary-contrast)] shadow-xs transform transition-transform duration-200 ease-in-out ${
                              isAiActive ? "translate-x-3.5" : "translate-x-0"
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Đăng xuất */}
                  <div className="my-1 border-t border-theme" />

                  <button
                    type="button"
                    onClick={() => {
                      setShowUserMenu(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-[0.875rem] text-crimson-text hover:bg-crimson-tint transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <LogOut className="w-[1.125rem] h-[1.125rem] text-crimson-text stroke-[1.8] shrink-0" />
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
                  onMouseEnter={(e) =>
                    showCollapsedTooltip("collapsed-avatar", userName, e.currentTarget)
                  }
                  onMouseLeave={() => clearCollapsedTooltip("collapsed-avatar")}
                  onFocus={(e) =>
                    showCollapsedTooltip("collapsed-avatar", userName, e.currentTarget, true)
                  }
                  onBlur={() => clearCollapsedTooltip("collapsed-avatar")}
                  aria-describedby={
                    collapsedTooltip?.key === "collapsed-avatar"
                      ? "sidebar-collapsed-tooltip"
                      : undefined
                  }
                  aria-label={`Tài khoản: ${userName}`}
                  aria-expanded={showUserMenu}
                  className="hidden lg:flex w-10 h-10 rounded-full items-center justify-center mx-auto shadow-2xs hover:opacity-90 transition-opacity cursor-pointer overflow-hidden shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] focus-visible:outline-offset-2"
                >
                  <UserAvatar
                    avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                    imageUrl={user?.imageUrl}
                    avatar={(user as any)?.avatar}
                    emoji={user?.avatarEmoji}
                    name={userName}
                    size="w-10 h-10"
                    className="w-full h-full"
                    loading={isSessionLoading}
                  />
                </button>

                {/* Mobile Full User Card Button (Always full width & readable on Mobile Drawer) */}
                <button
                  type="button"
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex lg:hidden w-full items-center justify-between p-3 rounded-xl bg-surface border border-theme hover:border-theme-strong transition-all cursor-pointer text-left shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <UserAvatar
                      avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                      imageUrl={user?.imageUrl}
                      avatar={(user as any)?.avatar}
                      emoji={user?.avatarEmoji}
                      name={userName}
                      size="w-[2.375rem] h-[2.375rem]"
                      loading={isSessionLoading}
                    />
                    {isSessionLoading ? (
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <ShimmerBox className="h-[0.875rem] w-24 rounded-md bg-canvas-subtle" />
                        <ShimmerBox className="h-[0.6875rem] w-32 rounded-md bg-canvas-subtle" />
                      </div>
                    ) : (
                      <div className="min-w-0 flex-1">
                        <span className="text-[0.875rem] font-bold text-main truncate block">
                          {userName}
                        </span>
                        <span className="text-xs font-medium text-muted-theme block truncate mt-0.5">
                          {user?.email ||
                            (user?.username
                              ? `@${user.username}`
                              : "Thành viên XP Voca")}
                        </span>
                      </div>
                    )}
                  </div>

                  <ChevronDown
                    className={`w-[1.125rem] h-[1.125rem] text-muted-theme shrink-0 stroke-[1.8] transition-transform duration-200 ${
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
                className="w-full flex items-center justify-between p-3 rounded-xl bg-surface border border-theme hover:border-theme-strong transition-all cursor-pointer text-left shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <UserAvatar
                    avatarUrl={user?.avatarUrl || user?.imageUrl || (user as any)?.avatar}
                    imageUrl={user?.imageUrl}
                    avatar={(user as any)?.avatar}
                    emoji={user?.avatarEmoji}
                    name={userName}
                    size="w-[2.375rem] h-[2.375rem]"
                    loading={isSessionLoading}
                  />
                  {isSessionLoading ? (
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <ShimmerBox className="h-[0.875rem] w-24 rounded-md bg-canvas-subtle" />
                      <ShimmerBox className="h-[0.6875rem] w-32 rounded-md bg-canvas-subtle" />
                    </div>
                  ) : (
                    <div className="min-w-0 flex-1">
                      <span className="text-[0.875rem] font-bold text-main truncate block">
                        {userName}
                      </span>
                      <span className="text-xs font-medium text-muted-theme block truncate mt-0.5">
                        {user?.email ||
                          (user?.username
                            ? `@${user.username}`
                            : "Thành viên XP Voca")}
                      </span>
                    </div>
                  )}
                </div>

                <ChevronDown
                  className={`w-[1.125rem] h-[1.125rem] text-muted-theme shrink-0 stroke-[1.8] transition-transform duration-200 ${
                    showUserMenu ? "rotate-180" : ""
                  }`}
                />
              </button>
            )}
          </div>
        </div>

        {sidebarCollapsed && collapsedTooltip && !showUserMenu && (
          <div
            id="sidebar-collapsed-tooltip"
            role="tooltip"
            style={{
              top: `${collapsedTooltip.top}px`,
              left: `${collapsedTooltip.left}px`,
            }}
            className="fixed -translate-y-1/2 pointer-events-none hidden lg:flex items-center px-2.5 py-1.5 rounded-lg bg-surface text-main border border-theme-strong text-xs font-semibold whitespace-nowrap shadow-[var(--shadow-elevated)] z-[9999]"
          >
            {collapsedTooltip.label}
          </div>
        )}
      </div>

      <div
        className={`sidebar-overlay ${sidebarOpen ? "active" : ""}`}
        onClick={toggleSidebar}
      ></div>
    </>
  );
}

const LINK_WIDTH_MAP: Record<string, string> = {
  "Trang chủ": "w-[4.5rem]",
  "Phát âm IPA": "w-[5.75rem]",
  "Luyện Nghe – Nói": "w-[7.375rem]",
  "Dictation": "w-[4rem]",
  "Shadowing": "w-[5rem]",
  "Hội thoại AI": "w-[5.375rem]",
  "Đọc hiểu": "w-[4.625rem]",
  "Luyện Từ & Câu": "w-[6.75rem]",
  "Luyện từ vựng": "w-[6.125rem]",
  "Thi thử đề": "w-[4.75rem]",
  "Video của tôi": "w-[5.875rem]",
  "Danh sách từ": "w-[5.75rem]",
  "Ngữ pháp AI": "w-[5.375rem]",
  "Lộ trình AI": "w-[5.125rem]",
  "Thống kê": "w-[3.875rem]",
  "Xếp hạng": "w-[4.375rem]",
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
          className={`flex items-center justify-between px-4 min-h-[3.5rem] shrink-0 border-b border-theme/60 ${
            collapsed
              ? "lg:h-auto lg:px-2 lg:py-2"
              : "lg:h-[3.75rem] lg:px-4"
          }`}
        >
          {/* Desktop View (>= 1024px) */}
          <div
            className={`hidden lg:flex w-full ${
              collapsed
                ? "flex-col items-center gap-1"
                : "items-center justify-between"
            }`}
          >
            {collapsed ? (
              /* Collapsed Desktop: Monogram + Expand button skeleton */
              <>
                <div className="mx-auto flex items-center justify-center w-10 h-8 select-none">
                  <ShimmerBox className="w-7 h-5 rounded-md bg-brand/25" />
                </div>
                <div className="w-10 h-8 flex items-center justify-center">
                  <ShimmerBox className="w-5 h-5 rounded-md" />
                </div>
              </>
            ) : (
              /* When expanded on Desktop: Brand Text + Collapse Toggle Button */
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <div className="text-[1.125rem] sm:text-[1.21875rem] font-black flex items-center gap-1 leading-none tracking-tight select-none font-display">
                    <ShimmerBox className="h-[1.375rem] w-7 rounded bg-brand-tint" />
                    <ShimmerBox className="h-[1.375rem] w-16 rounded bg-canvas-subtle" />
                    <div className="h-4 w-1 rounded-full bg-amber-tint" />
                    <ShimmerBox className="h-[1.375rem] w-20 rounded bg-amber-tint" />
                  </div>
                </div>

                <div className="p-1.5 py-[7px] my-[1px] rounded text-muted-theme shrink-0">
                  <ShimmerBox className="w-[1.375rem] h-[1.375rem] rounded-md" />
                </div>
              </>
            )}
          </div>

          {/* Mobile View (< 1024px): ALWAYS Expanded Brand Text & Close Drawer Button */}
          <div className="flex lg:hidden items-center justify-between w-full">
            <div className="flex items-center gap-2 min-w-0">
              <div className="text-[1.125rem] sm:text-[1.21875rem] font-black flex items-center gap-1 leading-none tracking-tight select-none font-display">
                <ShimmerBox className="h-[1.375rem] w-7 rounded bg-brand-tint" />
                <ShimmerBox className="h-[1.375rem] w-16 rounded bg-canvas-subtle" />
                <div className="h-4 w-1 rounded-full bg-amber-tint" />
                <ShimmerBox className="h-[1.375rem] w-20 rounded bg-amber-tint" />
              </div>
            </div>

            <div className="p-1.5 py-[7px] my-[1px] rounded text-muted-theme shrink-0">
              <ShimmerBox className="w-[1.375rem] h-[1.375rem] rounded-md" />
            </div>
          </div>
        </div>

        {/* 2. NAVIGATION SKELETON */}
        <div
          className={`sidebar-nav flex-1 min-h-0 overflow-y-auto px-2.5 pb-6 lg:pb-2.5 py-2.5 space-y-2.5 select-none ${
            collapsed ? "lg:py-1.5 lg:space-y-0.5" : "lg:py-3 lg:space-y-2.5"
          }`}
        >
          {sections.map((section, sIdx) => (
            <div key={sIdx} className="sidebar-section">
              {/* Sentence-case Section Header */}
              <div
                className={`px-3 mb-1 select-none flex items-center ${
                  collapsed ? "lg:hidden" : "lg:flex"
                }`}
              >
                <span className="text-xs font-semibold text-muted-theme shrink-0">
                  {section.title}
                </span>
              </div>

              {/* Section Links */}
              <div className="space-y-0.5">
                {section.links.map((link) => {
                  const isActive =
                    pathname === link.path ||
                    (link.path !== "/" && pathname?.startsWith(link.path)) ||
                    (link.path === "/study/listening-speaking" &&
                      (pathname?.startsWith("/study/dictation") ||
                        pathname?.startsWith("/study/shadowing") ||
                        pathname?.startsWith("/study/listening"))) ||
                    (link.path === "/study/practice" &&
                      (pathname?.startsWith("/study/word-link") ||
                        pathname?.startsWith("/study/sentence-builder") ||
                        pathname?.startsWith("/study/match"))) ||
                    (link.path === "/community/leaderboard" && pathname?.startsWith("/community")) ||
                    (!pathname && link.path === "/dashboard");

                  return (
                    <React.Fragment key={link.path}>
                      <div
                        className={`sidebar-link ${
                          isActive
                            ? "active bg-brand-tint text-brand-text font-semibold"
                            : "font-medium"
                        } transition-colors duration-150 flex items-center justify-between px-3.5 py-2 w-full rounded-xl relative ${
                          collapsed
                            ? "lg:justify-center lg:px-0 lg:w-11 lg:h-10 lg:mx-auto lg:rounded-xl lg:before:!hidden"
                            : "lg:justify-between lg:px-3.5 lg:py-2 lg:w-full lg:rounded-xl"
                        }`}
                      >
                        <div
                          className={`flex items-center gap-3.5 min-w-0 ${
                            collapsed ? "lg:justify-center" : ""
                          }`}
                        >
                          <span className="sidebar-link-icon text-current shrink-0 flex items-center justify-center">
                            <ShimmerBox
                              className={`w-[1.4375rem] h-[1.4375rem] rounded-md ${
                                isActive
                                  ? "bg-brand-tint"
                                  : "bg-canvas-subtle"
                              }`}
                            />
                          </span>
                          <span
                            className={`font-bold text-[0.90625rem] truncate inline-flex items-center ${
                              collapsed ? "lg:hidden" : "lg:inline-flex"
                            }`}
                          >
                            <ShimmerBox
                              className={`h-[1rem] rounded-md ${
                                LINK_WIDTH_MAP[link.name] || "w-[4.5rem]"
                              } ${
                                isActive
                                  ? "bg-brand-tint"
                                  : "bg-canvas-subtle"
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
                                className={`h-[1.0625rem] rounded-full ${
                                  link.badge === "HOT"
                                    ? "w-[2rem] bg-crimson-tint"
                                    : "w-[1.5rem] bg-brand-tint"
                                }`}
                              />
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Inline Premium Upgrade Link under Xếp hạng (Mobile ONLY) */}
                      {link.name === "Xếp hạng" && (
                        <div
                          className="sidebar-link font-bold transition-all duration-200 flex items-center justify-between px-3.5 py-2.5 w-full rounded-xl lg:hidden mt-1 bg-brand-tint/60"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="sidebar-link-icon shrink-0 flex items-center justify-center">
                              <ShimmerBox className="w-[1.4375rem] h-[1.4375rem] rounded-md bg-amber-tint" />
                            </span>
                            <ShimmerBox className="h-[1rem] w-[8rem] rounded-md bg-brand-tint" />
                          </div>
                          <ShimmerBox className="w-4 h-4 rounded-sm bg-amber-tint shrink-0" />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          ))}

        </div>

        {/* 3. SIDEBAR FOOTER SKELETON (DESKTOP ONLY) */}
        <div
          className={`sidebar-footer shrink-0 hidden lg:block border-t border-theme ${
            collapsed
              ? "lg:px-2 lg:py-2 lg:space-y-1.5 lg:bg-sidebar lg:z-20"
              : "lg:p-3.5 lg:space-y-3"
          }`}
        >
          {collapsed && (
            <div className="hidden lg:flex justify-center">
              <div className="w-10 h-9 rounded-xl flex items-center justify-center">
                <ShimmerBox className="w-5 h-5 rounded-md" />
              </div>
            </div>
          )}
          {/* Desktop Expanded Premium Card Skeleton */}
          <div className={`${collapsed ? "hidden" : "hidden lg:block"}`}>
            <div className="w-full py-3 px-4 rounded-xl border border-brand-subtle bg-brand-tint/70 flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-2 min-w-0">
                <ShimmerBox className="w-4 h-4 rounded-sm bg-amber-tint" />
                <ShimmerBox className="h-[0.875rem] w-[8rem] rounded-md bg-brand-tint" />
              </div>
              <ShimmerBox className="w-4 h-4 rounded-sm bg-amber-tint shrink-0" />
            </div>
          </div>

          <div className="relative">
            {collapsed ? (
              /* Desktop Collapsed Compact Avatar Button Skeleton */
              <div className="hidden lg:flex w-10 h-10 rounded-full items-center justify-center mx-auto shadow-2xs overflow-hidden shrink-0">
                <ShimmerCircle size="w-10 h-10" />
              </div>
            ) : (
              /* Expanded Full User Card Skeleton */
              <div className="w-full flex items-center justify-between p-3 rounded-xl bg-surface border border-theme shadow-2xs">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <ShimmerCircle size="w-[2.375rem] h-[2.375rem]" />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <ShimmerBox className="h-[0.9375rem] w-28 rounded-md bg-canvas-subtle" />
                    <ShimmerBox className="h-[0.75rem] w-36 rounded-md bg-canvas-subtle" />
                  </div>
                </div>

                <ShimmerBox className="w-[1.125rem] h-[1.125rem] rounded-md bg-canvas-subtle shrink-0 ml-2" />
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
  const { sidebarCollapsed, sidebarOpen, setSidebarCollapsed } = useUiStore();
  const isSessionLoading = !user && !hasCheckedSession;

  React.useEffect(() => {
    const persisted = readPersistedSidebarCollapsed();
    if (persisted !== null) {
      setSidebarCollapsed(persisted, false);
    }
    setMounted(true);
  }, [setSidebarCollapsed]);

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
