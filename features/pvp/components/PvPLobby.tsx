"use client";

import React from "react";
import {
  AlertCircle,
  ArrowRight,
  Brain,
  Headphones,
  PenTool,
  Swords,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PvPGameMode, PvPDifficulty, PvPMatchType } from "../types";
import { ShimmerBox } from "@/shared/components/feedback/SkeletonLoaders";

interface MatchStatItem {
  totalMatches: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
  totalXpGained: number;
}

interface RecentMatchItem {
  id: string;
  opponent: string;
  userScore: number;
  oppScore: number;
  result: string;
  xpGained: number;
  createdAt: string;
}

interface PvPLobbyProps {
  matchType: PvPMatchType;
  setMatchType: (type: PvPMatchType) => void;
  gameMode: PvPGameMode;
  setGameMode: (mode: PvPGameMode) => void;
  difficulty: PvPDifficulty;
  setDifficulty: (diff: PvPDifficulty) => void;
  onStartMatch: () => void;
  roomCodeInput: string;
  setRoomCodeInput: (code: string) => void;
  onJoinRoom: () => void;
  onCreateRoom: () => void;
  isRoomLoading: boolean;
  roomError: string | null;
  matchStats?: MatchStatItem;
  recentMatches?: RecentMatchItem[];
  isLoadingHistory?: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
}

const MODES: Array<{
  id: PvPGameMode;
  label: string;
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "quiz",
    label: "Trắc nghiệm nghĩa",
    desc: "Chọn nhanh nghĩa tiếng Việt chính xác (phím 1–4).",
    Icon: Brain,
  },
  {
    id: "spelling",
    label: "Ghép chữ chính tả",
    desc: "Sắp xếp các chữ cái xáo trộn hoặc gõ trực tiếp.",
    Icon: PenTool,
  },
  {
    id: "listening",
    label: "Nghe âm bắt từ",
    desc: "Nghe phát âm IPA và chọn đúng từ vựng tương ứng.",
    Icon: Headphones,
  },
];

const DIFFICULTIES: Array<{
  id: PvPDifficulty;
  label: string;
  detail: string;
}> = [
  { id: "easy", label: "Dễ", detail: "5 câu · 15 giây/câu" },
  { id: "medium", label: "Chuẩn", detail: "10 câu · 10 giây/câu" },
  { id: "hard", label: "Khó", detail: "15 câu · 7 giây/câu" },
];

