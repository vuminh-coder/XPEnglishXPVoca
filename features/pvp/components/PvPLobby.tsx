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
                  className="sm:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-[#0059bb]" />
                      <span>Âm thanh: Bật</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                      <span>Âm thanh: Tắt</span>
                    </>
                  )}
                </button>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
              Thách đấu từ vựng &amp; Bứt phá XP
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
              So tài phản xạ từ vựng theo thời gian thực cùng bạn bè qua mã PIN hoặc đấu nhanh với đối thủ AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs tabular-nums shrink-0">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Thắng trận</span>
              <strong className="text-sm font-bold text-[#10b981] dark:text-emerald-400">
                +20–50 XP · +20 Vàng
              </strong>
            </div>
            <div className="h-7 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Hòa trận</span>
              <strong className="text-sm font-bold text-amber-600 dark:text-amber-400">
                +10 XP · +10 Vàng
              </strong>
            </div>
          </div>
        </div>

        {/* Unboxed 4-Column Combat Stats Strip */}
        {isLoadingHistory ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 rounded-lg bg-slate-100 dark:bg-slate-800/60" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 sm:gap-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800 pt-2">
            <div className="sm:pr-6">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                Tỉ lệ thắng
              </span>
              <span className="text-2xl font-display font-bold text-[#10b981] dark:text-emerald-400 tabular-nums">
                {matchStats.winRate}%
              </span>
            </div>
            <div className="sm:px-6">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                Tổng số trận
              </span>
              <span className="text-2xl font-display font-bold text-slate-900 dark:text-white tabular-nums">
                {matchStats.totalMatches}
              </span>
            </div>
            <div className="sm:px-6">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                Số trận thắng
              </span>
              <span className="text-2xl font-display font-bold text-[#0059bb] dark:text-sky-400 tabular-nums">
                {matchStats.wins}
              </span>
            </div>
            <div className="sm:pl-6">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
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
                  ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400"
                  : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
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
                  ? "border-[#0059bb] text-[#0059bb] dark:border-sky-400 dark:text-sky-400"
                  : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Phòng riêng 1v1 (Mã PIN)
            </button>
          </div>

          {/* 1. Game Mode Selection */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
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
                        ? "border-[#0059bb] bg-[#0059bb]/[0.04] dark:border-sky-400 dark:bg-sky-950/30 ring-1 ring-[#0059bb]/30"
                        : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 ${
                        active
                          ? "text-[#0059bb] dark:text-sky-400"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    />
                    <div className="font-bold text-sm text-slate-900 dark:text-white">
                      {label}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Difficulty Selection */}
          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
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
                        ? "border-[#0059bb] bg-[#0059bb]/[0.04] dark:border-sky-400 dark:bg-sky-950/30"
                        : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                    }`}
                  >
                    <span
                      className={`block text-sm font-bold ${
                        active
                          ? "text-[#0059bb] dark:text-sky-400"
                          : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {tier.label}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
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
                className="w-full sm:w-auto h-11 px-7 bg-[#0059bb] hover:bg-[#004a9f] text-white font-semibold text-sm rounded-xl inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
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
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Tạo phòng mới
                  </span>
                  <button
                    type="button"
                    onClick={onCreateRoom}
                    disabled={isRoomLoading}
                    className="w-full h-11 px-4 rounded-xl border border-[#0059bb]/30 bg-[#0059bb]/[0.06] hover:bg-[#0059bb]/12 text-[#0059bb] dark:text-sky-400 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Users className="w-4 h-4" />
                    <span>{isRoomLoading ? "Đang tạo phòng..." : "Sinh mã PIN phòng 1v1"}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="pvp-room-pin"
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300 block"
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
                      className="flex-1 h-11 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 text-sm font-mono font-bold text-center uppercase tracking-widest focus:outline-none focus:border-[#0059bb] focus:ring-3 focus:ring-[#0059bb]/15"
                    />
                    <button
                      type="button"
                      onClick={onJoinRoom}
                      disabled={!roomCodeInput.trim() || isRoomLoading}
                      className="h-11 px-5 bg-[#0059bb] hover:bg-[#004a9f] text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer disabled:opacity-50 shrink-0"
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
          className="lg:col-span-5 lg:border-l lg:border-slate-200/80 lg:dark:border-slate-800 lg:pl-8 space-y-4"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Lịch sử trận đấu gần đây
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              10 trận gần nhất
            </span>
          </div>

          {isLoadingHistory ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 rounded bg-slate-100 dark:bg-slate-800/60" />
              ))}
            </div>
          ) : recentMatches.length === 0 ? (
            <p className="py-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400 border-t border-slate-200/80 dark:border-slate-800">
              Chưa có trận đấu nào được ghi nhận. Bắt đầu trận đấu đầu tiên để lưu lịch sử đối kháng.
            </p>
          ) : (
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800 border-y border-slate-200/80 dark:border-slate-800">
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
