"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronRight, ExternalLink, History, X } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import type { PastSession } from "../types";
import {
  getConversationTopic,
  saveConversationResultSnapshot,
  sessionRecordToConversationSnapshot,
} from "../utils/evaluation";

interface AiConversationHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  pastSessions: PastSession[];
  selectedPastSession: PastSession | null;
  onSelectPastSession: (session: PastSession | null) => void;
  isLoadingHistory: boolean;
  onOpenSessionResult?: (sessionId: string) => void;
}

export function AiConversationHistoryDrawer({
  isOpen,
  onClose,
  pastSessions,
  selectedPastSession,
  onSelectPastSession,
  isLoadingHistory,
  onOpenSessionResult,
}: AiConversationHistoryDrawerProps) {
  const handleViewFullResult = (session: PastSession) => {
    if (!session?.sessionId) return;
    saveConversationResultSnapshot(sessionRecordToConversationSnapshot(session));
    onClose();
    onOpenSessionResult?.(session.sessionId);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-[2px]">
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 240 }}
            className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200/90 dark:border-slate-800 shadow-2xl flex flex-col min-h-0"
          >
            {/* Flat Header */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <History className="w-4.5 h-4.5 text-[#0059bb] dark:text-sky-400 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-display leading-tight">
                    Lịch sử hội thoại AI
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {pastSessions.length} buổi học đã lưu
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectPastSession(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white transition-colors cursor-pointer shrink-0"
                aria-label="Đóng lịch sử"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Flat Body */}
            <div className="flex-1 overflow-y-auto min-h-0">
              {isLoadingHistory ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="space-y-2 flex-1">
                        <ShimmerBox className="w-36 h-4 rounded" />
                        <ShimmerBox className="w-28 h-3 rounded" />
                      </div>
                      <ShimmerBox className="w-16 h-5 rounded-md shrink-0" />
                    </div>
                  ))}
                </div>
              ) : selectedPastSession ? (
                /* Flat Detail View */
                <div className="flex flex-col">
                  <div className="px-4 sm:px-5 py-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-2 sticky top-0 z-10 backdrop-blur-xs">
                    <button
                      type="button"
                      onClick={() => onSelectPastSession(null)}
                      className="text-xs font-bold text-slate-600 hover:text-[#0059bb] dark:text-slate-300 dark:hover:text-sky-400 inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                      <span>Danh sách</span>
                    </button>

                    {onOpenSessionResult && selectedPastSession?.sessionId && (
                      <button
                        type="button"
                        onClick={() => handleViewFullResult(selectedPastSession)}
                        className="text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>Mở trang đánh giá</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </button>
                    )}
                  </div>

                  {(() => {
                    const customTopic =
                      selectedPastSession.customTopic ||
                      (selectedPastSession as Record<string, any>)?.evaluationMetrics?.customTopic;
                    const topic = getConversationTopic(selectedPastSession.topicId, customTopic);
                    return (
                      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {topic.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {selectedPastSession.createdAt
                              ? new Date(selectedPastSession.createdAt).toLocaleString("vi-VN")
                              : "Gần đây"}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-[#0059bb] dark:text-sky-400 font-mono tabular-nums">
                            {selectedPastSession.overallScore || 85}/100
                          </p>
                          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                            Hạng {selectedPastSession.grade || "A"} · +
                            {selectedPastSession.xpEarned || 35} XP
                          </p>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Flat Conversational Feed */}
                  <div className="px-4 sm:px-5 pt-3 pb-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                      Hội thoại ({selectedPastSession.messages?.length || 0} lượt)
                    </p>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {selectedPastSession.messages?.map((m, idx) => (
                        <div key={idx} className="py-2.5 space-y-1 text-xs">
                          <span
                            className={`font-bold ${
                              m.role === "ai"
                                ? "text-[#0059bb] dark:text-sky-400"
                                : "text-slate-900 dark:text-white"
                            }`}
                          >
                            {m.role === "ai" ? "AI" : "Bạn"}
                          </span>
                          <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-[13px]">
                            {m.text}
                          </p>
                          {m.vietnameseTranslation && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 border-l-2 border-slate-200 dark:border-slate-700 pl-2.5 mt-1 leading-relaxed">
                              {m.vietnameseTranslation}
                            </p>
                          )}
                          {m.grammarCorrection?.hasError && (
                            <p className="text-xs text-amber-700 dark:text-amber-300 pt-0.5">
                              Sửa ngữ pháp: <strong>{m.grammarCorrection.corrected}</strong>
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : pastSessions.length > 0 ? (
                /* Flat List View */
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {pastSessions.map((session, idx) => {
                    const customTopic =
                      session.customTopic ||
                      (session as Record<string, any>)?.evaluationMetrics?.customTopic;
                    const topic = getConversationTopic(session.topicId, customTopic);
                    const durationMins = session.timeSpentSeconds
                      ? `${Math.max(1, Math.ceil(session.timeSpentSeconds / 60))} phút`
                      : "1 phút";
                    const dateLabel = session.createdAt
                      ? new Date(session.createdAt).toLocaleDateString("vi-VN")
                      : "Hôm nay";

                    return (
                      <button
                        key={session.sessionId || idx}
                        type="button"
                        onClick={() => onSelectPastSession(session)}
                        className="w-full text-left px-4 sm:px-5 py-3.5 hover:bg-slate-50/90 dark:hover:bg-slate-800/40 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            <span className="text-[13px] font-bold text-slate-900 dark:text-white truncate group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors">
                              {topic.name}
                            </span>
                            <span className="text-xs text-slate-400 shrink-0">· {dateLabel}</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 pl-4 tabular-nums">
                            {durationMins} · +{session.xpEarned || 35} XP
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-right">
                            <span className="text-sm font-black text-[#0059bb] dark:text-sky-400 font-mono tabular-nums block leading-tight">
                              {session.overallScore || 85}
                            </span>
                            <span className="text-[11px] font-bold text-slate-400 uppercase">
                              Hạng {session.grade || "A"}
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-[#0059bb] dark:group-hover:text-sky-400 transition-colors shrink-0" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 px-6 text-center space-y-2 text-slate-400">
                  <History className="w-7 h-7 stroke-1 text-slate-300 dark:text-slate-600" />
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Chưa có lịch sử buổi học
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
                    Hoàn thành và bấm Chấm điểm ở phòng hội thoại để lưu lại kết quả tại đây.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
