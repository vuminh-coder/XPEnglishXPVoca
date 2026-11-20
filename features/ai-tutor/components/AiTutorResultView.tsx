"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useUiStore } from "@/stores/uiStore";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  History,
  Lightbulb,
  MessageSquare,
  Mic,
  RotateCcw,
} from "lucide-react";
import type { TutorResultSnapshot } from "../types";
import { getTutorPersona } from "../data/personas";
import {
  extractGrammarCorrections,
  formatElapsedTime,
} from "../utils/evaluation";

interface AiTutorResultViewProps {
  snapshot: TutorResultSnapshot;
  onStartNewSession: () => void;
  onOpenHistoryDrawer: () => void;
}

export function AiTutorResultView({
  snapshot,
  onStartNewSession,
  onOpenHistoryDrawer,
}: AiTutorResultViewProps) {
  const [showChatHistory, setShowChatHistory] = useState(false);
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);

  const persona = getTutorPersona(snapshot.personaId);
  const evaluation = snapshot.evaluation;
  const userTurnsCount = snapshot.messages.filter((m) => m.role === "user").length;
  const grammarCorrections = extractGrammarCorrections(snapshot.messages);
  const gradeTextColor =
    evaluation.grade === "S"
      ? "text-purple-700 dark:text-purple-300"
      : evaluation.grade === "A"
      ? "text-emerald-700 dark:text-emerald-300"
      : evaluation.grade === "B"
      ? "text-[#0059bb] dark:text-sky-300"
      : "text-amber-700 dark:text-amber-300";

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex-1 w-full ${
        sidebarCollapsed ? "max-w-[1080px]" : "max-w-[960px]"
      } mx-auto px-3 sm:px-6 py-4 sm:py-7 flex flex-col gap-3.5 sm:gap-4 transition-[max-width] duration-200 ease-out`}
    >
      {/* 1. Top Breadcrumb & History Action */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/ai/tutor"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-[#0059bb] dark:text-slate-300 dark:hover:text-sky-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Quay lại phòng luyện nói AI</span>
        </Link>

        <button
          type="button"
          onClick={onOpenHistoryDrawer}
          className="hidden lg:inline-flex h-8.5 px-2.5 rounded-lg text-slate-600 hover:text-[#0059bb] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:text-sky-400 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold items-center gap-1.5 transition-colors cursor-pointer shrink-0"
          title="Xem lại lịch sử các buổi học trước"
        >
          <History className="w-4 h-4 shrink-0" />
          <span>Lịch sử</span>
        </button>
      </div>

      {/* 2. Hero Scorecard & Flat 4-Metric Strip (No Box-in-Box Clutter) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Primary Focus: Score, Grade & XP (Clean Inline Typography, No Pill Boxes) */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap text-xs font-bold uppercase tracking-wider">
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Hoàn tất buổi luyện nói
              </span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className={gradeTextColor}>
                Hạng {evaluation.grade} · {evaluation.label}
              </span>
            </div>

            <div className="flex items-baseline gap-3 flex-wrap pt-0.5">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl sm:text-5xl font-black tracking-tight text-[#0059bb] dark:text-sky-400 font-display tabular-nums leading-none">
                  {evaluation.overallScore}
                </span>
                <span className="text-sm sm:text-base font-bold text-slate-400 dark:text-slate-500 font-mono">
                  /100 điểm
                </span>
              </div>

              <span className="text-sm sm:text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-display tabular-nums">
                +{evaluation.xpAward} XP
              </span>
            </div>
          </div>

          {/* Compact Coach Summary */}
          <div className="flex items-center gap-2.5 sm:text-right sm:flex-row-reverse shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/60 flex items-center justify-center text-xs font-black text-[#0059bb] dark:text-sky-400 font-mono shrink-0">
              {persona.countryCode}
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                {persona.name} - {persona.countryName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {persona.role} ({persona.accent})
              </p>
            </div>
          </div>
        </div>

        {/* Hairline 4-Metric Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
          <div className="px-4 py-3 flex items-center justify-between sm:flex-col sm:items-start sm:gap-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Thời gian nói</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {formatElapsedTime(snapshot.elapsedTime)}
            </span>
          </div>

          <div className="px-4 py-3 flex items-center justify-between sm:flex-col sm:items-start sm:gap-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#0059bb] shrink-0" />
              <span>Lượt tương tác</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {userTurnsCount} câu
            </span>
          </div>

          <div className="px-4 py-3 flex items-center justify-between sm:flex-col sm:items-start sm:gap-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>Điểm phát âm</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-indigo-600 dark:text-indigo-400 font-mono tabular-nums">
              {evaluation.pronunciationScore}/100
            </span>
          </div>

          <div className="px-4 py-3 flex items-center justify-between sm:flex-col sm:items-start sm:gap-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Chuẩn ngữ pháp</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
              {evaluation.grammarScore}%
            </span>
          </div>
        </div>
      </section>

      {/* 3. Coach Feedback Callout (Single Surface Editorial Quote) */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Nhận xét của gia sư {persona.name}
          </h2>
          <span className="text-xs font-mono text-slate-400">{persona.accent}</span>
        </div>
        <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed border-l-[3px] border-[#0059bb] dark:border-sky-400 pl-3.5 py-0.5">
          "{evaluation.coachFeedback}"
        </p>
      </section>

      {/* 4. Actionable Grammar Notes & Collapsible Transcript (Proportional Height) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Ngữ pháp & diễn đạt tự nhiên</span>
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono">
            {grammarCorrections.length} ghi chú
          </span>
        </div>

        {grammarCorrections.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[280px] overflow-y-auto">
            {grammarCorrections.map((item, idx) => (
              <div
                key={idx}
                className="px-4 sm:px-5 py-3 text-xs sm:text-sm flex items-start gap-2.5"
              >
                <span className="text-xs font-bold text-slate-400 font-mono shrink-0 mt-0.5">
                  #{idx + 1}
                </span>
                <div className="space-y-1 flex-1 min-w-0">
                  {item.corrected && (
                    <div className="leading-relaxed">
                      <span className="text-rose-600 dark:text-rose-400 line-through mr-1.5 font-medium">
                        {item.original}
                      </span>
                      <span className="text-slate-400 mr-1.5">➔</span>
                      <strong className="text-emerald-700 dark:text-emerald-300 font-bold">
                        {item.corrected}
                      </strong>
                      {item.explanation && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.explanation.replace(/^\((.*)\)$/, "$1").trim()}
                        </p>
                      )}
                    </div>
                  )}
                  {item.betterPhrasing && (
                    <div className="text-slate-800 dark:text-slate-200 leading-relaxed">
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 mr-1.5">
                        Tự nhiên hơn:
                      </span>
                      "{item.betterPhrasing}"
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-4 sm:px-5 py-4 flex items-center gap-2.5 text-xs sm:text-sm text-emerald-700 dark:text-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/15">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="font-semibold">
              Phản xạ tốt — Không phát hiện lỗi ngữ pháp nghiêm trọng nào trong buổi nói này.
            </span>
          </div>
        )}

        {/* Collapsible Transcript Bar */}
        <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 px-4 sm:px-5 py-2.5">
          <button
            type="button"
            onClick={() => setShowChatHistory(!showChatHistory)}
            className="w-full flex items-center justify-between text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:text-[#004899] cursor-pointer py-0.5"
          >
            <span className="flex items-center gap-1.5">
              <History className="w-3.5 h-3.5 shrink-0" />
              <span>
                {showChatHistory
                  ? "Ẩn đoạn hội thoại chi tiết"
                  : `Xem lại toàn bộ đoạn hội thoại (${snapshot.messages.length} lượt)`}
              </span>
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${
                showChatHistory ? "rotate-180" : ""
              }`}
            />
          </button>

          {showChatHistory && (
            <div className="mt-2.5 pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-2 max-h-[260px] overflow-y-auto">
              {snapshot.messages.map((m, i) => (
                <div key={`${m.id}_${i}`} className="text-xs leading-relaxed">
                  <span
                    className={`font-bold mr-1.5 ${
                      m.role === "ai"
                        ? "text-[#0059bb] dark:text-sky-400"
                        : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {m.role === "ai" ? `${persona.name}:` : "Bạn:"}
                  </span>
                  <span className="text-slate-700 dark:text-slate-300">{m.text}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Bottom Actions (Clean Inline Style Matching Header Links) */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-1">
        <Link
          href="/dashboard"
          className="h-9 px-3.5 rounded-lg text-slate-600 hover:text-[#0059bb] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:text-sky-400 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
        >
          Về bảng điều khiển
        </Link>

        <button
          type="button"
          onClick={onStartNewSession}
          className="h-9 px-3.5 rounded-lg text-[#0059bb] hover:bg-blue-50 dark:text-sky-400 dark:hover:bg-blue-950/50 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Bắt đầu buổi mới</span>
        </button>
      </div>
    </motion.div>
  );
}