export function PvPLobby({
  matchType,
  setMatchType,
  gameMode,
  setGameMode,
  difficulty,
  setDifficulty,
  onStartMatch,
  roomCodeInput,
  setRoomCodeInput,
  onJoinRoom,
  onCreateRoom,
  isRoomLoading,
  roomError,
  matchStats = {
    totalMatches: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    winRate: 0,
    totalXpGained: 0,
  },
  recentMatches = [],
  isLoadingHistory = false,
  soundEnabled = true,
  onToggleSound,
}: PvPLobbyProps) {
  return (
    <div className="w-full space-y-8">
      {/* 1. Open Editorial Arena Header + Combat Metrics */}
      <section
        aria-label="Tổng quan đấu trường PvP"
        className="pb-6 border-b border-slate-200/80 dark:border-slate-800 space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                Đấu trường đối kháng 1v1
              </p>
              {onToggleSound && (
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="sm:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-sub"
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-brand-text" />
                      <span>Âm thanh: Bật</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-muted-theme" />
                      <span>Âm thanh: Tắt</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-main">
              Thách đấu từ vựng &amp; Bứt phá XP
            </h1>
            <p className="text-sm text-sub max-w-2xl">
              So tài phản xạ từ vựng theo thời gian thực cùng bạn bè qua mã PIN hoặc đấu nhanh với đối thủ AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs tabular-nums shrink-0">
            <div>
              <span className="text-sub block">Thắng trận</span>
              <strong className="text-sm font-bold text-[#10b981] dark:text-emerald-400">
                +20–50 XP · +20 Vàng
              </strong>
            </div>
            <div className="h-7 w-px bg-theme hidden sm:block" />
            <div>
              <span className="text-sub block">Hòa trận</span>
              <strong className="text-sm font-bold text-amber-600 dark:text-amber-400">
                +10 XP · +10 Vàng
              </strong>
            </div>
          </div>
        </div>

        {/* Unboxed 4-Column Combat Stats Strip */}
        {isLoadingHistory ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 sm:gap-0 sm:divide-x divide-[var(--xp-border)] pt-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={i === 0 ? "sm:pr-6 space-y-2" : i === 3 ? "sm:pl-6 space-y-2" : "sm:px-6 space-y-2"}
              >
                <ShimmerBox className="h-3 w-20 rounded" />
                <ShimmerBox className="h-7 w-16 rounded-md" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 sm:gap-0 sm:divide-x divide-[var(--xp-border)] pt-2">
            <div className="sm:pr-6">
              <span className="text-xs font-medium text-sub block">
                Tỉ lệ thắng
              </span>
              <span className="text-2xl font-display font-bold text-[#10b981] dark:text-emerald-400 tabular-nums">
                {matchStats.winRate}%
              </span>
            </div>
            <div className="sm:px-6">
              <span className="text-xs font-medium text-sub block">
                Tổng số trận
              </span>
              <span className="text-2xl font-display font-bold text-main tabular-nums">
                {matchStats.totalMatches}
              </span>
            </div>
            <div className="sm:px-6">
              <span className="text-xs font-medium text-sub block">
                Số trận thắng
              </span>
              <span className="text-2xl font-display font-bold text-brand-text tabular-nums">
                {matchStats.wins}
              </span>
            </div>
            <div className="sm:pl-6">
              <span className="text-xs font-medium text-sub block">
                Tổng XP đấu trường
              </span>
              <span className="text-2xl font-display font-bold text-amber-500 tabular-nums">
                +{matchStats.totalXpGained} XP
              </span>
            </div>
          </div>
        )}
      </section>

      {/* 2. Balanced 12-Column Asymmetric Arena Workspace (Zero Empty Margins) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Setup Column (7/12) */}
        <div className="lg:col-span-7 space-y-7">
          {/* Underline Mode Switcher: Quick Match vs Room PIN */}
          <div
            role="tablist"
            aria-label="Hình thức ghép trận"
            className="flex items-center gap-6 border-b border-slate-200/80 dark:border-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={matchType === "quick"}
              onClick={() => setMatchType("quick")}
              className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                matchType === "quick"
                  ? "border-brand text-brand-text"
                  : "border-transparent text-sub hover:text-main"
              }`}
            >
              Ghép đấu nhanh (AI)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={matchType === "room"}
              onClick={() => setMatchType("room")}
              className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                matchType === "room"
                  ? "border-brand text-brand-text"
                  : "border-transparent text-sub hover:text-main"
              }`}
            >
              Phòng riêng 1v1 (Mã PIN)
            </button>
          </div>

          {/* 1. Game Mode Selection */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-sub">
              1. Chế độ thi đấu
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {MODES.map(({ id, label, desc, Icon }) => {
                const active = gameMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setGameMode(id)}
                    aria-pressed={active}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                      active
                        ? "border-brand bg-brand-tint ring-1 ring-[var(--color-primary-ring)]"
                        : "border-theme bg-surface hover:border-theme-strong"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 ${
                        active
                          ? "text-brand-text"
                          : "text-muted-theme"
                      }`}
                    />
                    <div className="font-bold text-sm text-main">
                      {label}
                    </div>
                    <p className="text-xs text-sub leading-relaxed">
                      {desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Difficulty Selection */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-sub">
              2. Cấp độ thử thách
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DIFFICULTIES.map((tier) => {
                const active = difficulty === tier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setDifficulty(tier.id)}
                    aria-pressed={active}
                    className={`py-3 px-4 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? "border-brand bg-brand-tint"
                        : "border-theme bg-surface hover:border-theme-strong"
                    }`}
                  >
                    <span
                      className={`block text-sm font-bold ${
                        active
                          ? "text-brand-text"
                          : "text-main"
                      }`}
                    >
                      {tier.label}
                    </span>
                    <span className="text-xs text-sub">
                      {tier.detail}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action or Room PIN Controls */}
          {matchType === "quick" ? (
            <div className="pt-2">
              <button
                type="button"
                onClick={onStartMatch}
                className="w-full sm:w-auto h-11 px-7 bg-brand hover:bg-brand-hover text-white font-semibold text-sm rounded-xl inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Swords className="w-4 h-4" />
                <span>Tìm trận đấu ngay</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
              {roomError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{roomError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-sub block">
                    Tạo phòng mới
                  </span>
                  <button
                    type="button"
                    onClick={onCreateRoom}
                    disabled={isRoomLoading}
                    className="w-full h-11 px-4 rounded-xl border border-brand-subtle bg-brand-tint hover:opacity-90 text-brand-text font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Users className="w-4 h-4" />
                    <span>{isRoomLoading ? "Đang tạo phòng..." : "Sinh mã PIN phòng 1v1"}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="pvp-room-pin"
                    className="text-xs font-semibold text-sub block"
                  >
                    Tham gia bằng mã PIN (5 số)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="pvp-room-pin"
                      type="text"
                      placeholder="VD: 48291"
                      maxLength={6}
                      value={roomCodeInput}
                      onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                      className="flex-1 min-w-0 h-11 bg-surface-input border border-theme rounded-xl px-3.5 text-base sm:text-sm font-mono font-bold text-main text-center uppercase tracking-widest focus:outline-none focus:border-brand focus:ring-3 focus:ring-[var(--color-primary-ring)]"
                    />
                    <button
                      type="button"
                      onClick={onJoinRoom}
                      disabled={!roomCodeInput.trim() || isRoomLoading}
                      className="h-11 px-5 bg-brand hover:bg-brand-hover text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      Vào phòng
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Match History Column (5/12) */}
        <section
          aria-label="Lịch sử đấu trường gần đây"
          className="lg:col-span-5 lg:border-l lg:border-theme lg:pl-8 space-y-4"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-bold text-main">
              Lịch sử trận đấu gần đây
            </h2>
            <span className="text-xs text-sub">
              10 trận gần nhất
            </span>
          </div>

          {isLoadingHistory ? (
            <div className="divide-y divide-[var(--xp-border)] border-y border-theme">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShimmerBox className="h-5 w-14 rounded-md shrink-0" />
                    <ShimmerBox className="h-4 w-28 rounded" />
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <ShimmerBox className="h-3.5 w-12 rounded" />
                    <ShimmerBox className="h-3 w-10 rounded hidden sm:block" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentMatches.length === 0 ? (
            <p className="py-4 text-xs sm:text-sm text-sub border-t border-theme">
              Chưa có trận đấu nào được ghi nhận. Bắt đầu trận đấu đầu tiên để lưu lịch sử đối kháng.
            </p>
          ) : (
            <div className="divide-y divide-[var(--xp-border)] border-y border-theme">
              {recentMatches.slice(0, 8).map((match) => {
                const isWin = match.result === "WIN";
                const isDraw = match.result === "DRAW";
                return (
                  <div
                    key={match.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded-md font-semibold shrink-0 ${
                          isWin
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : isDraw
                            ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                            : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        }`}
                      >
                        {isWin ? "Thắng" : isDraw ? "Hòa" : "Thua"}
                      </span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        vs {match.opponent}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 tabular-nums">
                      <span className="font-mono font-bold text-slate-600 dark:text-slate-400">
                        {match.userScore} – {match.oppScore}
                      </span>
                      <span className="font-semibold text-[#10b981] dark:text-emerald-400">
                        +{match.xpGained} XP
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
