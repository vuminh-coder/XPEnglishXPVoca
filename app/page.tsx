"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Headphones,
  LogIn,
  Menu,
  MessageSquare,
  Swords,
  Target,
  X,
} from "lucide-react";
import { LandingShowcaseDeck } from "@/features/landing/components/LandingShowcaseDeck";
import { ThemePopoverButton } from "@/shared/components/feedback/ThemeSelector";

const HEATMAP_LEVELS = [1, 2, 3, 2, 4, 3, 4, 2, 3, 4, 4, 3, 4, 4] as const;

const VOCAB_TRACKS = [
  { name: "IELTS Academic", meta: "1,200+ từ · B2–C1", href: "/vocabulary", dot: "bg-brand" },
  { name: "TOEIC Công sở & Kinh doanh", meta: "900+ từ · Chuyên ngành", href: "/vocabulary", dot: "bg-amber-500" },
  { name: "Oxford 3000 Căn bản", meta: "3,000+ từ · A1–B2", href: "/vocabulary", dot: "bg-[#10b981]" },
  { name: "Phụ đề Video YouTube & .SRT", meta: "Lưu trực tiếp từ video", href: "/myvideo", dot: "bg-[#8b5cf6]" },
] as const;

const CAPABILITIES = [
  {
    title: "Luyện Nghe – Nói",
    desc: "Luyện Dictation và Shadowing theo từng câu phụ đề song ngữ trên video YouTube.",
    href: "/study/listening-speaking",
    cta: "Luyện Nghe – Nói",
    iconWrap: "bg-brand-tint text-brand-text",
    linkColor: "text-brand-text",
    Icon: Headphones,
  },
  {
    title: "Gia sư AI 1-1",
    desc: "Thực hành hội thoại theo tình huống thực tế, sửa lỗi diễn đạt tự nhiên tức thì.",
    href: "/ai/conversation",
    cta: "Mở Gia sư AI",
    iconWrap: "bg-violet-500/12 text-[#8b5cf6] dark:bg-violet-500/20 dark:text-violet-400",
    linkColor: "text-[#8b5cf6] dark:text-violet-400",
    Icon: MessageSquare,
  },
  {
    title: "Lộ trình & Thi thử",
    desc: "Đánh giá đầu vào theo mục tiêu TOEIC/IELTS và luyện đề bấm giờ sát thực tế.",
    href: "/study/exam-prep",
    cta: "Xem phòng thi",
    iconWrap: "bg-emerald-500/12 text-[#10b981] dark:bg-emerald-500/20 dark:text-emerald-400",
    linkColor: "text-[#10b981] dark:text-emerald-400",
    Icon: Target,
  },
  {
    title: "Đấu trường PvP & XP",
    desc: "Thi đấu phản xạ từ vựng trực tiếp theo thời gian thực và tích lũy chuỗi ngày học.",
    href: "/study/pvp",
    cta: "Vào đấu trường",
    iconWrap: "bg-amber-500/15 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
    linkColor: "text-amber-600 dark:text-amber-400",
    Icon: Swords,
  },
] as const;

