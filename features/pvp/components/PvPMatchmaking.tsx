"use client";

import React from "react";
import { ArrowLeft, Bot, Check, Copy, Play, Swords, Users } from "lucide-react";
import { Opponent } from "../types";

interface PvPMatchmakingProps {
  gameState: "searching" | "room_created" | "starting_count";
  searchTime: number;
  matchedOpponent: Opponent | null;
  onCancel: () => void;
  roomCode: string | null;
  roomGuestName?: string | null;
  copiedCode: boolean;
  onCopyRoomCode: () => void;
  isHost: boolean;
  onHostStartGame?: () => void;
  countdown: number;
}

export function PvPMatchmaking({
  gameState,
  searchTime,
  matchedOpponent,
  onCancel,
  roomCode,
  roomGuestName = null,
  copiedCode,
  onCopyRoomCode,
  isHost,
  onHostStartGame,
  countdown,
}: PvPMatchmakingProps) {
  if (gameState === "starting_count") {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-6">
        <div className="w-24 h-24 rounded-full bg-brand-tint text-brand-text border-2 border-brand flex items-center justify-center text-5xl font-display font-black mx-auto tabular-nums">
          {countdown}
        </div>
        <div className="space-y-1.5">
          <h2 className="text-2xl font-display font-bold text-main">
            Chuẩn bị sẵn sàng
          </h2>
          <p className="text-sm text-sub">
            {matchedOpponent
              ? `Đối thủ: ${matchedOpponent.name}. Trận đấu bắt đầu ngay...`
              : "Trận đấu PvP đang bắt đầu..."}
          </p>
        </div>
      </div>
    );
  }

  if (gameState === "room_created") {
    return (
      <div className="max-w-md mx-auto py-8 space-y-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-brand-tint text-brand-text flex items-center justify-center mx-auto">
          <Swords className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h2 className="text-xl font-display font-bold text-main">
            Phòng đấu 1v1 đã sẵn sàng
          </h2>
          <p className="text-xs sm:text-sm text-sub">
            Chia sẻ mã PIN bên dưới cho bạn bè hoặc bắt đầu tập dượt ngay với AI.
          </p>
        </div>

        <div className="py-4 px-5 rounded-2xl border border-dashed border-theme-strong bg-canvas-subtle flex items-center justify-between gap-4">
          <span className="font-mono text-3xl font-black text-brand-text tracking-widest">
            {roomCode || "-----"}
          </span>
          <button
            type="button"
            onClick={onCopyRoomCode}
            className="inline-flex items-center gap-1.5 bg-surface border border-theme px-3 py-1.5 rounded-lg text-xs font-semibold text-main hover:border-brand cursor-pointer"
          >
            {copiedCode ? (
              <Check className="w-3.5 h-3.5 text-emerald-accent" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedCode ? "Đã sao chép" : "Sao chép"}</span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs font-medium text-sub">
          <Users className="w-4 h-4 text-brand-text" />
          {roomGuestName ? (
            <span className="text-emerald-text font-semibold">
              Đã kết nối đối thủ: {roomGuestName}
            </span>
          ) : (
            <span>Đang chờ đối thủ nhập mã PIN...</span>
          )}
        </div>

        <div className="space-y-3 pt-2">
          {isHost && onHostStartGame && (
            <button
              type="button"
              onClick={onHostStartGame}
              className="w-full min-h-[2.75rem] h-11 bg-brand hover:bg-brand-hover text-[var(--color-primary-contrast)] font-semibold text-sm rounded-xl inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>
                {roomGuestName ? "Bắt đầu trận 1v1" : "Bắt đầu đấu với AI ngay"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-semibold text-sub hover:text-main inline-flex items-center gap-1.5 mx-auto cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Hủy &amp; Thoát phòng</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-12 text-center space-y-6">
      <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-3 border-theme border-t-[var(--color-primary)] animate-spin" />
        <Bot className="w-7 h-7 text-brand-text" />
      </div>

      <div className="space-y-1">
        <h2 className="text-xl font-display font-bold text-main">
          Đang tìm kiếm đối thủ...
        </h2>
        <p className="text-xs text-sub font-mono tabular-nums">
          Thời gian chờ: {searchTime}s
        </p>
      </div>

      {matchedOpponent && (
        <p className="text-xs font-semibold text-emerald-text">
          Đã ghép trận với {matchedOpponent.name} {matchedOpponent.avatarEmoji}
        </p>
      )}

      <button
        type="button"
        onClick={onCancel}
        className="min-h-[2.75rem] h-11 px-6 rounded-xl border border-theme text-main font-semibold text-xs hover:bg-surface-hover transition-colors cursor-pointer"
      >
        Hủy tìm trận
      </button>
    </div>
  );
}
