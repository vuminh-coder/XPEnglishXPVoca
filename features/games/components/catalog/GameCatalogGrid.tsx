"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Shuffle,
  Flame,
  Layers,
  Grid3X3,
  Puzzle,
  Image as ImageIcon,
  Headphones,
  Swords,
  Sparkles,
  ArrowRight,
  Search,
  X,
} from "lucide-react";
import { GameMode, VocabDeckType } from "../../types";
import {
  GAME_RECORD_UPDATED_EVENT,
  GameRecordData,
  getAllBestRecords,
} from "../../utils/gameRecords";

export interface GameCatalogGridProps {
  onSelectGame: (mode: GameMode) => void;
  selectedDeck?: VocabDeckType;
  onSelectDeck?: (deck: VocabDeckType) => void;
  activePoolCount?: number;
}

type FilterCategory = "all" | "speed" | "media" | "memory";

interface GameCatalogItem {
  id: string;
  mode?: GameMode;
  href?: string;
  actionType?: "random_game";
  category: Exclude<FilterCategory, "all">;
  title: string;
  subtitle: string;
  description: string;
  meta: string;
  rewardText: string;
  icon: React.ElementType;
  accentClass: string;
}

const CATALOG_GAMES: GameCatalogItem[] = [
  {
    id: "scramble",
    mode: "scramble",
    category: "speed",
    title: "Word Scramble",
    subtitle: "Giải mã chữ cái & chính tả",
    description: "Sắp xếp các ký tự đảo lộn thành từ đúng trong 30 giây mỗi lượt, hỗ trợ gõ phím trực tiếp.",
    meta: "8 lượt · 30s/từ",
    rewardText: "+15–45 XP",
    icon: Shuffle,
    accentClass: "bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-sky-400",
  },
  {
    id: "blitz",
    mode: "blitz",
    category: "speed",
    title: "Speed Blitz",
    subtitle: "Phản xạ nghĩa từ 60 giây",
    description: "Chạy đua tốc độ chọn nhanh nghĩa tiếng Việt chính xác bằng phím 1–4 để nhân điểm Combo.",
    meta: "60 giây tăng tốc",
    rewardText: "+20–60 XP",
    icon: Flame,
    accentClass: "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400",
  },
  {
    id: "memory",
    mode: "memory",
    category: "memory",
    title: "Memory Match",
    subtitle: "Lật cặp thẻ Từ – Nghĩa",
    description: "Ghi nhớ vị trí và ghép đôi chính xác cặp từ tiếng Anh với nghĩa tiếng Việt theo 3 cấp độ.",
    meta: "4 / 6 / 8 cặp",
    rewardText: "+20–50 XP",
    icon: Layers,
    accentClass: "bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-sky-400",
  },
  {
    id: "wordle",
    mode: "wordle",
    category: "memory",
    title: "Wordle English",
    subtitle: "Đoán từ 5 chữ cái trong 6 lượt",
    description: "Suy luận từ vựng bí mật theo dấu hiệu màu sắc vị trí chữ cái và mở khóa gợi ý nghĩa.",
    meta: "6 lượt suy luận",
    rewardText: "+25–50 XP",
    icon: Grid3X3,
    accentClass: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "sentence",
    mode: "sentence",
    category: "memory",
    title: "Sentence Builder",
    subtitle: "Ghép câu chuẩn ngữ pháp",
    description: "Lắp ghép các mảnh từ ngữ cảnh thành câu hoàn chỉnh chuẩn trật tự và nghe đọc lại cả câu.",
    meta: "5 câu ngữ cảnh",
    rewardText: "+25–50 XP",
    icon: Puzzle,
    accentClass: "bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400",
  },
  {
    id: "picture",
    mode: "picture",
    category: "media",
    title: "PictoWord Match",
    subtitle: "Đoán từ qua hình ảnh trực quan",
    description: "Liên kết trực tiếp hình ảnh minh họa với từ vựng tiếng Anh giúp ghi nhớ dài hạn tự nhiên.",
    meta: "8 ảnh · 25s/câu",
    rewardText: "+20–55 XP",
    icon: ImageIcon,
    accentClass: "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "audio",
    mode: "audio",
    category: "media",
    title: "Audio Ear Challenge",
    subtitle: "Nghe phát âm bản xứ IPA",
    description: "Luyện tai nghe phân biệt âm đọc tiếng Anh kèm phiên âm IPA và tốc độ chậm khi cần.",
    meta: "8 câu nghe · 25s",
    rewardText: "+20–55 XP",
    icon: Headphones,
    accentClass: "bg-blue-50 dark:bg-blue-950/40 text-[#0059bb] dark:text-sky-400",
  },
  {
    id: "pvp",
    href: "/study/pvp",
    category: "speed",
    title: "Đấu trường 1v1 PvP",
    subtitle: "So tài từ vựng thời gian thực",
    description: "Tạo phòng mã PIN 5 số đấu trực tiếp cùng bạn bè hoặc ghép nhanh với đối thủ AI.",
    meta: "Live PIN 1v1",
    rewardText: "+20–50 XP · +20 Vàng",
    icon: Swords,
    accentClass: "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400",
  },
  {
    id: "daily_quest",
    actionType: "random_game",
    category: "memory",
    title: "Thử thách ngẫu nhiên",
    subtitle: "Chọn nhanh 1 game bất kỳ",
    description: "Hệ thống chọn ngẫu nhiên một trò chơi từ 7 chế độ luyện từ vựng để đổi gió và giữ nhịp học.",
    meta: "Ngẫu nhiên 7 chế độ",
    rewardText: "+15–60 XP",
    icon: Sparkles,
    accentClass: "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400",
  },
];

