"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Compass,
  History,
  Layers,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Share2,
  Sparkles,
  Target,
  Volume2,
  X,
} from "lucide-react";
import { useUiStore } from "@/stores/uiStore";
import { Topic, Message, SessionEvaluation, AiPersona } from "../types";
import { TOPIC_ICONS } from "../data/aiTopics";
import { DEFAULT_AI_PERSONA } from "../data/aiPersonas";
import { AiConversationShareModal } from "./AiConversationShareModal";
import { AiConversationTopicPicker } from "./AiConversationTopicPicker";

interface AiConversationScoreCardProps {
  currentTopic: Topic;
  allTopics?: Topic[];
  sessionEvaluation: SessionEvaluation;
  completedGoalsCount: number;
  userTurnsCount: number;
  elapsedTime: number;
  formatElapsedTime: (seconds: number) => string;
  grammarCorrections: Array<{
    original: string;
    corrected: string;
    explanation?: string;
    betterPhrasing?: string;
  }>;
  messages: Message[];
  onRestartNewSession: () => void;
  onSelectTopic?: (topic: Topic) => void;
  onSelectCustomTopic?: (title: string) => void;
  onOpenHistoryDrawer?: () => void;
  currentPersona?: AiPersona;
  difficulty?: string;
  userName?: string;
}

