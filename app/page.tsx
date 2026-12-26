"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Headphones,
  LogIn,
  Menu,
  MessageSquare,
  Swords,
  Target,
  X,
} from "lucide-react";
import { HeroQuickStudyCard } from "@/features/landing/components/HeroQuickStudyCard";
import { ThemePopoverButton } from "@/shared/components/feedback/ThemeSelector";
import { getPublicSupportEmail } from "@/infrastructure/config/contactConfig";

const HEATMAP_LEVELS = [1, 2, 3, 2, 4, 3, 4, 2, 3, 4, 4, 3, 4, 4] as const;

const VOCAB_TRACKS = [
  {
    name: "IELTS Academic",
    meta: "Hơn 1,200 từ, trình độ B2–C1",
    href: "/vocabulary",
    dot: "bg-brand",
  },
  {
    name: "TOEIC công sở và kinh doanh",
    meta: "Hơn 900 từ theo ngữ cảnh công việc",
    href: "/vocabulary",
    dot: "bg-amber-accent",
  },
  {
    name: "Oxford 3000 căn bản",
    meta: "3,000 từ cốt lõi từ A1 đến B2",
    href: "/vocabulary",
    dot: "bg-emerald-accent",
  },
  {
    name: "Phụ đề video YouTube và tệp .SRT",
    meta: "Tra và lưu từ trực tiếp khi đang xem",
    href: "/myvideo",
    dot: "bg-brand",
  },
] as const;