const CATEGORY_TABS: { id: FilterCategory; label: string }[] = [
  { id: "all", label: `Tất cả (${CATALOG_GAMES.length})` },
  { id: "speed", label: "Phản xạ & Tốc độ" },
  { id: "media", label: "Hình ảnh & Âm thanh" },
  { id: "memory", label: "Trí nhớ & Cấu trúc" },
];

const PLAYABLE_RANDOM_MODES: GameMode[] = [
  "scramble",
  "blitz",
  "memory",
  "wordle",
  "sentence",
  "picture",
  "audio",
];

function pickRandomPlayableMode(): GameMode {
  return PLAYABLE_RANDOM_MODES[Math.floor(Math.random() * PLAYABLE_RANDOM_MODES.length)];
}

export function GameCatalogGrid({ onSelectGame }: GameCatalogGridProps) {
  const [filter, setFilter] = useState<FilterCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [bestRecords, setBestRecords] = useState<Record<string, GameRecordData>>({});

  useEffect(() => {
    const syncRecords = () => setBestRecords(getAllBestRecords());
    syncRecords();
    window.addEventListener(GAME_RECORD_UPDATED_EVENT, syncRecords);
    window.addEventListener("focus", syncRecords);
    return () => {
      window.removeEventListener(GAME_RECORD_UPDATED_EVENT, syncRecords);
      window.removeEventListener("focus", syncRecords);
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredGames = CATALOG_GAMES.filter((game) => {
    const matchesCategory = filter === "all" || game.category === filter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      game.title.toLowerCase().includes(normalizedQuery) ||
      game.subtitle.toLowerCase().includes(normalizedQuery) ||
      game.description.toLowerCase().includes(normalizedQuery)
    );
  });

  const handleLaunch = (game: GameCatalogItem) => {
    if (game.actionType === "random_game") {
      onSelectGame(pickRandomPlayableMode());
      return;
    }
    if (game.mode) {
      onSelectGame(game.mode);
    }
  };

  return (
    <section aria-label="Danh mục Mini Games" className="space-y-5">
      {/* Unboxed Editorial Controls Bar: Underline Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800">
        <div
          role="tablist"
          aria-label="Phân loại trò chơi"
          className="flex items-center gap-5 overflow-x-auto no-scrollbar -mb-px"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(tab.id)}
                className={`py-2.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "border-[#0059bb] text-[#0059bb]"
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="pb-2.5 md:pb-2 w-full md:w-72 relative shrink-0">
          <label htmlFor="games-search-input" className="sr-only">
            Tìm trò chơi theo tên hoặc kỹ năng
          </label>
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="games-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm trò chơi, chính tả, nghe..."
            className="w-full h-9 pl-9 pr-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Balanced 3-Column Editorial Grid */}
      {filteredGames.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Không tìm thấy trò chơi phù hợp với từ khóa &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setSearchQuery("");
            }}
            className="h-9 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0059bb] cursor-pointer"
          >
            Xem lại toàn bộ trò chơi
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {filteredGames.map((game) => {
            const Icon = game.icon;
            const record = bestRecords[game.id];
            const rightMeta =
              record && record.bestScore > 0 ? `Kỷ lục: ${record.bestScore}đ` : game.meta;

            const cardBody = (
              <>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${game.accentClass}`}
                    >
                      <Icon className="w-5 h-5 stroke-[2]" />
                    </div>
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        record && record.bestScore > 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {rightMeta}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h2 className="text-base font-bold font-display text-slate-900 dark:text-white group-hover:text-[#0059bb] transition-colors">
                      {game.title}
                    </h2>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {game.subtitle}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 pt-0.5">
                      {game.description}
                    </p>
                  </div>
                </div>

                <div className="pt-3 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                    {game.rewardText}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0059bb] group-hover:translate-x-0.5 transition-transform">
                    <span>{game.href ? "Vào đấu trường" : "Chơi ngay"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </>
            );

            const baseClass =
              "group text-left w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-[#0059bb]/60 dark:hover:border-sky-500/60 p-5 flex flex-col justify-between transition-colors cursor-pointer";

            if (game.href) {
              return (
                <Link key={game.id} href={game.href} className={baseClass}>
                  {cardBody}
                </Link>
              );
            }

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => handleLaunch(game)}
                className={baseClass}
              >
                {cardBody}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
