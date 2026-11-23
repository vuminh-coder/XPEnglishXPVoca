"use client";

import React, { useState } from "react";
import { useAiChatbotStore } from "@/stores/aiChatbotStore";
import { AiSparkleAvatar } from "@/shared/components/ui/AiSparkleIcon";
import { X, RotateCcw, Check } from "lucide-react";

export default function ChatbotHeader() {
  const { setIsOpen, clearMessages, dbData, isLoading } = useAiChatbotStore();
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  const user = dbData?.user || {
    currentStreak: 1,
    level: 1,
  };

  const handleConfirmReset = () => {
    clearMessages();
    setShowConfirmReset(false);
  };

  return (
    <div className="px-4 py-3 bg-[#fffefb] dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between select-none shrink-0 gap-2">
      {/* Unboxed Identity with 4-point Diamond Mark */}
      <div className="flex items-center gap-2.5 min-w-0 flex-1 overflow-hidden">
        <AiSparkleAvatar label="XP Mentor" isActive={isLoading} size="sm" />

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-1.5">
            <span className="font-bold text-sm text-slate-900 dark:text-white tracking-tight">
              XP Mentor
            </span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              · Lv.{user.level} · {user.currentStreak} ngày streak
            </span>
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-1 shrink-0">
        {!showConfirmReset && (
          <span
            className="hidden sm:inline text-[11px] font-mono text-slate-400 dark:text-slate-500 pr-1 select-none"
            title="Phím tắt đóng/mở nhanh: Ctrl + /"
          >
            Ctrl+/
          </span>
        )}

        {showConfirmReset ? (
          <div className="flex items-center gap-1 text-xs shrink-0">
            <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 px-1 whitespace-nowrap">
              Làm mới?
            </span>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="h-7 px-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[11px] flex items-center gap-0.5 cursor-pointer transition-colors"
              title="Xác nhận xóa cuộc trò chuyện"
            >
              <Check className="w-3 h-3 stroke-[2.5]" /> Có
            </button>
            <button
              type="button"
              onClick={() => setShowConfirmReset(false)}
              className="h-7 px-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-[11px] cursor-pointer transition-colors"
              title="Hủy"
            >
              Hủy
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowConfirmReset(true)}
            aria-label="Làm mới cuộc trò chuyện"
            title="Làm mới cuộc trò chuyện"
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-900 flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 stroke-[1.8]" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setShowConfirmReset(false);
            setIsOpen(false);
          }}
          aria-label="Đóng trợ lý (Ctrl + /)"
          title="Đóng trợ lý (Ctrl + /)"
          className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100/80 dark:hover:bg-slate-900 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4 stroke-[1.8]" />
        </button>
      </div>
    </div>
  );
}
