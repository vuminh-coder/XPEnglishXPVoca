"use client";
import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Link as LinkIcon,
  X,
  Plus,
  HelpCircle,
  ChevronDown,
  MessageSquare,
  Briefcase,
  Sparkles,
  Film,
  Newspaper,
  GraduationCap,
  Layers,
  Check,
  Search,
} from "lucide-react";
import { YouTubeVideoItem } from "@/stores/videoStore";

interface CategoryOption {
  value: YouTubeVideoItem["category"];
  labelVn: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

const CATEGORY_OPTIONS: CategoryOption[] = [
  {
    value: "Communication",
    labelVn: "Giao tiếp",
    labelEn: "Communication",
    icon: MessageSquare,
    color: "text-brand-text",
  },
  {
    value: "Business",
    labelVn: "Kinh doanh",
    labelEn: "Business",
    icon: Briefcase,
    color: "text-amber-600 dark:text-amber-400",
  },
  {
    value: "TED Talks",
    labelVn: "TED Talks",
    labelEn: "Tư duy & Thuyết trình",
    icon: Sparkles,
    color: "text-purple-600 dark:text-purple-400",
  },
  {
    value: "Movies",
    labelVn: "Phim ảnh",
    labelEn: "Movies & Cinema",
    icon: Film,
    color: "text-rose-600 dark:text-rose-400",
  },
  {
    value: "News",
    labelVn: "Tin tức",
    labelEn: "News & Thời sự",
    icon: Newspaper,
    color: "text-emerald-600 dark:text-emerald-400",
  },
  {
    value: "IELTS/TOEIC",
    labelVn: "IELTS / TOEIC",
    labelEn: "Academic & Exam Prep",
    icon: GraduationCap,
    color: "text-indigo-600 dark:text-indigo-400",
  },
  {
    value: "General",
    labelVn: "Tổng hợp",
    labelEn: "Đời sống & Kiến thức",
    icon: Layers,
    color: "text-slate-600 dark:text-slate-400",
  },
];

function removeVietnameseAccents(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

export interface YouTubeImportDeckProps {
  youtubeInput: string;
  setYoutubeInput: (val: string) => void;
  importCategory: YouTubeVideoItem["category"];
  setImportCategory: (val: YouTubeVideoItem["category"]) => void;
  importLevel: YouTubeVideoItem["level"];
  setImportLevel: (val: YouTubeVideoItem["level"]) => void;
  isImporting: boolean;
  importError: string | null;
  setImportError: (err: string | null) => void;
  onImport: (e: React.FormEvent) => void;
  hasActiveVideo?: boolean;
  onOpenXpSubModal?: () => void;
  onRescueShellImport?: () => void;
}

/**
 * Unboxed editorial YouTube import toolbar: single bordered URL box, hairline category/level controls, single Primary CTA.
 */
export function YouTubeImportDeck({
  youtubeInput,
  setYoutubeInput,
  importCategory,
  setImportCategory,
  importLevel,
  setImportLevel,
  isImporting,
  importError,
  setImportError,
  onImport,
  hasActiveVideo,
  onRescueShellImport,
}: YouTubeImportDeckProps) {
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [highlightedCategoryIdx, setHighlightedCategoryIdx] = useState(0);
  const categoryComboboxRef = useRef<HTMLDivElement>(null);
  const categorySearchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isImporting) {
      setIsMobileExpanded(true);
    }
  }, [isImporting]);

  useEffect(() => {
    const handleOpen = () => setIsMobileExpanded(true);
    window.addEventListener("open-youtube-import", handleOpen);
    return () => window.removeEventListener("open-youtube-import", handleOpen);
  }, []);

  const selectedOption = useMemo(() => {
    return (
      CATEGORY_OPTIONS.find((opt) => opt.value === importCategory) ||
      CATEGORY_OPTIONS[0]
    );
  }, [importCategory]);

  const filteredCategories = useMemo(() => {
    if (!categorySearch.trim()) return CATEGORY_OPTIONS;
    const q = removeVietnameseAccents(categorySearch.trim());
    return CATEGORY_OPTIONS.filter((opt) => {
      const vn = removeVietnameseAccents(opt.labelVn);
      const en = opt.labelEn.toLowerCase();
      const val = opt.value.toLowerCase();
      return vn.includes(q) || en.includes(q) || val.includes(q);
    });
  }, [categorySearch]);

  const handleOpenCombobox = () => {
    setIsCategoryOpen(true);
    setCategorySearch("");
    setHighlightedCategoryIdx(0);
    setTimeout(() => {
      categorySearchInputRef.current?.focus();
    }, 15);
  };

  const handleCloseCombobox = () => {
    setIsCategoryOpen(false);
    setCategorySearch("");
  };

  const handleSelectCategory = (val: YouTubeVideoItem["category"]) => {
    setImportCategory(val);
    handleCloseCombobox();
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        categoryComboboxRef.current &&
        !categoryComboboxRef.current.contains(e.target as Node)
      ) {
        handleCloseCombobox();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCategoryKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedCategoryIdx((prev) =>
        prev < filteredCategories.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedCategoryIdx((prev) =>
        prev > 0 ? prev - 1 : filteredCategories.length - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredCategories[highlightedCategoryIdx]) {
        handleSelectCategory(filteredCategories[highlightedCategoryIdx].value);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleCloseCombobox();
    }
  };

  return (
    <div className="space-y-2">
      {hasActiveVideo && !isMobileExpanded && (
        <div className="md:hidden">
          <button
            type="button"
            onClick={() => setIsMobileExpanded(true)}
            className="w-full min-h-[2.5rem] px-3.5 py-2 rounded-full border border-theme bg-surface-input/70 hover:bg-surface flex items-center justify-between text-xs font-semibold text-sub hover:text-brand-text transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 text-brand-text">
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Nhập video YouTube khác</span>
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-theme" />
          </button>
        </div>
      )}

      <div
        className={`${
          hasActiveVideo && !isMobileExpanded ? "hidden md:block " : ""
        }pb-3.5 border-b border-theme space-y-2`}
      >
        <form onSubmit={onImport} className="space-y-2">
          <div className="flex items-center justify-between gap-2 md:hidden">
            <span className="text-xs font-bold text-main flex items-center gap-1.5 font-display">
              <LinkIcon className="w-3.5 h-3.5 text-brand-text" />
              <span>Nhập video YouTube mới</span>
            </span>
            {hasActiveVideo && (
              <button
                type="button"
                onClick={() => setIsMobileExpanded(false)}
                className="text-xs text-sub hover:text-main font-semibold py-1 px-3 rounded-full hover:bg-surface-hover cursor-pointer transition-colors"
              >
                Thu gọn
              </button>
            )}
          </div>

          <div className="flex flex-col xl:flex-row xl:items-center gap-2.5 xl:gap-4">
            {/* Single Bordered URL Input */}
            <div className="flex-1 min-w-0">
              <label htmlFor="youtube-url-input" className="sr-only">
                Đường dẫn video YouTube cần học
              </label>
              <div className="relative flex-1 min-w-0">
                <LinkIcon className="w-3.5 h-3.5 text-brand-text absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="youtube-url-input"
                  type="text"
                  inputMode="url"
                  value={youtubeInput}
                  onChange={(e) => {
                    setYoutubeInput(e.target.value);
                    setImportError(null);
                  }}
                  placeholder="Dán link YouTube để tạo bài học (youtube.com/watch?v=...)"
                  className="w-full h-10 pl-10 pr-10 rounded-full bg-surface-input border border-theme text-main text-xs sm:text-[0.8125rem] font-medium focus:bg-surface focus:border-brand focus:outline-hidden transition-colors placeholder:text-muted-theme"
                />
                {youtubeInput && (
                  <button
                    type="button"
                    onClick={() => setYoutubeInput("")}
                    aria-label="Xóa đường dẫn"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full inline-flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Unboxed Inline Category + Inline Difficulty + Single Primary Submit CTA */}
            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between xl:justify-end gap-3 shrink-0">
              {/* Unboxed Category Picker Trigger + Searchable Combobox Popover */}
              <div ref={categoryComboboxRef} className="relative flex items-center gap-1.5">
                <span className="text-xs font-medium text-muted-theme">
                  Chủ đề:
                </span>
                <button
                  type="button"
                  onClick={() =>
                    isCategoryOpen ? handleCloseCombobox() : handleOpenCombobox()
                  }
                  aria-haspopup="listbox"
                  aria-expanded={isCategoryOpen}
                  aria-label={`Chọn chủ đề video, hiện tại là ${selectedOption.labelVn}`}
                  className="h-9 px-3 rounded-full bg-surface-input/70 hover:bg-surface-hover border border-theme inline-flex items-center gap-1.5 text-xs font-semibold text-main hover:text-brand-text transition-colors cursor-pointer"
                >
                  <selectedOption.icon className={`w-3.5 h-3.5 shrink-0 ${selectedOption.color}`} />
                  <span className="whitespace-nowrap">{selectedOption.labelVn}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-muted-theme transition-transform duration-150 ${
                      isCategoryOpen ? "rotate-180 text-brand-text" : ""
                    }`}
                  />
                </button>

                {isCategoryOpen && (
                  <div
                    className="fixed inset-0 z-30"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCloseCombobox();
                    }}
                  />
                )}

                {isCategoryOpen && (
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-60 bg-surface border border-theme rounded-2xl shadow-lg p-2 z-40 space-y-1.5">
                    <div className="relative">
                      <label htmlFor="import-category-input" className="sr-only">
                        Tìm chủ đề video
                      </label>
                      <Search className="w-3.5 h-3.5 text-muted-theme absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={categorySearchInputRef}
                        id="import-category-input"
                        type="text"
                        value={categorySearch}
                        onChange={(e) => {
                          setCategorySearch(e.target.value);
                          setHighlightedCategoryIdx(0);
                        }}
                        onKeyDown={handleCategoryKeyDown}
                        placeholder="Tìm chủ đề..."
                        className="w-full h-9 pl-8 pr-8 rounded-full border border-theme bg-surface-input focus:bg-surface text-xs font-medium text-main placeholder:text-muted-theme focus:outline-none focus:border-brand transition-colors"
                      />
                      {categorySearch && (
                        <button
                          type="button"
                          onClick={() => setCategorySearch("")}
                          aria-label="Xóa từ khóa tìm chủ đề"
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full inline-flex items-center justify-center text-muted-theme hover:text-main hover:bg-surface-hover cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="max-h-60 overflow-y-auto divide-y divide-[var(--xp-border)]">
                      {filteredCategories.length > 0 ? (
                        filteredCategories.map((opt, idx) => {
                          const isSelected = opt.value === importCategory;
                          const isHighlighted = idx === highlightedCategoryIdx;
                          const IconComp = opt.icon;

                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onMouseEnter={() => setHighlightedCategoryIdx(idx)}
                              onClick={() => handleSelectCategory(opt.value)}
                              className={`w-full text-left px-2.5 py-2 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                                isHighlighted
                                  ? "bg-surface-hover text-main"
                                  : "text-sub"
                              } ${isSelected ? "font-bold text-brand-text" : ""}`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <IconComp className={`w-3.5 h-3.5 shrink-0 ${opt.color}`} />
                                <span className="truncate font-semibold">{opt.labelVn}</span>
                              </div>

                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-brand-text shrink-0 stroke-[2.5]" />
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <div className="py-4 text-center text-xs text-muted-theme">
                          Không tìm thấy chủ đề phù hợp
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <span className="hidden sm:inline-block h-4 w-px bg-[var(--xp-border)]" aria-hidden="true" />

              {/* Unboxed Inline Difficulty Switcher (Rule 14) */}
              <div
                role="group"
                aria-label="Mức độ bài học"
                className="inline-flex items-center gap-1.5"
              >
                {[
                  { id: "Easy" as const, label: "Dễ", activeColor: "text-emerald-600 dark:text-emerald-400 border-emerald-500" },
                  { id: "Medium" as const, label: "TB", fullLabel: "Trung bình", activeColor: "text-brand-text border-brand" },
                  { id: "Hard" as const, label: "Khó", activeColor: "text-amber-600 dark:text-amber-400 border-amber-500" },
                ].map((lvl) => {
                  const isActive = importLevel === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      title={lvl.fullLabel || lvl.label}
                      aria-pressed={isActive}
                      onClick={() => setImportLevel(lvl.id)}
                      className={`min-h-[2.25rem] sm:min-h-0 px-1.5 py-1 text-xs transition-colors cursor-pointer border-b-2 ${
                        isActive
                          ? `font-bold ${lvl.activeColor}`
                          : "font-medium border-transparent text-sub hover:text-main"
                      }`}
                    >
                      {lvl.label}
                    </button>
                  );
                })}
              </div>

              {/* Single Primary CTA */}
              <button
                type="submit"
                disabled={isImporting || !youtubeInput.trim()}
                className="w-full sm:w-auto h-10 px-5 rounded-full bg-brand hover:bg-brand-hover text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {isImporting ? (
                  <>
                    <span className="w-3 h-3 rounded-full bg-[var(--color-primary-contrast)]/80 animate-pulse shrink-0" />
                    <span>Đang tải...</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Nhập Video</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Skeleton Loading Preview during YouTube caption extraction (Rule 1) */}
        {isImporting && (
          <div
            role="status"
            aria-label="Đang kết nối YouTube và trích xuất phụ đề song ngữ"
            className="py-2.5 pl-3 border-l-2 border-brand space-y-2 select-none"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="h-3.5 w-64 max-w-full rounded-md bg-brand/20 animate-pulse" />
              <div className="h-3 w-20 rounded bg-surface-hover animate-pulse shrink-0" />
            </div>
            <div className="space-y-1.5">
              <div className="h-3 w-full max-w-xl rounded bg-surface-hover animate-pulse" />
              <div className="h-3 w-4/5 max-w-md rounded bg-surface-hover/80 animate-pulse" />
            </div>
          </div>
        )}

        {importError && (
          <div className="py-2 pl-3 border-l-2 border-rose-500 text-rose-700 dark:text-rose-300 text-xs font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-1.5">
              <HelpCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <span>{importError}</span>
            </div>
            {onRescueShellImport && (
              <button
                type="button"
                onClick={onRescueShellImport}
                className="px-3.5 py-1.5 rounded-full border border-theme bg-surface-input/70 hover:bg-surface text-main hover:border-brand text-xs font-bold shrink-0 cursor-pointer transition-colors"
              >
                Vẫn thêm video để tự nạp .SRT →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
