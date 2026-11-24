"use client";

import React, { useEffect, useState } from "react";
import { VocabDeckType } from "../../types";
import { GameDeckSelector } from "../shared/GameDeckSelector";
import {
  GAME_RECORD_UPDATED_EVENT,
  getAllBestRecords,
  GameRecordData,
} from "../../utils/gameRecords";

export interface GameHeroBannerProps {
  selectedDeck: VocabDeckType;
  onSelectDeck: (deck: VocabDeckType) => void;
  activePoolCount: number;
}

const DECK_LABELS: Record<VocabDeckType, string> = {
  all: "Tất cả từ vựng",
  toeic: "Mục tiêu TOEIC",
  ielts: "Học thuật IELTS",
  bookmarks: "Sổ tay yêu thích",
  weak: "Từ hay quên",
};

export function GameHeroBanner({
  selectedDeck,
  onSelectDeck,
  activePoolCount,
}: GameHeroBannerProps) {
  const [records, setRecords] = useState<Record<string, GameRecordData>>({});

  useEffect(() => {
    const sync = () => setRecords(getAllBestRecords());
    sync();
    window.addEventListener(GAME_RECORD_UPDATED_EVENT, sync);
    window.addEventListener("focus", sync);
    return () => {
      window.removeEventListener(GAME_RECORD_UPDATED_EVENT, sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const bestScorePeak = Object.values(records).reduce(
    (max, item) => Math.max(max, item?.bestScore || 0),
    0
  );

  return (
    <section aria-label="Tổng quan Mini Games" className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0059bb]">
            Phòng luyện phản xạ từ vựng
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white tracking-tight">
            Mini Games &amp; Thử thách tương tác
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            Ôn tập từ vựng qua phản xạ tốc độ, giải mã chính tả, nghe phát âm và ghi nhớ hình ảnh từ chính kho từ bạn đang học.
          </p>
        </div>

        <div className="shrink-0">
          <GameDeckSelector
            currentDeck={selectedDeck}
            onSelectDeck={onSelectDeck}
            poolCount={activePoolCount}
          />
        </div>
      </div>

      {/* Hairline Editorial Summary Metrics */}
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200/80 dark:border-slate-800">
        <div>
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Kho từ đang nạp
          </dt>
          <dd className="mt-0.5 text-lg sm:text-xl font-bold font-display text-slate-900 dark:text-white truncate">
            {DECK_LABELS[selectedDeck] || "Tất cả từ vựng"}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Từ vựng khả dụng
          </dt>
          <dd className="mt-0.5 text-lg sm:text-xl font-bold font-display text-[#0059bb] tabular-nums">
            {activePoolCount} từ
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Kỷ lục cá nhân cao nhất
          </dt>
          <dd className="mt-0.5 text-lg sm:text-xl font-bold font-display text-emerald-600 dark:text-emerald-400 tabular-nums">
            {bestScorePeak > 0 ? `${bestScorePeak} điểm` : "Chưa có"}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Thưởng chuẩn mỗi ván
          </dt>
          <dd className="mt-0.5 text-lg sm:text-xl font-bold font-display text-amber-500 tabular-nums">
            +10–60 XP · +15 Vàng
          </dd>
        </div>
      </dl>
    </section>
  );
}
