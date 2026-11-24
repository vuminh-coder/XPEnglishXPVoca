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
  Volume2,
  X,
} from "lucide-react";

interface ShowcaseWord {
  word: string;
  ipa: string;
  level: string;
  tierLabel: string;
  meaningVn: string;
  exampleEn: string;
  retention: number;
  nextReview: string;
}

const SHOWCASE_WORDS: ShowcaseWord[] = [
  {
    word: "Wanderlust",
    ipa: "/ˈwɒn.dɚ.lʌst/",
    level: "B2 · C1",
    tierLabel: "Từ vựng học thuật",
    meaningVn: "Khát khao mãnh liệt được đi đây đó, khám phá thế giới.",
    exampleEn: "His wanderlust led him across thirty countries before turning thirty.",
    retention: 84,
    nextReview: "Ôn lại sau 4 ngày",
  },
  {
    word: "Serendipity",
    ipa: "/ˌser.ənˈdɪp.ə.ti/",
    level: "C1",
    tierLabel: "IELTS & Giao tiếp",
    meaningVn: "Sự tình cờ may mắn tìm thấy điều giá trị ngoài mong đợi.",
    exampleEn: "Meeting my English mentor on a rainy flight was pure serendipity.",
    retention: 92,
    nextReview: "Ôn lại sau 7 ngày",
  },
  {
    word: "Resilience",
    ipa: "/rɪˈzɪl.jəns/",
    level: "B2",
    tierLabel: "TOEIC & Công sở",
    meaningVn: "Khả năng phục hồi nhanh và kiên cường vượt qua thử thách.",
    exampleEn: "Daily practice builds both vocabulary depth and speaking resilience.",
    retention: 78,
    nextReview: "Ôn lại sau 2 ngày",
  },
];

const HEATMAP_LEVELS = [1, 2, 3, 2, 4, 3, 4, 2, 3, 4, 4, 3, 4, 4] as const;

const VOCAB_TRACKS = [
  { name: "IELTS Academic", meta: "1,200+ từ · B2–C1", href: "/vocabulary", dot: "bg-[#0059bb]" },
  { name: "TOEIC Công sở & Kinh doanh", meta: "900+ từ · Chuyên ngành", href: "/vocabulary", dot: "bg-amber-500" },
  { name: "Oxford 3000 Căn bản", meta: "3,000+ từ · A1–B2", href: "/vocabulary", dot: "bg-[#10b981]" },
  { name: "Phụ đề Video YouTube & .SRT", meta: "Lưu trực tiếp từ video", href: "/myvideo", dot: "bg-[#8b5cf6]" },
] as const;

