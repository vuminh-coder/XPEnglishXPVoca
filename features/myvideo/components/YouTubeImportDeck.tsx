"use client";
import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  Link as LinkIcon,
  X,
  Loader2,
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
    color: "text-[#0059bb] dark:text-sky-400",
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
            className="w-full py-2 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0059bb] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 text-[#0059bb] dark:text-sky-400">
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Nhập video YouTube khác</span>
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      )}

      <div
        className={`${
          hasActiveVideo && !isMobileExpanded ? "hidden md:block " : ""
        }pb-3.5 border-b border-slate-200/80 dark:border-slate-800/80 space-y-2`}
      >
        <form onSubmit={onImport} className="space-y-2">
          <div className="flex items-center justify-between gap-2 md:hidden">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 font-display">
              <LinkIcon className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400" />
              <span>Nhập video YouTube mới</span>
            </span>
            {hasActiveVideo && (
              <button
                type="button"
                onClick={() => setIsMobileExpanded(false)}
                className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 font-semibold py-0.5 px-2 cursor-pointer"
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
                <LinkIcon className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="youtube-url-input"
                  type="url"
                  value={youtubeInput}
                  onChange={(e) => {
                    setYoutubeInput(e.target.value);
                    setImportError(null);
                  }}
                  placeholder="Dán link YouTube để tạo bài học (youtube.com/watch?v=...)"
                  className="w-full h-9.5 pl-9 pr-8 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-900 dark:text-white text-xs sm:text-[13px] font-medium focus:border-[#0059bb] focus:ring-1 focus:ring-[#0059bb] focus:outline-hidden transition-colors placeholder:text-slate-400"
                />
                {youtubeInput && (
                  <button
                    type="button"
                    onClick={() => setYoutubeInput("")}
                    aria-label="Xóa đường dẫn"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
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
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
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
                  className="h-8 px-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-[#0059bb] dark:hover:text-sky-400 transition-colors cursor-pointer"
                >
                  <selectedOption.icon className={`w-3.5 h-3.5 shrink-0 ${selectedOption.color}`} />
                  <span className="whitespace-nowrap">{selectedOption.labelVn}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                      isCategoryOpen ? "rotate-180 text-[#0059bb]" : ""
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
                  <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-60 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-1.5 z-40 space-y-1">
                    <div className="relative">
                      <label htmlFor="import-category-input" className="sr-only">
                        Tìm chủ đề video
                      </label>
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                        className="w-full h-8 pl-8 pr-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0059bb]"
                      />
                    </div>

                    <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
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
                                  ? "bg-slate-50 dark:bg-slate-800/80 text-slate-900 dark:text-white"
                                  : "text-slate-700 dark:text-slate-300"
                              } ${isSelected ? "font-bold text-[#0059bb] dark:text-sky-400" : ""}`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <IconComp className={`w-3.5 h-3.5 shrink-0 ${opt.color}`} />
                                <span className="truncate font-semibold">{opt.labelVn}</span>
                              </div>

                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#0059bb] dark:text-sky-400 shrink-0 stroke-[2.5]" />
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <div className="py-4 text-center text-xs text-slate-400">
                          Không tìm thấy chủ đề phù hợp
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <span className="hidden sm:inline-block h-4 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

              {/* Unboxed Inline Difficulty Switcher (Rule 14) */}
              <div
                role="group"
                aria-label="Mức độ bài học"
                className="inline-flex items-center gap-2.5"
              >
                {[
                  { id: "Easy" as const, label: "Dễ", activeColor: "text-emerald-600 dark:text-emerald-400 border-emerald-500" },
                  { id: "Medium" as const, label: "TB", fullLabel: "Trung bình", activeColor: "text-[#0059bb] dark:text-sky-400 border-[#0059bb] dark:border-sky-400" },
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
                      className={`py-1 text-xs transition-colors cursor-pointer border-b-2 ${
                        isActive
                          ? `font-bold ${lvl.activeColor}`
                          : "font-medium border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white"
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
                className="h-9.5 px-4 rounded-xl bg-[#0059bb] hover:bg-[#004696] dark:bg-sky-600 dark:hover:bg-sky-500 text-white text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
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
          <div className="py-2.5 pl-3 border-l-2 border-[#0059bb] dark:border-sky-400 flex items-center justify-between gap-2 animate-pulse">
            <span className="text-xs font-bold text-[#0059bb] dark:text-sky-400 flex items-center gap-1.5">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Đang kết nối YouTube & trích xuất phụ đề song ngữ...
            </span>
            <span className="text-xs font-mono text-slate-400">Vui lòng chờ giây lát</span>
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
                className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-[#0059bb] text-xs font-bold shrink-0 cursor-pointer transition-colors"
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
