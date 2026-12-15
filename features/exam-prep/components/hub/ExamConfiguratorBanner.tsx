"use client";

import React, { useId } from "react";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  BookOpen,
  Wand2,
  Award,
  X,
} from "lucide-react";
import { SkillType } from "@/features/exam-prep/data/exam-papers/types";

export interface ExamConfiguratorBannerProps {
  configMode: "PRESET" | "AI_GEN";
  setConfigMode: (mode: "PRESET" | "AI_GEN") => void;
  activeSkills: SkillType[];
  onToggleSkill: (skill: SkillType) => void;
  aiTopic: string;
  setAiTopic: (topic: string) => void;
  aiTargetScore: string;
  setAiTargetScore: (score: string) => void;
  aiQuestionCount: number;
  setAiQuestionCount: (count: number) => void;
  isAiGenerating: boolean;
  onGenerateAiExam: () => void;
}

export function ExamConfiguratorBanner({
  configMode,
  setConfigMode,
  aiTopic,
  setAiTopic,
  aiTargetScore,
  setAiTargetScore,
  aiQuestionCount,
  setAiQuestionCount,
  isAiGenerating,
  onGenerateAiExam,
}: ExamConfiguratorBannerProps) {
  const topicInputId = useId();
  return (
    <AnimatePresence initial={false}>
      {configMode === "AI_GEN" && (
        <motion.div
          key="exam-ai-configurator-banner"
          initial={{ opacity: 0, height: 0, y: -12 }}
          animate={{
            opacity: 1,
            height: "auto",
            y: 0,
            transition: {
              height: { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.28, delay: 0.05 },
              y: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
            },
          }}
          exit={{
            opacity: 0,
            height: 0,
            y: -10,
            transition: {
              height: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
              opacity: { duration: 0.2 },
              y: { duration: 0.2 },
            },
          }}
          className="overflow-hidden"
        >
          <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-theme shadow-sm space-y-4 mb-2">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-brand text-[var(--color-primary-contrast)] flex items-center justify-center shrink-0 shadow-xs">
                  <Wand2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-main font-display">
                    Studio Biên Soạn Đề Thi Gemini AI
                  </h4>
                  <p className="text-[0.6875rem] text-sub mt-0.5">
                    Tự động tạo câu hỏi trắc nghiệm & đề thi bám sát định dạng chuẩn TOEIC & IELTS
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[0.6875rem] font-bold font-mono px-2.5 py-1 rounded-lg bg-brand-tint text-brand-text border border-brand-subtle items-center gap-1.5 hidden sm:inline-flex">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                  AI Adaptive Engine
                </span>
                <button
                  type="button"
                  onClick={() => setConfigMode("PRESET")}
                  aria-label="Đóng form tạo đề"
                  className="min-w-[2.75rem] min-h-[2.75rem] sm:min-w-0 sm:min-h-0 sm:w-7 sm:h-7 rounded-lg text-muted-theme hover:text-main hover:bg-surface-hover flex items-center justify-center cursor-pointer transition-colors"
                  title="Đóng form tạo đề"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {/* 1. Topic Input */}
              <div className="space-y-1.5">
                <label htmlFor={topicInputId} className="text-xs font-bold text-main flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-brand-text" strokeWidth={2} />
                  <span>Chủ đề bài thi:</span>
                </label>
                <input
                  id={topicInputId}
                  type="text"
                  placeholder="VD: Business, Travel, Technology, Daily..."
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="w-full h-11 sm:h-10 px-3.5 text-base sm:text-[0.8125rem] font-medium rounded-xl bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all shadow-2xs"
                />
                <div className="flex items-center gap-1.5 overflow-x-auto pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {["Kinh doanh", "Du lịch", "Công nghệ", "Môi trường"].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setAiTopic(chip)}
                      className={`min-h-[2.25rem] sm:min-h-0 px-2.5 py-1 rounded-lg text-[0.65625rem] font-semibold border cursor-pointer transition-colors shrink-0 ${
                        aiTopic === chip
                          ? "bg-brand-tint border-brand-subtle text-brand-text font-bold"
                          : "bg-surface-hover text-sub hover:text-main hover:border-theme-strong border-theme"
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Target Score */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-main flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-text" strokeWidth={2} />
                  <span>Thang điểm mục tiêu:</span>
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: "500+", label: "500+", sub: "Cơ bản" },
                    { id: "700+", label: "700+", sub: "Khá" },
                    { id: "900+", label: "900+", sub: "Nâng cao" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAiTargetScore(opt.id)}
                      className={`h-11 sm:h-10 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center justify-center leading-tight ${
                        aiTargetScore === opt.id
                          ? "bg-brand text-[var(--color-primary-contrast)] shadow-xs font-extrabold"
                          : "bg-canvas-subtle text-sub border border-theme hover:bg-surface-hover hover:text-main"
                      }`}
                    >
                      <span className="font-bold">{opt.label}</span>
                      <span className="text-[0.59375rem] opacity-80">{opt.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Question Count */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-main flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-brand-text" strokeWidth={2} />
                  <span>Quy mô câu hỏi:</span>
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { count: 10, label: "10 câu", sub: "~8 phút" },
                    { count: 20, label: "20 câu", sub: "~15 phút" },
                    { count: 40, label: "40 câu", sub: "~30 phút" },
                  ].map((opt) => (
                    <button
                      key={opt.count}
                      type="button"
                      onClick={() => setAiQuestionCount(opt.count)}
                      className={`h-11 sm:h-10 rounded-xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center justify-center leading-tight ${
                        aiQuestionCount === opt.count
                          ? "bg-brand text-[var(--color-primary-contrast)] shadow-xs font-extrabold"
                          : "bg-canvas-subtle text-sub border border-theme hover:bg-surface-hover hover:text-main"
                      }`}
                    >
                      <span className="font-bold">{opt.label}</span>
                      <span className="text-[0.59375rem] opacity-80">{opt.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Generating Status Skeleton */}
            <div aria-live="polite">
              {isAiGenerating && (
                <div className="p-3 rounded-xl bg-canvas-subtle border border-theme space-y-2.5 animate-in fade-in duration-200 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2 h-2 rounded-full bg-brand animate-pulse shrink-0" />
                      <span className="text-xs font-bold text-main font-display truncate">
                        Gemini AI đang sinh đề thi: {aiTopic || "Tổng Hợp"}
                      </span>
                    </div>
                    <span className="text-[0.6875rem] font-mono font-bold text-brand-text bg-brand-tint px-2 py-0.5 rounded-md shrink-0">
                      {aiQuestionCount} câu • Mục tiêu {aiTargetScore}
                    </span>
                  </div>
                  <ShimmerBox className="h-2 w-full rounded-full" />
                  <div className="grid grid-cols-3 gap-2">
                    <ShimmerBox className="h-6 rounded-lg" />
                    <ShimmerBox className="h-6 rounded-lg" />
                    <ShimmerBox className="h-6 rounded-lg" />
                  </div>
                </div>
              )}
            </div>

            {/* Action Row */}
            <div className="pt-2 border-t border-theme flex items-center justify-between gap-3">
              <div className="items-center gap-2 text-xs text-sub font-medium hidden sm:flex">
                <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-success)] shrink-0" />
                <span>Hệ thống tạo đề tự động tương thích định dạng chuẩn TOEIC & IELTS.</span>
              </div>

              <button
                type="button"
                disabled={isAiGenerating}
                onClick={onGenerateAiExam}
                className="w-full sm:w-auto h-11 sm:h-10 px-5 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-[0.8125rem] font-bold shadow-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all font-display ml-auto disabled:opacity-60"
              >
                {isAiGenerating ? (
                  <>
                    <ShimmerBox className="w-3.5 h-3.5 rounded-full shrink-0" />
                    <span>Đang biên soạn đề...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" />
                    <span>Bắt Đầu Sinh Đề Thi AI</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
