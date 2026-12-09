"use client";

import React from "react";
import Link from "next/link";
import {
  Bot,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  BookMarked,
} from "lucide-react";
import { PageEntranceWrapper, MotionItem } from "@/shared/components/feedback/PageEntranceAnimation";
import { DoubleBezelCard } from "@/shared/components/ui/DoubleBezelCard";
import { Badge } from "@/shared/components/ui/Badge";
import { AppTopHeader } from "@/shared/components/layout/AppTopHeader";
import { AiSuiteNavTabs } from "@/shared/components/layout/nav-tabs";
import { AI_HUB_ENGINE_BADGE } from "@/shared/constants/aiEngine";

const AI_MODULES = [
  {
    id: "conversation",
    title: "Hội Thoại AI Toàn Diện (Voice & Chat)",
    subtitle: "Trò chuyện tự do mọi chủ đề & Nhập vai 24/7",
    description:
      "Luyện nói và nhắn tin song ngữ cùng gia sư AI đa giọng (Mỹ, Anh, Úc), tự do nói bất kỳ chủ đề nào hoặc chọn kịch bản nhập vai, sinh từ vựng ngữ cảnh & sửa ngữ pháp chi tiết từng lượt.",
    href: "/ai/conversation",
    icon: Bot,
    badge: "Voice & Chat",
    badgeColor: "primary" as const,
    highlights: [
      "Trò chuyện tự do mọi chủ đề hoặc nhập kịch bản bất kỳ",
      "Giọng chuẩn Mỹ / Anh / Úc, điều chỉnh tốc độ 0.75x - 1.25x",
      "Luôn sinh từ vựng ngữ cảnh, mẫu câu gợi ý & sửa ngữ pháp tức thì",
    ],
    cta: "Vào Hội thoại AI",
  },
  {
    id: "grammar",
    title: "Ngữ Pháp AI & Cấu Trúc Câu",
    subtitle: "Học sâu trọng tâm & Giải thích lỗi sai tức thì",
    description:
      "Hệ thống ngữ pháp chuẩn TOEIC & IELTS kết hợp AI giải thích chi tiết bản chất từng cấu trúc, ví dụ trực quan và bài tập ứng dụng.",
    href: "/study/grammar",
    icon: BookMarked,
    badge: "AI Grammar",
    badgeColor: "legendary" as const,
    highlights: [
      "Giải thích ngữ pháp bằng AI kèm ví dụ thực tế",
      "Luyện tập bài trắc nghiệm & nhận diện lỗi sai nhanh",
      "Lưu ghi chú lỗi sai về ôn tập lặp lại ngắt quãng SM-2",
    ],
    cta: "Học Ngữ pháp AI",
  },
];

export default function AIHubPage() {
  return (
    <PageEntranceWrapper className="min-h-screen bg-canvas pb-24 md:pb-12">
      {/* ─── 1. STANDARDIZED APPTOPHEADER ─── */}
      <AppTopHeader>
        <AiSuiteNavTabs />
      </AppTopHeader>

      {/* ─── 2. FLUID ULTRA-WIDE MAIN CONTAINER ─── */}
      <div className="w-full max-w-[1600px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-6 pt-2">
        
        {/* HERO AI STAGE (60-30-10 compliant: Theme Hero Gradient surface with 10% Purple AI accents) */}
        <MotionItem>
          <div
            style={{ background: "var(--gradient-hero)" }}
            className="p-5 sm:p-7 rounded-2xl text-white shadow-md relative overflow-hidden border border-brand-lip"
          >
            <div className="absolute -right-10 -bottom-10 w-48 sm:w-60 h-48 sm:h-60 bg-purple-400/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wide bg-purple-500/25 text-purple-100 border border-purple-300/35">
                    {AI_HUB_ENGINE_BADGE}
                  </span>
                  <span className="text-xs font-semibold text-white/85">
                    Gia sư tiếng Anh cá nhân hóa 24/7
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white font-display">
                  Trung Tâm Trí Tuệ Nhân Tạo (AI Hub)
                </h1>
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed font-normal">
                  Luyện phản xạ giao tiếp tự nhiên và nâng cấp kỹ năng viết tiếng Anh với trợ lý ảo thông minh. Nhận phản hồi chuyên sâu từng âm tiết và cấu trúc ngữ pháp.
                </p>
              </div>

              {/* Quick Summary Pill */}
              <div className="hidden lg:flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3.5 shrink-0">
                <div className="w-10 h-10 rounded-xl bg-purple-500/30 border border-purple-300/40 flex items-center justify-center text-purple-100">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white uppercase tracking-wider">AI Phản Hồi Tức Thì</div>
                  <div className="text-xs text-white/80">Speech & Text Analysis</div>
                </div>
              </div>
            </div>
          </div>
        </MotionItem>

        {/* ─── 3. AI MODULES GRID ─── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {AI_MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <MotionItem key={mod.id}>
                <Link href={mod.href} className="block group h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-ring)]">
                  <DoubleBezelCard hoverable className="h-full" innerClassName="flex flex-col justify-between p-5 sm:p-6">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/80 dark:border-purple-800/60 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors duration-200">
                          <Icon className="w-6 h-6" strokeWidth={2} />
                        </div>
                        <Badge variant={mod.badgeColor} size="sm">
                          {mod.badge}
                        </Badge>
                      </div>

                      <h3 className="text-base sm:text-lg font-black text-main mb-1 group-hover:text-brand-text transition-colors">
                        {mod.title}
                      </h3>
                      <p className="text-xs font-bold text-purple-600 dark:text-purple-400 mb-2.5">
                        {mod.subtitle}
                      </p>
                      <p className="text-xs sm:text-sm text-sub leading-relaxed mb-4">
                        {mod.description}
                      </p>

                      <div className="space-y-2 pt-3 border-t border-theme">
                        {mod.highlights.map((h, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-main">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>{h}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-3.5 border-t border-theme flex items-center justify-between text-xs sm:text-sm font-bold text-brand-text">
                      <span>{mod.cta}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </DoubleBezelCard>
                </Link>
              </MotionItem>
            );
          })}
        </div>
      </div>
    </PageEntranceWrapper>
  );
}