const CAPABILITIES = [
  {
    title: "Luyện Nghe – Nói theo video",
    desc: "Nghe chép chính tả và nhại giọng theo từng câu phụ đề song ngữ trên video YouTube thực tế.",
    href: "/study/listening-speaking",
    cta: "Mở phòng nghe nói",
    Icon: Headphones,
  },
  {
    title: "Hội thoại AI 1-1",
    desc: "Luyện phản xạ theo tình huống đời thực, nhận sửa lỗi câu sai và gợi ý diễn đạt tự nhiên hơn.",
    href: "/ai/conversation",
    cta: "Bắt đầu hội thoại AI",
    Icon: MessageSquare,
  },
  {
    title: "Lộ trình và thi thử chuẩn",
    desc: "Đánh giá nhanh đầu vào và làm bài thi bấm giờ sát cấu trúc đề TOEIC hoặc IELTS.",
    href: "/study/exam-prep",
    cta: "Mở phòng thi thử",
    Icon: Target,
  },
  {
    title: "Đấu trường từ vựng 1v1",
    desc: "Kiểm tra tốc độ nhớ từ qua các ván đối kháng ngắn và duy trì nhịp học hằng ngày.",
    href: "/study/pvp",
    cta: "Vào đấu trường",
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

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isMobileMenuOpen]);

  const scrollToSection = (id: string) => {
    setIsMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 64;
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
      {/* Top Navbar (56px, single-row Folio Paper bar matching Auth header height) */}
      <header
        className={`fixed top-0 left-0 right-0 w-full h-14 border-b flex items-center z-50 backdrop-blur-md transition-colors duration-150 ${
          isScrolled
            ? "bg-navbar border-theme-strong"
            : "bg-navbar border-theme"
        }`}
      >
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
          <Link href="/" className="min-h-11 sm:min-h-0 flex items-center gap-1.5 shrink-0">
            <span className="font-display font-bold text-[1.0625rem] sm:text-lg tracking-tight text-main flex items-center gap-1.5 leading-snug">
              <span>XP English</span>
              <span className="text-muted-theme font-normal">|</span>
              <span className="text-brand-text">XP Voca</span>
            </span>
          </Link>

          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollToSection("features")}
              className="px-3 py-1.5 rounded-full text-[0.8125rem] font-medium text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
            >
              Phương pháp SRS
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("vocab-library")}
              className="px-3 py-1.5 rounded-full text-[0.8125rem] font-medium text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
            >
              Kho từ vựng
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("capabilities")}
              className="px-3 py-1.5 rounded-full text-[0.8125rem] font-medium text-sub hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
            >
              Kỹ năng và AI
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {hasAuthenticatedUser ? (
              <Link
                href="/dashboard"
                className="h-9 px-4 rounded-full bg-brand-tint text-brand-text hover:bg-surface-hover text-[0.8125rem] font-semibold inline-flex items-center transition-colors"
              >
                Vào bài học hôm nay
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="h-9 px-3.5 rounded-full text-[0.8125rem] font-semibold text-main hover:text-brand-text hover:bg-surface-hover inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-brand-text" aria-hidden="true" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  href="/register"
                  className="h-9 px-4 rounded-full bg-brand-tint text-brand-text border border-brand-subtle hover:bg-surface-hover text-[0.8125rem] font-semibold inline-flex items-center transition-colors"
                >
                  <span>Tạo tài khoản</span>
                </Link>
              </>
            )}
            <span className="h-4 w-px bg-theme mx-0.5" aria-hidden="true" />
            <ThemePopoverButton size="sm" variant="pill" />
          </div>

          <div className="md:hidden flex items-center gap-2 shrink-0">
            <ThemePopoverButton size="sm" showLabel={false} variant="pill" />
            <button
              type="button"
              aria-label={isMobileMenuOpen ? "Đóng trình đơn trang" : "Mở trình đơn trang"}
              aria-expanded={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              className="w-11 h-11 rounded-full flex items-center justify-center border border-theme bg-surface hover:bg-surface-hover text-main cursor-pointer transition-colors"
            >
              {isMobileMenuOpen ? <X className="w-4.5 h-4.5" /> : <Menu className="w-4.5 h-4.5" />}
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
              transition={{ duration: 0.14 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 top-14 bg-[var(--bg-modal-overlay)] backdrop-blur-xs z-35 md:hidden"
            />
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.14 }}
              className="fixed top-14 left-0 right-0 bg-surface border-b border-theme p-4 z-40 flex flex-col gap-3 md:hidden"
            >
              <div className="flex flex-col divide-y divide-theme">
                <button
                  type="button"
                  onClick={() => scrollToSection("features")}
                  className="min-h-11 py-2.5 text-left text-sm font-medium text-main hover:text-brand-text cursor-pointer"
                >
                  Phương pháp SRS
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("vocab-library")}
                  className="min-h-11 py-2.5 text-left text-sm font-medium text-main hover:text-brand-text cursor-pointer"
                >
                  Kho từ vựng
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("capabilities")}
                  className="min-h-11 py-2.5 text-left text-sm font-medium text-main hover:text-brand-text cursor-pointer"
                >
                  Kỹ năng và AI
                </button>
              </div>

              <div className="flex flex-col gap-2.5 pt-2 border-t border-theme">
                {hasAuthenticatedUser ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full h-11 bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold text-sm rounded-full flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Vào bài học hôm nay</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full h-11 bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold text-sm rounded-full flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Học ngay bài đầu</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full h-11 border border-theme bg-surface text-main font-semibold text-sm rounded-full flex items-center justify-center gap-1.5 hover:bg-surface-hover transition-colors"
                    >
                      <LogIn className="w-4 h-4" aria-hidden="true" />
                      <span>Đăng nhập</span>
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* BAND 1: LIVE 10-SECOND STUDY ENTRY HERO (Mobile-First, No Vanity Stats) */}
      <section className="pt-20 pb-8 md:pt-24 md:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 xl:gap-12 items-center">
          {/* Left Hero Copy + Single Flat Primary Pill CTA */}
          <div className="lg:col-span-5 text-left space-y-5">
            <div className="space-y-3">
              <h1 className="text-[1.75rem] sm:text-4xl xl:text-[2.375rem] font-display font-bold leading-[1.24] tracking-[-0.02em] text-main max-w-[24ch]">
                Nghe tiếng Anh thật, nhớ từ ngay trong 10 giây
              </h1>
              <p className="text-[0.9375rem] text-sub font-normal leading-[1.55] max-w-[54ch]">
                Ôn lặp ngắt quãng đúng lúc chuẩn bị quên, kết hợp nghe chép phụ đề YouTube và hội thoại AI 1-1 ngay trên điện thoại.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {hasAuthenticatedUser ? (
                <Link
                  href="/dashboard"
                  className="h-11 px-6 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Mở bài học hôm nay</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/dashboard"
                    className="h-11 px-6 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <span>Học ngay bài đầu</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/register"
                    className="h-11 px-5 rounded-full border border-theme bg-surface hover:bg-surface-hover text-main font-semibold text-sm inline-flex items-center justify-center transition-colors"
                  >
                    Tạo tài khoản miễn phí
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Right: Memorable Centerpiece — Live Interactive 10s Flashcard */}
          <div className="lg:col-span-7 w-full">
            <HeroQuickStudyCard />
          </div>
        </div>
      </section>

      {/* BAND 2: UNBOXED METHOD & VOCABULARY LIBRARY */}
      <section
        id="features"
        className="scroll-mt-16 py-10 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full border-t border-theme space-y-10"
      >
        {/* Part 1: SRS Curve & Hairline Vocab Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-theme items-start">
          {/* Left 6 cols: Forgetting Curve directly on canvas */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-lg sm:text-[1.25rem] font-display font-bold text-main tracking-tight">
                Nhắc ôn đúng nhịp chuẩn bị quên (SM-2)
              </h2>
              <p className="text-sm font-normal text-sub leading-[1.55] max-w-[60ch]">
                Thuật toán tính lịch ôn tập riêng cho từng từ vựng theo mức độ nhớ của bạn, tránh học dồn rồi quên sau vài ngày.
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
                    className="stroke-[var(--color-danger-text)] opacity-75"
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
                    className="fill-[var(--color-success-text)] stroke-[var(--color-background)]"
                    strokeWidth="2"
                  />
                  <circle
                    cx="178"
                    cy="24"
                    r="4"
                    className="fill-[var(--color-success-text)] stroke-[var(--color-background)]"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-theme text-xs font-medium">
                <div className="flex items-center gap-5">
                  <span className="text-crimson-text inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-danger-text)]" />
                    Không ôn tập
                  </span>
                  <span className="text-brand-text inline-flex items-center gap-1.5 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-brand" />
                    Có lịch ôn SRS
                  </span>
                </div>

                <div className="flex items-center gap-1" title="Nhịp ôn 14 ngày gần nhất">
                  <span className="text-sub mr-1.5">14 ngày:</span>
                  {HEATMAP_LEVELS.map((lvl, idx) => (
                    <span
                      key={idx}
                      className={`w-2.5 h-2.5 rounded-[3px] ${
                        lvl === 1
                          ? "bg-emerald-tint"
                          : lvl === 2
                          ? "bg-brand-tint"
                          : lvl === 3
                          ? "bg-[var(--color-success)] opacity-75"
                          : "bg-[var(--color-success)]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right 6 cols: Hairline Vocab Catalog Directory */}
          <div id="vocab-library" className="scroll-mt-20 lg:col-span-6 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-[1.25rem] font-display font-bold text-main tracking-tight flex items-center gap-2">
                  <BookOpen className="w-4.5 h-4.5 text-brand-text shrink-0" aria-hidden="true" />
                  <span>Kho từ vựng và phụ đề cá nhân</span>
                </h2>
                <p className="text-sm font-normal text-sub max-w-[54ch]">
                  Chọn bộ từ học thuật chuẩn hóa hoặc tự lưu trực tiếp từ video YouTube bạn đang xem.
                </p>
              </div>
              <Link
                href="/vocabulary"
                className="min-h-11 sm:min-h-0 inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-brand-text hover:underline shrink-0"
              >
                <span>Mở kho từ</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="divide-y divide-theme border-y border-theme">
              {VOCAB_TRACKS.map((track) => (
                <Link
                  key={track.name}
                  href={track.href}
                  className="py-3 px-2 -mx-2 rounded-xl flex flex-col items-start gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 group hover:bg-surface-hover/60 hover:text-brand-text transition-colors"
                >
                  <span className="text-sm font-semibold text-main group-hover:text-brand-text inline-flex items-center gap-2.5 min-w-0 sm:truncate">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${track.dot}`} />
                    <span className="sm:truncate">{track.name}</span>
                  </span>
                  <span className="text-xs sm:text-[0.8125rem] font-sans font-normal text-muted-theme pl-4.5 sm:pl-0 sm:shrink-0 tabular-nums">
                    {track.meta}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Part 2: 4 Unboxed Study Studio Entry Points */}
        <div
          id="capabilities"
          className="scroll-mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {CAPABILITIES.map(({ title, desc, href, cta, Icon }) => (
            <div key={title} className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-tint text-brand-text flex items-center justify-center">
                  <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-display font-bold text-main">
                  {title}
                </h3>
                <p className="text-sm font-normal text-sub leading-[1.55]">
                  {desc}
                </p>
              </div>
              <Link
                href={href}
                className="min-h-11 sm:min-h-0 inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold text-brand-text hover:underline pt-1 w-fit group"
              >
                <span>{cta}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* BAND 3: CLEAN CONVERSION & FOOTER */}
      <footer className="w-full mt-auto border-t border-theme bg-canvas py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-theme">
            <div>
              <p className="text-base font-display font-bold text-main">
                Lưu giữ tiến độ từ vựng SRS và lịch sử luyện nghe
              </p>
              <p className="text-sm font-normal text-sub mt-1 max-w-[60ch]">
                Tạo tài khoản miễn phí để đồng bộ bài học trên cả điện thoại và máy tính.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
              {hasAuthenticatedUser ? (
                <Link
                  href="/dashboard"
                  className="min-h-11 sm:min-h-0 inline-flex items-center text-sm font-semibold text-brand-text hover:underline"
                >
                  Vào bài học hôm nay
                </Link>
              ) : (
                <>
                  <Link
                    href="/dashboard"
                    className="min-h-11 sm:min-h-0 inline-flex items-center text-[0.8125rem] font-medium text-sub hover:text-brand-text transition-colors"
                  >
                    Mở phòng học thử
                  </Link>
                  <Link
                    href="/register"
                    className="h-11 sm:h-9 px-4 rounded-full bg-brand-tint text-brand-text border border-brand-subtle hover:bg-surface-hover text-[0.8125rem] font-semibold inline-flex items-center transition-colors"
                  >
                    Tạo tài khoản miễn phí
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-theme">
              <Link
                href="/"
                className="font-display font-bold text-sm tracking-tight text-main flex items-center gap-1"
              >
                <span>XP English</span>
                <span className="text-muted-theme font-normal">|</span>
                <span className="text-brand-text">XP Voca</span>
              </Link>
              <span>© 2026</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-[0.8125rem] font-medium">
              <Link
                href="/vocabulary"
                className="min-h-11 sm:min-h-0 inline-flex items-center text-sub hover:text-brand-text transition-colors"
              >
                Kho từ vựng
              </Link>
              <Link
                href="/myvideo"
                className="min-h-11 sm:min-h-0 inline-flex items-center text-sub hover:text-brand-text transition-colors"
              >
                Video của tôi
              </Link>
              <Link
                href="/roadmap"
                className="min-h-11 sm:min-h-0 inline-flex items-center text-sub hover:text-brand-text transition-colors"
              >
                Lộ trình AI
              </Link>
              <Link
                href="/privacy"
                className="min-h-11 sm:min-h-0 inline-flex items-center text-sub hover:text-brand-text transition-colors"
              >
                Bảo mật
              </Link>
              <Link
                href="/terms"
                className="min-h-11 sm:min-h-0 inline-flex items-center text-sub hover:text-brand-text transition-colors"
              >
                Điều khoản
              </Link>
              {(() => {
                const supportEmail = getPublicSupportEmail();
                return supportEmail ? (
                  <a
                    href={`mailto:${supportEmail}`}
                    className="min-h-11 sm:min-h-0 inline-flex items-center text-sub hover:text-brand-text transition-colors"
                  >
                    Liên hệ hỗ trợ
                  </a>
                ) : null;
              })()}
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}
