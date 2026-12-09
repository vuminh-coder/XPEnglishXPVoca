"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronRight, ExternalLink, History, Trash2, X } from "lucide-react";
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
  onDeletePastSession?: (sessionId: string) => Promise<boolean> | boolean;
}

export function AiConversationHistoryDrawer({
  isOpen,
  onClose,
  pastSessions,
  selectedPastSession,
  onSelectPastSession,
  isLoadingHistory,
  onOpenSessionResult,
  onDeletePastSession,
}: AiConversationHistoryDrawerProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleConfirmDelete = async (sessionId: string) => {
    if (!onDeletePastSession || !sessionId || deletingId) return;
    setDeletingId(sessionId);
    try {
      await onDeletePastSession(sessionId);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };
  const handleViewFullResult = (session: PastSession) => {
    if (!session?.sessionId) return;
    saveConversationResultSnapshot(sessionRecordToConversationSnapshot(session));
    onClose();
    onOpenSessionResult?.(session.sessionId);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[var(--z-modal)] flex justify-end bg-[var(--bg-modal-overlay)] backdrop-blur-[2px]">
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.18, ease: [0.32, 0.72, 0, 1] }}
            className="w-full max-w-md h-full bg-surface border-l border-theme shadow-2xl flex flex-col min-h-0"
          >
            {/* Flat Header */}
            <div className="px-4 sm:px-5 py-3 border-b border-theme flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <History className="w-4.5 h-4.5 text-brand-text shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-main font-display leading-tight truncate">
                    Lịch sử hội thoại AI
                  </h3>
                  <p className="text-xs text-sub mt-0.5">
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
                className="w-9 h-9 rounded-lg text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer flex items-center justify-center shrink-0"
                aria-label="Đóng lịch sử"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Flat Body */}
            <div className="flex-1 overflow-y-auto min-h-0">
              {isLoadingHistory ? (
                <div className="divide-y divide-[var(--xp-border)]">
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
                  <div className="px-4 sm:px-5 py-2.5 border-b border-theme bg-canvas-subtle flex items-center justify-between gap-2 sticky top-0 z-10 backdrop-blur-xs">
                    <button
                      type="button"
                      onClick={() => onSelectPastSession(null)}
                      className="text-xs font-bold text-sub hover:text-brand-text inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                      <span>Danh sách</span>
                    </button>

                    <div className="flex items-center gap-3 shrink-0">
                      {onDeletePastSession && selectedPastSession?.sessionId && (
                        confirmDeleteId === selectedPastSession.sessionId ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={deletingId === selectedPastSession.sessionId}
                              onClick={() => handleConfirmDelete(selectedPastSession.sessionId)}
                              className="h-7 px-2.5 rounded-md bg-[var(--color-danger)] text-[var(--color-primary-contrast)] text-xs font-semibold cursor-pointer disabled:opacity-60"
                            >
                              {deletingId === selectedPastSession.sessionId ? "Đang xóa..." : "Xác nhận xóa"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="h-7 px-2 rounded-md border border-theme text-xs font-semibold text-sub hover:text-main cursor-pointer"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(selectedPastSession.sessionId)}
                            className="text-xs font-semibold text-crimson-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                            aria-label="Xóa buổi hội thoại này"
                          >
                            <Trash2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Xóa</span>
                          </button>
                        )
                      )}
                      {onOpenSessionResult && selectedPastSession?.sessionId && (
                        <button
                          type="button"
                          onClick={() => handleViewFullResult(selectedPastSession)}
                          className="text-xs font-bold text-brand-text hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Mở trang đánh giá</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </button>
                      )}
                    </div>
                  </div>

                  {(() => {
                    const customTopic =
                      selectedPastSession.customTopic ||
                      (selectedPastSession as Record<string, any>)?.evaluationMetrics?.customTopic;
                    const topic = getConversationTopic(selectedPastSession.topicId, customTopic);
                    return (
                      <div className="px-4 sm:px-5 py-3.5 border-b border-theme flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-main truncate">
                            {topic.name}
                          </p>
                          <p className="text-xs text-sub mt-0.5">
                            {selectedPastSession.createdAt
                              ? new Date(selectedPastSession.createdAt).toLocaleString("vi-VN")
                              : "Gần đây"}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-brand-text font-mono tabular-nums">
                            {selectedPastSession.overallScore || 85}/100
                          </p>
                          <p className="text-xs font-semibold text-sub">
                            Hạng {selectedPastSession.grade || "A"} · +
                            {selectedPastSession.xpEarned || 35} XP
                          </p>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Flat Conversational Feed */}
                  <div className="px-4 sm:px-5 pt-3 pb-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-theme mb-2">
                      Hội thoại ({selectedPastSession.messages?.length || 0} lượt)
                    </p>
                    <div className="divide-y divide-[var(--xp-border)]">
                      {selectedPastSession.messages?.map((m, idx) => (
                        <div key={idx} className="py-2.5 space-y-1 text-xs">
                          <span
                            className={`font-bold ${
                              m.role === "ai"
                                ? "text-brand-text"
                                : "text-main"
                            }`}
                          >
                            {m.role === "ai" ? "AI" : "Bạn"}
                          </span>
                          <p className="text-main leading-relaxed text-[0.8125rem]">
                            {m.text}
                          </p>
                          {m.vietnameseTranslation && (
                            <p className="text-xs text-sub border-l-2 border-theme pl-2.5 mt-1 leading-relaxed">
                              {m.vietnameseTranslation}
                            </p>
                          )}
                          {m.grammarCorrection?.hasError && (
                            <p className="text-xs text-amber-text pt-0.5">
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
                <div className="divide-y divide-[var(--xp-border)]">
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

                    const isConfirmingDelete = confirmDeleteId === session.sessionId;
                    const isDeleting = deletingId === session.sessionId;

                    return (
                      <div
                        key={session.sessionId || idx}
                        className="w-full px-4 sm:px-5 py-3 hover:bg-surface-hover transition-colors flex items-center justify-between gap-2 group"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectPastSession(session)}
                          className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 cursor-pointer py-0.5"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-emerald-accent shrink-0" aria-hidden="true" />
                              <span className="text-[0.8125rem] font-bold text-main truncate group-hover:text-brand-text transition-colors">
                                {topic.name}
                              </span>
                              <span className="text-xs text-muted-theme shrink-0">{dateLabel}</span>
                            </div>
                            <p className="text-xs text-sub pl-4 tabular-nums">
                              {durationMins}, +{session.xpEarned || 35} XP
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="text-right">
                              <span className="text-sm font-bold text-brand-text tabular-nums block leading-tight">
                                {session.overallScore || 85}
                              </span>
                              <span className="text-xs font-semibold text-muted-theme">
                                Hạng {session.grade || "A"}
                              </span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-theme group-hover:text-brand-text transition-colors shrink-0" />
                          </div>
                        </button>

                        {onDeletePastSession && session.sessionId && (
                          isConfirmingDelete ? (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => handleConfirmDelete(session.sessionId)}
                                className="h-8 px-2.5 rounded-lg bg-[var(--color-danger)] text-[var(--color-primary-contrast)] text-xs font-semibold cursor-pointer disabled:opacity-60"
                              >
                                {isDeleting ? "..." : "Xóa?"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                aria-label="Hủy xóa"
                                className="w-8 h-8 rounded-lg border border-theme text-sub hover:text-main flex items-center justify-center cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(session.sessionId)}
                              aria-label={`Xóa buổi hội thoại ${topic.name}`}
                              title="Xóa buổi hội thoại"
                              className="w-9 h-9 rounded-lg text-muted-theme hover:text-crimson-text hover:bg-crimson-tint/60 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 px-6 text-center space-y-2 text-muted-theme">
                  <History className="w-7 h-7 stroke-1 text-muted-theme" />
                  <p className="text-xs font-bold text-main">
                    Chưa có lịch sử buổi học
                  </p>
                  <p className="text-xs text-sub max-w-xs leading-relaxed">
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
