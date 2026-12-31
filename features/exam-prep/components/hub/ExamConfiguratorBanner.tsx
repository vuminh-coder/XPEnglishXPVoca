"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  BookOpen,
  Wand2,
  Award,
  RefreshCw,
  X,
} from "lucide-react";
import { SkillType } from "@/features/exam-prep/data/exam-papers/types";

export interface ExamConfiguratorBannerProps {
  configMode: "PRESET" | "AI_GEN";
  setConfigMode: (mode: "PRESET" | "AI_GEN") => void;
  activeSkills: SkillType[];
  onToggleSkill: (skill: SkillType) => void;
  aiExamType: "TOEIC" | "IELTS";
  setAiExamType: (type: "TOEIC" | "IELTS") => void;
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
  aiExamType,
  setAiExamType,
  aiTopic,
  setAiTopic,
  aiTargetScore,
  setAiTargetScore,
  aiQuestionCount,
  setAiQuestionCount,
  isAiGenerating,
  onGenerateAiExam,
}: ExamConfiguratorBannerProps) {
  const scoreOptions =
    aiExamType === "IELTS"
      ? [
          { id: "Band 5.5", label: "Band 5.5", sub: "Cơ bản" },
          { id: "Band 7.0", label: "Band 7.0", sub: "Khá" },
          { id: "Band 8.5", label: "Band 8.5", sub: "Nâng cao" },
        ]
      : [
          { id: "500+", label: "500+", sub: "Cơ bản" },
          { id: "700+", label: "700+", sub: "Khá" },
          { id: "900+", label: "900+", sub: "Nâng cao" },
        ];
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
          <div className="p-4 sm:p-5 rounded-[24px] bg-surface border border-theme space-y-4 mb-2">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-brand text-[var(--color-primary-contrast)] flex items-center justify-center shrink-0">
                  <Wand2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-main font-sans">
                    Studio Biên Soạn Đề Thi Gemini AI
                  </h4>
                  <p className="text-[0.6875rem] text-sub mt-0.5">
                    Tự động tạo câu hỏi trắc nghiệm & đề thi bám sát định dạng chuẩn TOEIC & IELTS
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div
                  role="group"
                  aria-label="Chọn chuẩn bài thi AI"
                  className="inline-flex items-center p-0.5 rounded-full bg-surface-input border border-theme text-[0.6875rem] font-semibold font-sans"
                >
                  {(["TOEIC", "IELTS"] as const).map((format) => (
                    <button
                      key={format}
                      type="button"
                      onClick={() => setAiExamType(format)}
                      className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${
                        aiExamType === format
                          ? "bg-brand text-[var(--color-primary-contrast)] font-bold"
                          : "text-sub hover:text-main"
                      }`}
                    >
                      {format}
                    </button>
                  ))}
                </div>

                <span className="text-[0.6875rem] font-bold font-sans px-3 py-1 rounded-full bg-brand-tint text-brand-text border border-brand-subtle items-center gap-1.5 hidden sm:inline-flex">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
                  AI Adaptive Engine
                </span>
                <button
                  type="button"
                  onClick={() => setConfigMode("PRESET")}
                  className="w-8 h-8 rounded-full text-muted-theme hover:text-main hover:bg-surface-hover flex items-center justify-center cursor-pointer transition-colors"
                  title="Đóng form tạo đề"
                  aria-label="Đóng studio tạo đề AI"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Inputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {/* 1. Topic Input */}
              <div className="space-y-1.5">
                <label htmlFor="exam-ai-topic-input" className="text-xs font-bold text-main flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-brand-text" strokeWidth={2} />
                  <span>Chủ đề bài thi</span>
                </label>
                <div className="relative">
                  <input
                    id="exam-ai-topic-input"
                    type="text"
                    placeholder="VD: Business, Travel, Technology..."
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    className="w-full h-10 pl-4 pr-8 text-xs sm:text-[0.8125rem] font-medium rounded-full bg-surface-input border border-theme text-main placeholder:text-muted-theme focus:outline-none focus:border-brand focus:ring-2 focus:ring-[var(--color-primary-ring)] transition-all"
                  />
                  {aiTopic && (
                    <button
                      type="button"
                      onClick={() => setAiTopic("")}
                      aria-label="Xóa chủ đề bài thi"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-surface-hover text-muted-theme hover:text-main flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  {["Kinh doanh", "Du lịch", "Công nghệ", "Môi trường"].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setAiTopic(chip)}
                      className={`px-3 py-1 rounded-full text-[0.6875rem] font-semibold border cursor-pointer transition-colors shrink-0 ${
                        aiTopic === chip
                          ? "bg-brand-tint border-brand-subtle text-brand-text font-bold"
                          : "bg-surface-input text-sub hover:text-main hover:border-theme-strong border-theme"
                      }`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Target Score */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-main flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-500" strokeWidth={2} />
                  <span>Thang điểm mục tiêu:</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {scoreOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAiTargetScore(opt.id)}
                      className={`h-10 rounded-2xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center justify-center leading-tight ${
                        aiTargetScore === opt.id
                          ? "bg-brand text-[var(--color-primary-contrast)] font-extrabold"
                          : "bg-surface-input text-sub border border-theme hover:bg-surface hover:text-main"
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
                <label className="text-xs font-bold text-main flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-brand-text" strokeWidth={2} />
                  <span>Quy mô câu hỏi:</span>
                </label>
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
                      className={`h-10 rounded-2xl text-xs font-bold transition-all cursor-pointer flex flex-col items-center justify-center leading-tight ${
                        aiQuestionCount === opt.count
                          ? "bg-brand text-[var(--color-primary-contrast)] font-extrabold"
                          : "bg-surface-input text-sub border border-theme hover:bg-surface hover:text-main"
                      }`}
                    >
                      <span className="font-bold">{opt.label}</span>
                      <span className="text-[0.59375rem] opacity-80">{opt.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Generating Status Animation */}
            {isAiGenerating && (
              <div className="p-3 rounded-[18px] bg-surface-input space-y-2 animate-in fade-in duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 text-brand-text animate-spin" />
                    <span className="text-xs font-bold text-main font-sans">
                      Gemini AI đang sinh đề thi: {aiTopic || "Tổng Hợp"}
                    </span>
                  </div>
                  <span className="text-[0.6875rem] font-sans font-bold text-brand-text bg-brand-tint px-2.5 py-0.5 rounded-full">
                    {aiQuestionCount} câu • Mục tiêu {aiTargetScore}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-surface-hover rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-primary-hover)] to-[var(--color-primary)] rounded-full animate-pulse w-3/4" />
                </div>
              </div>
            )}

            {/* Action Row */}
            <div className="pt-2 border-t border-theme flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-sub font-medium hidden sm:flex">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                <span>Hệ thống tạo đề tự động tương thích định dạng chuẩn TOEIC & IELTS.</span>
              </div>

              <button
                type="button"
                disabled={isAiGenerating}
                onClick={onGenerateAiExam}
                className="w-full sm:w-auto h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-[0.8125rem] font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all font-sans ml-auto disabled:opacity-60"
              >
                {isAiGenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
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
