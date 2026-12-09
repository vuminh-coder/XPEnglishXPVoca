"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, Copy, Check, Trophy, Sparkles, Award, Link2 } from "lucide-react";
import { Topic, SessionEvaluation, AiPersona } from "../types";
import { DEFAULT_AI_PERSONA } from "../data/aiPersonas";

interface AiConversationShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTopic: Topic;
  sessionEvaluation: SessionEvaluation;
  completedGoalsCount: number;
  userTurnsCount: number;
  elapsedTime: number;
  formatElapsedTime: (seconds: number) => string;
  currentPersona?: AiPersona;
  difficulty?: string;
  userName?: string;
}

export function AiConversationShareModal({
  isOpen,
  onClose,
  currentTopic,
  sessionEvaluation,
  completedGoalsCount,
  userTurnsCount,
  elapsedTime,
  formatElapsedTime,
  currentPersona = DEFAULT_AI_PERSONA,
  difficulty = "Beginner",
  userName = "Học viên XP",
}: AiConversationShareModalProps) {
  const [copiedText, setCopiedText] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;

  const resolvedOrigin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://xpenglishvoca.vercel.app";

  const shareText = `🎉 Mình vừa hoàn thành buổi Hội Thoại Tiếng Anh AI tại XP English!
🏆 Xếp Hạng [ ${sessionEvaluation.grade} ] • Điểm Tổng Kết: ${sessionEvaluation.overallScore}/100 (+${sessionEvaluation.xpAward} XP)
💬 Chủ đề: ${currentTopic.name} (${currentTopic.nameEn})
🧢 Bạn học AI: ${currentPersona.name} (${currentPersona.roleTitle}) • Trình độ: ${difficulty}
🎯 Mục tiêu đạt được: ${completedGoalsCount}/${currentTopic.goals.length} | ✍️ Chuẩn ngữ pháp: ${sessionEvaluation.grammarScore}% | ⚡ Phản xạ: ${userTurnsCount} câu
👉 Tham gia luyện phản xạ tiếng Anh 1-1 miễn phí tại: ${resolvedOrigin}/ai/conversation`;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2500);
    } catch {
      /* fallback */
    }
  };

  const handleCopyLink = async () => {
    try {
      // Share public AI Conversation studio URL instead of user-private sessionId URL (AI-CONV-13)
      const publicInviteUrl = `${resolvedOrigin}/ai/conversation`;
      await navigator.clipboard.writeText(publicInviteUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      /* fallback */
    }
  };

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-3 bg-[var(--bg-modal-overlay)] backdrop-blur-xs">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Thẻ chứng nhận thành tích hội thoại"
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-lg rounded-3xl bg-surface border border-theme shadow-[var(--shadow-modal)] overflow-hidden flex flex-col max-h-[90dvh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-theme flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-tint text-amber-text flex items-center justify-center">
              <Award className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-main font-display">
                Thẻ chứng nhận thành tích hội thoại
              </h3>
              <p className="text-xs text-sub">
                Chia sẻ thành quả luyện tập với bạn bè và cộng đồng
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thẻ chứng nhận"
            className="w-10 h-10 rounded-xl hover:bg-surface-hover text-sub hover:text-main flex items-center justify-center cursor-pointer transition-colors shrink-0"
            title="Đóng modal"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Certificate Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Folio Certificate Card Artwork */}
          <div
            id="shareable-certificate-card"
            className="p-5 rounded-2xl bg-canvas text-main shadow-[var(--shadow-card)] relative overflow-hidden space-y-4 border-2 border-[var(--color-primary)]"
          >
            {/* Top row */}
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-sm tracking-tight text-main">
                  XP English
                </span>
                <span className="text-muted-theme">|</span>
                <span className="font-display font-bold text-sm tracking-tight text-brand-text">
                  XP Voca
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-tint text-brand-text border border-brand-subtle text-xs font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-brand-text" aria-hidden="true" />
                <span>Chứng nhận AI</span>
              </span>
            </div>

            {/* Student & Topic info */}
            <div>
              <span className="text-xs font-semibold text-sub block">
                Chứng nhận hoàn tất hội thoại
              </span>
              <h4 className="text-lg font-bold font-display text-main mt-0.5">
                {userName}
              </h4>
              <p className="text-xs text-sub font-medium mt-1">
                Chủ đề: <strong className="text-main">{currentTopic.name}</strong> ({currentTopic.nameEn})
              </p>
              <div className="flex items-center gap-2 mt-2 flex-wrap text-xs text-sub">
                <span className="px-2 py-0.5 rounded-md bg-canvas-subtle border border-theme font-semibold text-main">
                  {difficulty}
                </span>
                <span>Bạn học: {currentPersona.name} ({currentPersona.roleTitle})</span>
                <span>({formatElapsedTime(elapsedTime)})</span>
              </div>
            </div>

            {/* Big Score & Grade Display */}
            <div className="p-3 rounded-xl bg-surface border border-theme flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-12 h-12 rounded-xl bg-amber-tint border border-theme flex items-center justify-center text-amber-text">
                  <Trophy className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-medium text-sub block">Xếp hạng</span>
                  <div className="text-xl font-bold font-display text-main flex items-center gap-1.5">
                    <span>Hạng {sessionEvaluation.grade}</span>
                    <span className="text-xs font-semibold text-brand-text">({sessionEvaluation.label})</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-xs font-medium text-sub block">Điểm số</span>
                <span className="text-2xl font-bold font-display text-brand-text tabular-nums">
                  {sessionEvaluation.overallScore}
                  <span className="text-sm font-medium text-sub">/100</span>
                </span>
                <span className="block text-xs font-semibold text-emerald-text">
                  +{sessionEvaluation.xpAward} XP
                </span>
              </div>
            </div>

            {/* 4 Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center">
              <div className="p-2 rounded-lg bg-surface border border-theme">
                <span className="text-xs font-medium text-sub block">Mục tiêu</span>
                <span className="text-xs font-bold text-main tabular-nums">{completedGoalsCount}/{currentTopic.goals.length}</span>
              </div>
              <div className="p-2 rounded-lg bg-surface border border-theme">
                <span className="text-xs font-medium text-sub block">Ngữ pháp</span>
                <span className="text-xs font-bold text-emerald-text tabular-nums">{sessionEvaluation.grammarScore}%</span>
              </div>
              <div className="p-2 rounded-lg bg-surface border border-theme">
                <span className="text-xs font-medium text-sub block">Tương tác</span>
                <span className="text-xs font-bold text-main tabular-nums">{userTurnsCount} câu</span>
              </div>
              <div className="p-2 rounded-lg bg-surface border border-theme">
                <span className="text-xs font-medium text-sub block">Từ vựng</span>
                <span className="text-xs font-bold text-brand-text tabular-nums">{sessionEvaluation.vocabScore}%</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleCopyText}
              className="w-full py-2.5 px-4 rounded-xl bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              {copiedText ? (
                <>
                  <Check className="w-4 h-4 text-current" aria-hidden="true" />
                  <span>Đã sao chép lời chia sẻ</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Sao chép bài đăng khoe thành tích</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full py-2 px-3 rounded-xl bg-canvas-subtle border border-theme hover:border-brand text-main text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-text" aria-hidden="true" />
                  <span className="text-emerald-text">Đã sao chép liên kết</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5 text-muted-theme" aria-hidden="true" />
                  <span>Sao chép liên kết luyện tập</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
