"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Globe,
  Briefcase,
  GraduationCap,
  Bookmark,
  RefreshCw,
  ChevronDown,
  Check,
} from "lucide-react";
import { useVocabularyStore } from "@/stores/vocabularyStore";
import { VocabDeckType } from "../../types";

export interface GameDeckSelectorProps {
  currentDeck: VocabDeckType;
  onSelectDeck: (deck: VocabDeckType) => void;
  poolCount?: number;
}

export function GameDeckSelector({
  currentDeck,
  onSelectDeck,
}: GameDeckSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const learned = useVocabularyStore((s) => s.learned);

  const bookmarkedCount = learned.filter((w) => w.isFavorite).length;
  const weakCount = learned.filter(
    (w) => (w.proficiency || (w as any).masteryLevel || 0) <= 2
  ).length;

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const decks = [
    {
      id: "all" as VocabDeckType,
      label: "Tất cả từ vựng",
      subtitle: "Tổng hợp phong phú A1 – C1",
      icon: Globe,
      badge: "Mặc định",
    },
    {
      id: "toeic" as VocabDeckType,
      label: "Mục tiêu TOEIC",
      subtitle: "Giao tiếp công sở & kinh doanh",
      icon: Briefcase,
      badge: "TOEIC 650+",
    },
    {
      id: "ielts" as VocabDeckType,
      label: "Học thuật IELTS",
      subtitle: "Từ vựng Academic B2 – C1",
      icon: GraduationCap,
      badge: "IELTS 6.5+",
    },
    {
      id: "bookmarks" as VocabDeckType,
      label: "Sổ tay yêu thích",
      subtitle: `${bookmarkedCount} từ đã đánh dấu sao`,
      icon: Bookmark,
      badge: `${bookmarkedCount} từ`,
    },
    {
      id: "weak" as VocabDeckType,
      label: "Từ hay quên cần ôn",
      subtitle: `${weakCount} từ độ thuần thục thấp`,
      icon: RefreshCw,
      badge: `${weakCount} từ`,
    },
  ];

  const activeDeckObj = decks.find((d) => d.id === currentDeck) || decks[0];
  const ActiveIcon = activeDeckObj.icon;

  return (
    <div ref={containerRef} className="relative z-30 inline-block text-left select-none">
      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
        <span
          id="game-deck-label"
          className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500"
        >
          Kho từ
        </span>

        <button
          type="button"
          onClick={() => setIsOpen((o) => !o)}
          aria-labelledby="game-deck-label"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className="h-10 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0059bb]/60 transition-colors cursor-pointer flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
        >
          <ActiveIcon className="w-3.5 h-3.5 text-[#0059bb] shrink-0" />
          <span className="truncate max-w-[160px]">{activeDeckObj.label}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Danh sách kho từ vựng"
          className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg z-50 p-1.5 space-y-0.5"
        >
          <div className="px-2.5 py-2 border-b border-slate-100 dark:border-slate-800/80 mb-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Chọn bộ từ đưa vào mini game
            </span>
          </div>

          {decks.map((deck) => {
            const Icon = deck.icon;
            const isSelected = deck.id === currentDeck;

            return (
              <button
                key={deck.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onSelectDeck(deck.id);
                  setIsOpen(false);
                }}
                className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#0059bb]/8 dark:bg-[#0059bb]/20 text-[#0059bb] dark:text-sky-300"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isSelected ? "text-[#0059bb]" : "text-slate-400"
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{deck.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {deck.subtitle}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-medium text-slate-400">
                    {deck.badge}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#0059bb]" />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