export function AiConversationScoreCard({
  currentTopic,
  allTopics,
  sessionEvaluation,
  completedGoalsCount,
  userTurnsCount,
  elapsedTime,
  formatElapsedTime,
  grammarCorrections,
  messages,
  onRestartNewSession,
  onSelectTopic,
  onSelectCustomTopic,
  onOpenHistoryDrawer,
  currentPersona = DEFAULT_AI_PERSONA,
  difficulty = "Beginner",
  userName = "Học viên XP",
}: AiConversationScoreCardProps) {
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const [showChatHistory, setShowChatHistory] = useState(false);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const uniqueCorrections = useMemo(() => {
    const seen = new Set<string>();
    const result: typeof grammarCorrections = [];

    for (const item of grammarCorrections) {
      const orig = (item.original || "").trim().toLowerCase();
      const corr = (item.corrected || "").trim().toLowerCase();
      const phrasing = (item.betterPhrasing || "").trim().toLowerCase();
      const key = `${orig}__${corr}__${phrasing}`;

      if (!seen.has(key)) {
        seen.add(key);
        result.push(item);
      }
    }

    return result;
  }, [grammarCorrections]);

  const gradeTextColor =
    sessionEvaluation.grade === "S"
      ? "text-purple-700 dark:text-purple-300"
      : sessionEvaluation.grade === "A"
      ? "text-emerald-700 dark:text-emerald-300"
      : sessionEvaluation.grade === "B"
      ? "text-[#0059bb] dark:text-sky-300"
      : "text-amber-700 dark:text-amber-300";

  const playAudio = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  const diffLabel =
    difficulty === "Beginner"
      ? "Cơ bản"
      : difficulty === "Intermediate"
      ? "Trung cấp"
      : "Nâng cao";

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex-1 w-full ${
        sidebarCollapsed ? "max-w-[1080px]" : "max-w-[960px]"
      } mx-auto px-3 sm:px-6 py-4 sm:py-7 flex flex-col gap-3.5 sm:gap-4 transition-[max-width] duration-200 ease-out`}
    >
      {/* 1. Top Breadcrumb & Lightweight Actions */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/ai/conversation"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-[#0059bb] dark:text-slate-300 dark:hover:text-sky-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Quay lại phòng hội thoại AI</span>
        </Link>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setIsShareModalOpen(true)}
            className="inline-flex h-8.5 px-2.5 rounded-lg text-slate-600 hover:text-[#0059bb] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:text-sky-400 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            title="Chia sẻ bảng điểm buổi hội thoại"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Chia sẻ</span>
          </button>

          {onOpenHistoryDrawer && (
            <button
              type="button"
              onClick={onOpenHistoryDrawer}
              className="hidden lg:inline-flex h-8.5 px-2.5 rounded-lg text-slate-600 hover:text-[#0059bb] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:text-sky-400 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              title="Xem lại lịch sử các buổi hội thoại"
            >
              <History className="w-4 h-4 shrink-0" />
              <span>Lịch sử</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Hero Scorecard & Flat 4-Axis Strip */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Primary Focus: Score, Rank & XP (Inline Typography, Zero Pill Boxes) */}
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap text-xs font-bold uppercase tracking-wider">
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                Hoàn tất buổi hội thoại
              </span>
              <span className="text-slate-300 dark:text-slate-600">·</span>
              <span className={gradeTextColor}>
                Hạng {sessionEvaluation.grade} · {sessionEvaluation.label}
              </span>
            </div>

            <div className="flex items-baseline gap-3 flex-wrap pt-0.5">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl sm:text-5xl font-black tracking-tight text-[#0059bb] dark:text-sky-400 font-display tabular-nums leading-none">
                  {sessionEvaluation.overallScore}
                </span>
                <span className="text-sm sm:text-base font-bold text-slate-400 dark:text-slate-500 font-mono">
                  /100 điểm
                </span>
              </div>

              <span className="text-sm sm:text-base font-extrabold text-emerald-600 dark:text-emerald-400 font-display tabular-nums">
                +{sessionEvaluation.xpAward} XP
              </span>
            </div>
          </div>

          {/* Compact Topic & Coach Summary */}
          <div className="flex items-center gap-2.5 sm:text-right sm:flex-row-reverse shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
            <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/70 dark:border-blue-800/60 flex items-center justify-center text-[#0059bb] dark:text-sky-400 shrink-0">
              {TOPIC_ICONS[currentTopic.id] || <MessageSquare className="w-4 h-4" />}
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                {currentTopic.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                {currentPersona.name} - {diffLabel} · {formatElapsedTime(elapsedTime)}
              </p>
            </div>
          </div>
        </div>

        {/* Hairline 4-Axis Metric Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
          <div className="px-4 py-3 flex items-center justify-between sm:flex-col sm:items-start sm:gap-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{currentTopic.id === "free_talk" ? "Mạch hội thoại" : "Mục tiêu đạt"}</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {currentTopic.id === "free_talk"
                ? `${sessionEvaluation.goalsScore}%`
                : `${completedGoalsCount}/${currentTopic.goals.length} (${sessionEvaluation.goalsScore}%)`}
            </span>
          </div>

          <div className="px-4 py-3 flex items-center justify-between sm:flex-col sm:items-start sm:gap-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Chuẩn ngữ pháp</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 font-mono tabular-nums">
              {sessionEvaluation.grammarScore}%
            </span>
          </div>

          <div className="px-4 py-3 flex items-center justify-between sm:flex-col sm:items-start sm:gap-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[#0059bb] shrink-0" />
              <span>Lượt tương tác</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-mono tabular-nums">
              {userTurnsCount} câu ({sessionEvaluation.interactionScore}%)
            </span>
          </div>

          <div className="px-4 py-3 flex items-center justify-between sm:flex-col sm:items-start sm:gap-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-500 shrink-0" />
              <span>Vốn từ ngữ cảnh</span>
            </span>
            <span className="text-sm sm:text-base font-bold text-purple-600 dark:text-purple-400 font-mono tabular-nums">
              {sessionEvaluation.vocabScore}%
            </span>
          </div>
        </div>
      </section>

      {/* 3. Editorial Coach Tip & SM-2 Sync Note */}
      <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Lời khuyên giao tiếp từ {currentPersona.name}
          </h2>
          {uniqueCorrections.length > 0 && (
            <Link
              href="/review"
              className="text-xs font-bold text-purple-700 dark:text-purple-300 hover:underline inline-flex items-center gap-1"
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              <span>Đã lưu {uniqueCorrections.length} câu vào Ôn tập SM-2 ➔</span>
            </Link>
          )}
        </div>
        <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed border-l-[3px] border-[#0059bb] dark:border-sky-400 pl-3.5 py-0.5">
          {currentTopic.advice}
        </p>
      </section>

      {/* 4. Actionable Grammar & Natural Phrasing + Collapsible Transcript */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Góp ý ngữ pháp & diễn đạt bản xứ</span>
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono">
            {uniqueCorrections.length} ghi chú
          </span>
        </div>

        {uniqueCorrections.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[300px] overflow-y-auto">
            {uniqueCorrections.map((item, idx) => (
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
                    <div className="flex items-start justify-between gap-2 text-slate-800 dark:text-slate-200 leading-relaxed">
                      <p className="flex-1 min-w-0">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 mr-1.5">
                          Tự nhiên hơn:
                        </span>
                        "{item.betterPhrasing}"
                      </p>
                      <button
                        type="button"
                        onClick={() => playAudio(item.betterPhrasing!)}
                        className="text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        title="Nghe cách diễn đạt bản xứ"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Nghe</span>
                      </button>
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
              Diễn đạt xuất sắc — Bạn đã phản xạ trôi chảy và không gặp lỗi ngữ pháp nghiêm trọng nào.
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
                  : `Xem lại toàn bộ đoạn hội thoại (${messages.length} lượt)`}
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
              {messages.map((m, i) => (
                <div key={`${m.id}_${i}`} className="text-xs leading-relaxed flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span
                      className={`font-bold mr-1.5 ${
                        m.role === "ai"
                          ? "text-[#0059bb] dark:text-sky-400"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {m.role === "ai" ? `${currentPersona.name}:` : "Bạn:"}
                    </span>
                    <span className="text-slate-700 dark:text-slate-300">{m.text}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => playAudio(m.text)}
                    className="text-slate-400 hover:text-[#0059bb] shrink-0 p-0.5 cursor-pointer"
                    title="Nghe lại câu này"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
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

        {allTopics && allTopics.length > 0 && onSelectTopic && (
          <button
            type="button"
            onClick={() => setIsTopicModalOpen(true)}
            className="h-9 px-3.5 rounded-lg text-slate-600 hover:text-[#0059bb] hover:bg-slate-200/60 dark:text-slate-300 dark:hover:text-sky-400 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>Chủ đề khác</span>
          </button>
        )}

        <button
          type="button"
          onClick={onRestartNewSession}
          className="h-9 px-3.5 rounded-lg text-[#0059bb] hover:bg-blue-50 dark:text-sky-400 dark:hover:bg-blue-950/50 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>Luyện lại chủ đề này</span>
        </button>
      </div>

      {/* Topic Selector Modal */}
      {isTopicModalOpen && allTopics && onSelectTopic && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/50 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl max-h-[85vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#0059bb] dark:text-sky-400 stroke-[2.2]" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                  Chọn Kịch Bản Hội Thoại Tiếp Theo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTopicModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                title="Đóng modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 scrollbar-thin">
              <AiConversationTopicPicker
                allTopics={allTopics}
                currentTopicId={currentTopic.id}
                onSelectTopic={(topic) => {
                  setIsTopicModalOpen(false);
                  onSelectTopic(topic);
                }}
                onSelectCustomTopic={(title) => {
                  setIsTopicModalOpen(false);
                  onSelectCustomTopic?.(title);
                }}
              />
            </div>
          </motion.div>
        </div>
      )}

      {/* Share Certified Score Card Modal */}
      <AiConversationShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        currentTopic={currentTopic}
        sessionEvaluation={sessionEvaluation}
        completedGoalsCount={completedGoalsCount}
        userTurnsCount={userTurnsCount}
        elapsedTime={elapsedTime}
        formatElapsedTime={formatElapsedTime}
        currentPersona={currentPersona}
        difficulty={difficulty}
        userName={userName}
      />
    </motion.div>
  );
}