export default function LandingPage() {
  const { user, isAuthenticated } = useAuthStore();
  const hasAuthenticatedUser =
    Boolean(isAuthenticated) &&
    Boolean(user?.id) &&
    user!.id !== "local_user" &&
    !user!.id.startsWith("local_user") &&
    !user!.id.startsWith("guest");
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (hasAuthenticatedUser) {
      router.replace("/dashboard");
    }
  }, [hasAuthenticatedUser, router]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 68;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: "smooth",
      });
    }
  };

  return (
    <main
      id="app-content"
      className="min-h-[100dvh] flex flex-col justify-between bg-canvas text-main overflow-x-hidden font-sans antialiased"
    >
      {/* Sticky Minimal Top Navbar (56px) */}
      <header
        className={`fixed top-0 left-0 right-0 w-full h-14 border-b flex items-center z-50 backdrop-blur-md transition-colors duration-200 ${
          isScrolled
            ? "bg-navbar border-theme-strong shadow-2xs"
            : "bg-navbar border-theme"
        }`}
      >
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
          <Link href="/" className="flex items-center gap-1.5 shrink-0">
            <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-main flex items-center gap-1.5 leading-none">
              <span className="text-brand-text">XP</span> English
              <span className="text-amber-500 font-normal">|</span>
              <span className="text-amber-500">XP Voca</span>
            </span>
          </Link>

          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => scrollToSection("features")}
              className="text-[0.8125rem] font-medium text-sub hover:text-brand-text transition-colors cursor-pointer"
            >
              Phương pháp SRS
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("vocab-library")}
              className="text-[0.8125rem] font-medium text-sub hover:text-brand-text transition-colors cursor-pointer"
            >
              Kho từ vựng
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("capabilities")}
              className="text-[0.8125rem] font-medium text-sub hover:text-brand-text transition-colors cursor-pointer"
            >
              Kỹ năng &amp; AI
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            {hasAuthenticatedUser ? (
              <Link
                href="/dashboard"
                className="text-[0.8125rem] font-semibold text-brand-text hover:underline inline-flex items-center gap-1"
              >
                <span>Vào Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-[0.8125rem] font-semibold text-main/85 hover:text-brand-text inline-flex items-center gap-1.5 transition-colors px-1"
                >
                  <LogIn className="w-3.5 h-3.5 text-brand-text" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  href="/register"
                  className="h-8.5 px-3.5 rounded-lg bg-brand-tint text-brand-text border border-brand-subtle hover:opacity-90 text-[0.8125rem] font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <span>Tạo tài khoản</span>
                </Link>
              </>
            )}
            <span className="h-4 w-px bg-theme mx-0.5" aria-hidden="true" />
            <ThemePopoverButton size="sm" variant="surface" align="right" />
          </div>

          <div className="md:hidden flex items-center gap-2 shrink-0">
            <ThemePopoverButton size="sm" variant="surface" align="right" />
            <button
              type="button"
              aria-label="Toggle Mobile Menu"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="w-9 h-9 rounded-lg flex items-center justify-center border border-theme bg-surface text-main cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 top-14 bg-slate-900/35 dark:bg-black/60 backdrop-blur-xs z-35 md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="fixed top-14 left-0 right-0 bg-surface/98 border-b border-theme p-4 z-40 flex flex-col gap-3 shadow-lg backdrop-blur-md md:hidden"
            >
              <div className="flex flex-col divide-y divide-theme">
                <button
                  type="button"
                  onClick={() => scrollToSection("features")}
                  className="py-2.5 text-left text-xs font-semibold text-main hover:text-brand-text cursor-pointer"
                >
                  Phương pháp SRS
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("vocab-library")}
                  className="py-2.5 text-left text-xs font-semibold text-main hover:text-brand-text cursor-pointer"
                >
                  Kho từ vựng
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("capabilities")}
                  className="py-2.5 text-left text-xs font-semibold text-main hover:text-brand-text cursor-pointer"
                >
                  Kỹ năng &amp; AI
                </button>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-theme">
                {hasAuthenticatedUser ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full h-10 bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2"
                  >
                    <span>Vào Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full h-10 bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2"
                    >
                      <span>Bắt đầu miễn phí</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full h-10 border border-theme text-main font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 hover:bg-surface-hover"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Đăng nhập</span>
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* BAND 1: VIBRANT EDITORIAL SPLIT HERO */}
      <section className="pt-18 pb-8 md:pt-20 md:pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 xl:gap-12 items-center">
          {/* Left Hero Copy + Single Solid Primary CTA + Disciplined Metric Strip */}
          <div className="lg:col-span-5 text-left space-y-4 sm:space-y-5">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-text">
                <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
                Nền tảng học tiếng Anh thông minh
              </p>
              <h1 className="text-[1.625rem] sm:text-4xl lg:text-[2rem] xl:text-[2.375rem] font-display font-extrabold leading-[1.18] tracking-[-0.02em] text-main max-w-[30.625rem]">
                Chinh phục từ vựng và phản xạ nghe nói cùng{" "}
                <span className="text-brand-text whitespace-nowrap">
                  XP English
                </span>
              </h1>
              <p className="text-sm sm:text-[0.9375rem] text-sub font-normal leading-relaxed max-w-md">
                Lặp lại ngắt quãng SRS đúng thời điểm chuẩn bị quên, kết hợp nghe chép phụ đề YouTube song ngữ, đấu trường PvP và gia sư AI 1-1.
              </p>
            </div>

            {/* Single Prominent Solid Primary CTA + Quiet Secondary Link */}
            <div className="flex flex-wrap items-center gap-4">
              {hasAuthenticatedUser ? (
                <Link
                  href="/dashboard"
                  className="h-11 px-6 rounded-xl bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-white font-bold text-[0.84375rem] sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <span>Vào Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  href="/register"
                  className="h-11 px-6 rounded-xl bg-brand hover:bg-brand-hover border-b-2 border-brand-lip text-white font-bold text-[0.84375rem] sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <span>Bắt đầu miễn phí</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link
                href="/dashboard"
                className="text-[0.8125rem] sm:text-sm font-medium text-sub hover:text-brand-text inline-flex items-center gap-1 transition-colors py-2 px-1"
              >
                <span>Trải nghiệm ngay</span>
                <ArrowUpRight className="w-4 h-4 text-brand-text" />
              </Link>
            </div>

            {/* Cohesive Low-Noise Metric Strip (60-30-10 Color Discipline) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-x-3 sm:gap-x-5 gap-y-3 pt-4 border-t border-theme max-w-md">
              <div>
                <div className="text-xl sm:text-[1.375rem] font-display font-extrabold tabular-nums whitespace-nowrap text-brand-text leading-tight">
                  10,000+
                </div>
                <div className="text-xs sm:text-[0.8125rem] font-medium text-sub mt-0.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand shrink-0" aria-hidden="true" />
                  <span>Từ vựng A1–C2</span>
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-[1.375rem] font-display font-bold tabular-nums whitespace-nowrap text-main leading-tight">
                  215+
                </div>
                <div className="text-xs sm:text-[0.8125rem] font-medium text-sub mt-0.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" aria-hidden="true" />
                  <span>Chủ đề luyện tập</span>
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-[1.375rem] font-display font-bold tabular-nums whitespace-nowrap text-main leading-tight">
                  5 kỹ năng
                </div>
                <div className="text-xs sm:text-[0.8125rem] font-medium text-sub mt-0.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] shrink-0" aria-hidden="true" />
                  <span>Đồng bộ tiến độ</span>
                </div>
              </div>
              <div>
                <div className="text-xl sm:text-[1.375rem] font-display font-bold tabular-nums whitespace-nowrap text-main leading-tight">
                  24/7
                </div>
                <div className="text-xs sm:text-[0.8125rem] font-medium text-sub mt-0.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6] shrink-0" aria-hidden="true" />
                  <span>Gia sư AI phản hồi</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Stacked Screenshots of Popular Pages */}
          <div className="lg:col-span-7 w-full">
            <LandingShowcaseDeck />
          </div>
        </div>
      </section>

      {/* BAND 2: UNBOXED EDITORIAL ECOSYSTEM SHOWCASE */}
      <section
        id="features"
        className="scroll-mt-16 py-10 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full border-t border-theme space-y-10"
      >
        {/* Part 1: SRS Curve & Vocabulary Tracks */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-theme items-start">
          {/* Left 6 cols: Forgetting Curve directly on canvas */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-[1.3125rem] font-display font-bold text-main tracking-tight">
                Nhắc ôn đúng nhịp chuẩn bị quên (SM-2)
              </h2>
              <p className="text-[0.8125rem] sm:text-sm font-normal text-sub leading-relaxed">
                Hệ thống tính lịch ôn tập cá nhân cho từng từ vựng, thay vì học dồn rồi quên sạch sau vài ngày.
              </p>
            </div>

            <div className="pt-2 space-y-3">
              <div className="h-24 w-full">
                <svg
                  className="w-full h-full"
                  viewBox="0 0 360 90"
                  preserveAspectRatio="none"
                  aria-label="Đồ thị lặp lại ngắt quãng SRS"
                >
                  <path
                    d="M 8 14 Q 68 74 124 84"
                    fill="transparent"
                    className="stroke-rose-500/70"
                    strokeWidth="2"
                    strokeDasharray="4"
                  />
                  <path
                    d="M 8 14 Q 44 58 84 19 M 84 19 Q 140 62 178 24 M 178 24 Q 248 56 346 28"
                    fill="transparent"
                    className="stroke-[var(--color-primary-text)]"
                    strokeWidth="2.4"
                  />
                  <circle
                    cx="84"
                    cy="19"
                    r="4"
                    className="fill-[#10b981] stroke-[var(--color-background)]"
                    strokeWidth="2"
                  />
                  <circle
                    cx="178"
                    cy="24"
                    r="4"
                    className="fill-[#10b981] stroke-[var(--color-background)]"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-theme text-xs font-medium">
                <div className="flex items-center gap-5">
                  <span className="text-rose-600 dark:text-rose-400 inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Không ôn tập
                  </span>
                  <span className="text-brand-text inline-flex items-center gap-1.5 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-brand" />
                    Có lịch ôn SRS
                  </span>
                </div>

                <div className="flex items-center gap-1" title="Chuỗi nhịp ôn 14 ngày gần nhất">
                  <span className="text-sub mr-1.5">14 ngày:</span>
                  {HEATMAP_LEVELS.map((lvl, idx) => (
                    <span
                      key={idx}
                      className={`w-2.5 h-2.5 rounded-[3px] ${
                        lvl === 1
                          ? "bg-emerald-200 dark:bg-emerald-900/60"
                          : lvl === 2
                          ? "bg-emerald-300 dark:bg-emerald-700"
                          : lvl === 3
                          ? "bg-emerald-500"
                          : "bg-emerald-600 dark:bg-emerald-400"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right 6 cols: Color-Coded Hairline Vocab Catalog Directory */}
          <div id="vocab-library" className="scroll-mt-20 lg:col-span-6 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-[1.3125rem] font-display font-bold text-main tracking-tight flex items-center gap-2">
                  <BookOpen className="w-4.5 h-4.5 text-brand-text shrink-0" />
                  <span>Kho từ vựng &amp; Bộ từ cá nhân</span>
                </h2>
                <p className="text-[0.8125rem] sm:text-sm font-normal text-sub">
                  Chọn bộ từ học thuật chuẩn hóa hoặc tự lưu trực tiếp từ video YouTube.
                </p>
              </div>
              <Link
                href="/vocabulary"
                className="text-[0.8125rem] font-semibold text-brand-text hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>Mở kho từ</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-theme border-y border-theme">
              {VOCAB_TRACKS.map((track) => (
                <Link
                  key={track.name}
                  href={track.href}
                  className="py-3 flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 group hover:text-brand-text transition-colors"
                >
                  <span className="text-[0.8125rem] sm:text-sm font-semibold text-main group-hover:text-brand-text inline-flex items-center gap-2.5 min-w-0 sm:truncate">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${track.dot}`} />
                    <span className="sm:truncate">{track.name}</span>
                  </span>
                  <span className="text-xs sm:text-[0.8125rem] font-sans font-medium text-muted-theme pl-4.5 sm:pl-0 sm:shrink-0 tabular-nums">
                    {track.meta}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Part 2: 4 Open Semantic Capability Columns */}
        <div
          id="capabilities"
          className="scroll-mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {CAPABILITIES.map(({ title, desc, href, cta, iconWrap, linkColor, Icon }) => (
            <div key={title} className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconWrap}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-[0.9375rem] sm:text-base font-display font-bold text-main">
                  {title}
                </h3>
                <p className="text-[0.8125rem] sm:text-sm font-normal text-sub leading-relaxed">
                  {desc}
                </p>
              </div>
              <Link
                href={href}
                className={`inline-flex items-center gap-1 text-[0.8125rem] font-semibold hover:underline pt-1 ${linkColor}`}
              >
                <span>{cta}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* BAND 3: COLORFUL CONVERSION & SIGNATURE FOOTER */}
      <footer className="w-full mt-auto border-t border-theme bg-canvas py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-theme">
            <div>
              <p className="text-[0.9375rem] sm:text-base font-display font-bold text-main">
                Sẵn sàng xây dựng thói quen học tiếng Anh đều đặn?
              </p>
              <p className="text-xs sm:text-[0.8125rem] font-normal text-sub mt-1">
                Tạo tài khoản miễn phí để lưu tiến độ từ vựng SRS, lịch sử thi thử và chuỗi Streak.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
              {hasAuthenticatedUser ? (
                <Link
                  href="/dashboard"
                  className="text-[0.8125rem] sm:text-sm font-semibold text-brand-text hover:underline inline-flex items-center gap-1"
                >
                  <span>Vào Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/dashboard"
                    className="text-[0.8125rem] font-medium text-sub hover:text-brand-text transition-colors"
                  >
                    Xem Dashboard mẫu
                  </Link>
                  <Link
                    href="/register"
                    className="h-9 px-4 rounded-xl bg-brand-tint text-brand-text border border-brand-subtle hover:opacity-90 text-[0.8125rem] font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Đăng ký miễn phí</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-theme">
              <Link
                href="/"
                className="font-display font-extrabold text-sm sm:text-[0.9375rem] tracking-tight text-main flex items-center gap-1"
              >
                <span className="text-brand-text">XP</span> English
                <span className="text-amber-500 font-normal">|</span>
                <span className="text-amber-500">XP Voca</span>
              </Link>
              <span>·</span>
              <span>© 2026</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[0.8125rem] font-medium">
              <Link
                href="/vocabulary"
                className="py-1 sm:py-0 text-sub hover:text-brand-text transition-colors"
              >
                Kho từ vựng
              </Link>
              <Link
                href="/myvideo"
                className="py-1 sm:py-0 text-sub hover:text-brand-text transition-colors"
              >
                Video của tôi
              </Link>
              <Link
                href="/roadmap"
                className="py-1 sm:py-0 text-sub hover:text-brand-text transition-colors"
              >
                Lộ trình AI
              </Link>
              <Link
                href="/privacy"
                className="py-1 sm:py-0 text-sub hover:text-brand-text transition-colors"
              >
                Bảo mật
              </Link>
              <Link
                href="/terms"
                className="py-1 sm:py-0 text-sub hover:text-brand-text transition-colors"
              >
                Điều khoản
              </Link>
              <a
                href="mailto:support@xpenglish.com"
                className="py-1 sm:py-0 text-sub hover:text-brand-text transition-colors"
              >
                Liên hệ hỗ trợ
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