const CAPABILITIES = [
  {
    title: "Nghe chép & Nói đuổi",
    desc: "Luyện Dictation và Shadowing theo từng câu phụ đề song ngữ trên video YouTube.",
    href: "/study/dictation",
    cta: "Luyện nghe chép",
    iconWrap: "bg-sky-500/12 text-[#0059bb] dark:bg-sky-500/20 dark:text-sky-400",
    linkColor: "text-[#0059bb] dark:text-sky-400",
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
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeWordIdx, setActiveWordIdx] = useState(0);

  const activeCard = SHOWCASE_WORDS[activeWordIdx] || SHOWCASE_WORDS[0];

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

  const playAudioSample = (wordText: string) => {
    setIsPlayingAudio(true);
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(wordText);
      utterance.lang = "en-US";
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setIsPlayingAudio(false), 900);
    }
  };

  return (
    <main
      id="app-content"
      className="min-h-[100dvh] flex flex-col justify-between bg-[#fffefb] dark:bg-[#05070b] text-slate-900 dark:text-slate-100 overflow-x-hidden font-sans antialiased"
    >
      {/* Sticky Minimal Top Navbar (56px) */}
      <header
        className={`fixed top-0 left-0 right-0 w-full h-14 border-b flex items-center z-50 backdrop-blur-md transition-colors duration-200 ${
          isScrolled
            ? "bg-white/95 dark:bg-[#05070b]/95 border-slate-200/90 dark:border-slate-800"
            : "bg-[#fffefb]/90 dark:bg-[#05070b]/90 border-slate-200/70 dark:border-slate-800/80"
        }`}
      >
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
          <Link href="/" className="flex items-center gap-1.5 shrink-0">
            <span className="font-display font-black text-lg sm:text-xl tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5 leading-none">
              <span className="text-[#0059bb] dark:text-sky-400">XP</span> English
              <span className="text-amber-500 font-normal">|</span>
              <span className="text-amber-500">XP Voca</span>
            </span>
          </Link>

          <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => scrollToSection("features")}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              Phương pháp SRS
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("vocab-library")}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              Kho từ vựng
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("capabilities")}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors cursor-pointer"
            >
              Kỹ năng &amp; AI
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3.5 shrink-0">
            {hasAuthenticatedUser ? (
              <Link
                href="/dashboard"
                className="text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
              >
                <span>Vào Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-sky-400 inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  href="/register"
                  className="h-8.5 px-3.5 rounded-lg bg-[#0059bb]/10 dark:bg-sky-500/15 text-[#0059bb] dark:text-sky-300 hover:bg-[#0059bb]/15 text-xs font-bold inline-flex items-center gap-1 transition-colors"
                >
                  <span>Tạo tài khoản</span>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Toggle Mobile Menu"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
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
              className="fixed top-14 left-0 right-0 bg-white/95 dark:bg-[#090b10]/95 border-b border-slate-200/90 dark:border-slate-800 p-4 z-40 flex flex-col gap-3 shadow-lg backdrop-blur-md md:hidden"
            >
              <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800/80">
                <button
                  type="button"
                  onClick={() => scrollToSection("features")}
                  className="py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0059bb] cursor-pointer"
                >
                  Phương pháp SRS
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("vocab-library")}
                  className="py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0059bb] cursor-pointer"
                >
                  Kho từ vựng
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection("capabilities")}
                  className="py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0059bb] cursor-pointer"
                >
                  Kỹ năng &amp; AI
                </button>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                {hasAuthenticatedUser ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full h-10 bg-[#0059bb] text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2"
                  >
                    <span>Vào Dashboard</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full h-10 bg-[#0059bb] text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2"
                    >
                      <span>Bắt đầu miễn phí</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full h-10 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5"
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
      <section className="pt-22 pb-10 md:pt-26 md:pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy + Single Solid Primary CTA + 60-30-10 Semantic Metrics */}
          <div className="lg:col-span-7 text-left space-y-6">
            <div className="space-y-3.5">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0059bb] dark:text-sky-400">
                <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
                Nền tảng học tiếng Anh thông minh
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-display font-black leading-[1.15] tracking-tight text-slate-900 dark:text-white">
                Chinh phục từ vựng và phản xạ nghe nói cùng{" "}
                <span className="bg-gradient-to-r from-[#0059bb] via-sky-500 to-indigo-600 dark:from-sky-400 dark:to-indigo-400 bg-clip-text text-transparent">
                  XP English
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Lặp lại ngắt quãng SRS đúng thời điểm chuẩn bị quên, kết hợp nghe chép phụ đề YouTube song ngữ, đấu trường PvP và gia sư AI 1-1.
              </p>
            </div>

            {/* Single Prominent Solid Primary CTA + Quiet Secondary Link */}
            <div className="flex flex-wrap items-center gap-4">
              {hasAuthenticatedUser ? (
                <Link
                  href="/dashboard"
                  className="h-11 px-6 rounded-xl bg-[#0059bb] hover:bg-[#004a9f] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm shadow-[#0059bb]/20 transition-colors"
                >
                  <span>Vào Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  href="/register"
                  className="h-11 px-6 rounded-xl bg-[#0059bb] hover:bg-[#004a9f] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-sm shadow-[#0059bb]/20 transition-colors"
                >
                  <span>Bắt đầu miễn phí</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              <Link
                href="/dashboard"
                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-[#0059bb] dark:hover:text-sky-400 inline-flex items-center gap-1 transition-colors py-2 px-1"
              >
                <span>Trải nghiệm ngay</span>
                <ArrowUpRight className="w-4 h-4 text-[#0059bb] dark:text-sky-400" />
              </Link>
            </div>

            {/* Semantic 60-30-10 Metric Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 pt-5 border-t border-slate-200/80 dark:border-slate-800 sm:divide-x sm:divide-slate-200/80 dark:sm:divide-slate-800">
              <div className="sm:pr-5">
                <div className="text-xl sm:text-2xl font-display font-black tabular-nums text-[#0059bb] dark:text-sky-400">
                  3,903+
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  Từ vựng chuẩn hóa
                </div>
              </div>
              <div className="sm:px-5">
                <div className="text-xl sm:text-2xl font-display font-black tabular-nums text-amber-500 dark:text-amber-400">
                  215+
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  Chủ đề A1–C2
                </div>
              </div>
              <div className="sm:px-5">
                <div className="text-xl sm:text-2xl font-display font-black tabular-nums text-[#10b981] dark:text-emerald-400">
                  5 kỹ năng
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  Đồng bộ tiến độ
                </div>
              </div>
              <div className="sm:pl-5">
                <div className="text-xl sm:text-2xl font-display font-black tabular-nums text-[#8b5cf6] dark:text-violet-400">
                  24/7
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                  Gia sư AI phản hồi
                </div>
              </div>
            </div>
          </div>

          {/* Right: Open Unboxed Vocabulary Specimen (Soft Ambient Gradient Wash, Zero Border Cage) */}
          <div className="lg:col-span-5 w-full">
            <div className="relative rounded-3xl bg-gradient-to-br from-sky-50/90 via-[#f8fbff] to-amber-50/75 dark:from-sky-950/35 dark:via-slate-900/70 dark:to-amber-950/20 p-6 sm:p-7 space-y-5 overflow-hidden">
              {/* Top Word Tabs + CEFR Amber Pill */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
                  {SHOWCASE_WORDS.map((item, idx) => {
                    const isActive = idx === activeWordIdx;
                    return (
                      <button
                        key={item.word}
                        type="button"
                        onClick={() => setActiveWordIdx(idx)}
                        className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          isActive
                            ? "bg-white dark:bg-slate-800 text-[#0059bb] dark:text-sky-400 shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                        }`}
                      >
                        {item.word}
                      </button>
                    );
                  })}
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-amber-100/90 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 shrink-0">
                  {activeCard.level}
                </span>
              </div>

              {/* Word Header & Vibrant Circular Royal Blue Audio Trigger */}
              <div className="flex items-start justify-between gap-4 border-l-[3px] border-[#0059bb] dark:border-sky-400 pl-4">
                <div>
                  <span className="text-xs font-semibold text-[#8b5cf6] dark:text-violet-400">
                    {activeCard.tierLabel}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900 dark:text-white tracking-tight mt-0.5">
                    {activeCard.word}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                    {activeCard.ipa}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => playAudioSample(activeCard.word)}
                  aria-label={`Phát âm từ vựng ${activeCard.word}`}
                  title="Nghe phát âm IPA"
                  className={`w-10 h-10 rounded-full inline-flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                    isPlayingAudio
                      ? "bg-[#10b981] text-white scale-95"
                      : "bg-[#0059bb] hover:bg-[#004a9f] text-white shadow-xs"
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {/* Clean Definition + Editorial Quote without Divider Clutter */}
              <div className="space-y-2">
                <p className="text-sm text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                  {activeCard.meaningVn}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 italic leading-relaxed">
                  &ldquo;{activeCard.exampleEn}&rdquo;
                </p>
              </div>

              {/* Smooth Blue-to-Emerald Retention Bar */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs tabular-nums">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    Độ bền trí nhớ:{" "}
                    <strong className="text-[#0059bb] dark:text-sky-400">
                      {activeCard.retention}%
                    </strong>
                  </span>
                  <span className="font-semibold text-[#10b981] dark:text-emerald-400">
                    {activeCard.nextReview}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/80 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0059bb] to-[#10b981] transition-[width] duration-300"
                    style={{ width: `${activeCard.retention}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND 2: UNBOXED EDITORIAL ECOSYSTEM SHOWCASE */}
      <section
        id="features"
        className="scroll-mt-16 py-10 md:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full border-t border-slate-200/80 dark:border-slate-800 space-y-10"
      >
        {/* Part 1: SRS Curve & Vocabulary Tracks */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-slate-200/80 dark:border-slate-800 items-start">
          {/* Left 6 cols: Forgetting Curve directly on paper */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
                Nhắc ôn đúng nhịp chuẩn bị quên (SM-2)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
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
                    className="stroke-[#0059bb] dark:stroke-sky-400"
                    strokeWidth="2.4"
                  />
                  <circle
                    cx="84"
                    cy="19"
                    r="4"
                    className="fill-[#10b981] stroke-[#fffefb] dark:stroke-[#05070b]"
                    strokeWidth="2"
                  />
                  <circle
                    cx="178"
                    cy="24"
                    r="4"
                    className="fill-[#10b981] stroke-[#fffefb] dark:stroke-[#05070b]"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-xs font-medium">
                <div className="flex items-center gap-5">
                  <span className="text-rose-600 dark:text-rose-400 inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Không ôn tập
                  </span>
                  <span className="text-[#0059bb] dark:text-sky-400 inline-flex items-center gap-1.5 font-semibold">
                    <span className="w-2 h-2 rounded-full bg-[#0059bb] dark:bg-sky-400" />
                    Có lịch ôn SRS
                  </span>
                </div>

                <div className="flex items-center gap-1" title="Chuỗi nhịp ôn 14 ngày gần nhất">
                  <span className="text-slate-500 dark:text-slate-400 mr-1.5">14 ngày:</span>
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
            <div className="flex items-baseline justify-between gap-2">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-display font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <BookOpen className="w-4.5 h-4.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
                  <span>Kho từ vựng &amp; Bộ từ cá nhân</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Chọn bộ từ học thuật chuẩn hóa hoặc tự lưu trực tiếp từ video YouTube.
                </p>
              </div>
              <Link
                href="/vocabulary"
                className="text-xs font-semibold text-[#0059bb] dark:text-sky-400 hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>Mở kho từ</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-slate-200/80 dark:divide-slate-800 border-y border-slate-200/80 dark:border-slate-800">
              {VOCAB_TRACKS.map((track) => (
                <Link
                  key={track.name}
                  href={track.href}
                  className="py-3 flex items-center justify-between gap-3 group hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
                >
                  <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 inline-flex items-center gap-2.5 min-w-0 truncate">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${track.dot}`} />
                    <span className="truncate">{track.name}</span>
                  </span>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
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
                <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
                  {title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {desc}
                </p>
              </div>
              <Link
                href={href}
                className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline pt-1 ${linkColor}`}
              >
                <span>{cta}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* BAND 3: COLORFUL CONVERSION & SIGNATURE FOOTER */}
      <footer className="w-full mt-auto border-t border-slate-200/80 dark:border-slate-800 bg-[#fffefb] dark:bg-[#05070b] py-7 pb-[calc(1.75rem+env(safe-area-inset-bottom,0px))]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
            <div>
              <p className="text-sm sm:text-base font-display font-bold text-slate-900 dark:text-white">
                Sẵn sàng xây dựng thói quen học tiếng Anh đều đặn?
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tạo tài khoản miễn phí để lưu tiến độ từ vựng SRS, lịch sử thi thử và chuỗi Streak.
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              {hasAuthenticatedUser ? (
                <Link
                  href="/dashboard"
                  className="text-xs sm:text-sm font-semibold text-[#0059bb] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>Vào Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/dashboard"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
                  >
                    Xem Dashboard mẫu
                  </Link>
                  <Link
                    href="/register"
                    className="h-9 px-4 rounded-xl bg-[#0059bb]/10 dark:bg-sky-500/15 text-[#0059bb] dark:text-sky-300 hover:bg-[#0059bb]/15 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Đăng ký miễn phí</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <Link
                href="/"
                className="font-display font-black text-sm tracking-tight text-slate-900 dark:text-white flex items-center gap-1"
              >
                <span className="text-[#0059bb] dark:text-sky-400">XP</span> English
                <span className="text-amber-500 font-normal">|</span>
                <span className="text-amber-500">XP Voca</span>
              </Link>
              <span>·</span>
              <span>© 2026</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
              <Link
                href="/vocabulary"
                className="text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
              >
                Kho từ vựng
              </Link>
              <Link
                href="/myvideo"
                className="text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
              >
                Video của tôi
              </Link>
              <Link
                href="/roadmap"
                className="text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
              >
                Lộ trình AI
              </Link>
              <Link
                href="/privacy"
                className="text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
              >
                Bảo mật
              </Link>
              <Link
                href="/terms"
                className="text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
              >
                Điều khoản
              </Link>
              <a
                href="mailto:support@xpenglish.com"
                className="text-slate-600 dark:text-slate-400 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors"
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
