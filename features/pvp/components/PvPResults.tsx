"use client";

import React from "react";
import { Award, RotateCcw, Swords, Trophy } from "lucide-react";
import { Opponent } from "../types";

interface PvPResultsProps {
  userScore: number;
  oppScore: number;
  opponent: Opponent | null;
  xpAwarded: number;
  coinsAwarded: number;
  levelUp: boolean;
  onRematch: () => void;
  onReturnLobby: () => void;
}

export function PvPResults({
  userScore,
  oppScore,
  opponent,
  xpAwarded,
  coinsAwarded,
  levelUp,
  onRematch,
  onReturnLobby,
}: PvPResultsProps) {
  const isWin = userScore > oppScore;
  const isDraw = userScore === oppScore;

  return (
    <div className="max-w-lg mx-auto py-8 text-center space-y-6">
      <div
        className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
          isWin
            ? "bg-amber-50 text-amber-500 dark:bg-amber-950/50"
            : isDraw
            ? "bg-brand-tint text-brand-text"
            : "bg-surface-hover text-sub"
        }`}
      >
        {isWin ? <Trophy className="w-8 h-8" /> : <Swords className="w-8 h-8" />}
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-main">
          {isWin ? "Chiến thắng!" : isDraw ? "Hòa trận!" : "Kết thúc trận"}
        </h2>
        <p className="text-sm text-sub">
          {isWin
            ? `Bạn đã vượt qua ${opponent?.name || "đối thủ"} trong trận đấu 1v1.`
            : isDraw
            ? "Hai bên bám đuổi sát nút với tỉ số cân bằng."
            : "Tiếp tục luyện tập để bứt phá điểm số ở lượt đấu kế tiếp."}
        </p>
      </div>

      {/* Hairline Score & Reward Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 border-y border-theme py-4 gap-4 tabular-nums">
        <div>
          <span className="block text-xs text-sub">Điểm của bạn</span>
          <span className="text-2xl font-display font-bold text-brand-text font-mono">
            {userScore}
          </span>
        </div>
        <div>
          <span className="block text-xs text-sub truncate">
            {opponent?.name || "Đối thủ"}
          </span>
          <span className="text-2xl font-display font-bold text-rose-500 font-mono">
            {oppScore}
          </span>
        </div>
        <div>
          <span className="block text-xs text-sub">XP thưởng</span>
          <span className="text-2xl font-display font-bold text-[#10b981] dark:text-emerald-400 font-mono">
            +{xpAwarded}
          </span>
        </div>
        <div>
          <span className="block text-xs text-sub">Vàng thưởng</span>
          <span className="text-2xl font-display font-bold text-amber-500 font-mono">
            +{coinsAwarded}
          </span>
        </div>
      </div>

      {levelUp && (
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8b5cf6] dark:text-violet-400">
          <Award className="w-4 h-4" />
          <span>Chúc mừng! Bạn vừa lên cấp độ mới.</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onRematch}
          className="w-full sm:w-auto h-11 px-6 bg-brand hover:bg-brand-hover text-white font-semibold text-sm rounded-xl inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Đấu lại trận mới</span>
        </button>
        <button
          type="button"
          onClick={onReturnLobby}
          className="w-full sm:w-auto h-11 px-6 border border-theme text-main font-semibold text-sm rounded-xl hover:bg-surface-hover transition-colors cursor-pointer"
        >
          Về sảnh chờ
        </button>
      </div>
    </div>
  );
}
