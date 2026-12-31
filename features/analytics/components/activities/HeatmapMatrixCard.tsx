"use client";
import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, Flame, Sparkles } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

interface HeatmapTileData {
  dateStr: string;
  count: number;
  intensity: number;
  isoDate?: string;
  isFuture?: boolean;
}

interface HeatmapMatrixCardProps {
  isLoading: boolean;
  totalActivities: number;
  monthList: { name: string; startIndex: number }[];
  heatmapWeeks: HeatmapTileData[][];
}

const TILE_COLORS = [
  "bg-surface/90 border border-theme",
  "bg-brand/35",
  "bg-brand/70",
  "bg-brand",
];

const Y_AXIS_DAY_LABELS = ["T2", "", "T4", "", "T6", "", ""];

const LegendScale = () => (
  <div className="flex items-center gap-1.5 font-sans shrink-0 text-xs font-semibold text-sub select-none">
    <span>Ít</span>
    <div className="flex items-center gap-1">
      {TILE_COLORS.map((c, i) => (
        <span key={i} className={`w-3 h-3 rounded-[3px] ${c}`} />
      ))}
    </div>
    <span>Nhiều</span>
  </div>
);

export const HeatmapMatrixCard: React.FC<HeatmapMatrixCardProps> = React.memo(({
  isLoading,
  totalActivities,
  monthList,
  heatmapWeeks,
}) => {
  const [hoveredTile, setHoveredTile] = useState<{ dateStr: string; count: number } | null>(null);
  const [selectedTile, setSelectedTile] = useState<{ dateStr: string; count: number } | null>(null);
  const [focusedPos, setFocusedPos] = useState<{ week: number; day: number }>({ week: 0, day: 0 });
  const gridContainerRef = useRef<HTMLDivElement>(null);

  const activeTile = hoveredTile ?? selectedTile;

  const insights = useMemo(() => {
    const allTiles = heatmapWeeks
      .flat()
      .filter((t): t is HeatmapTileData => Boolean(t) && !t.isFuture);
    const activeDays = allTiles.filter((t) => t.count > 0).length;
    const peakTile = allTiles.reduce<HeatmapTileData | null>(
      (best, cur) => (!best || cur.count > best.count ? cur : best),
      null
    );
    const lastFourWeeks = heatmapWeeks
      .slice(-4)
      .flat()
      .filter((t): t is HeatmapTileData => Boolean(t) && !t.isFuture);
    const recentMonthTotal = lastFourWeeks.reduce((sum, t) => sum + (t?.count || 0), 0);

    return {
      activeDays,
      peakCount: peakTile?.count || 0,
      peakDate: peakTile && peakTile.count > 0 ? peakTile.dateStr : null,
      recentMonthTotal,
    };
  }, [heatmapWeeks]);

  const moveFocusTo = (nextWeek: number, nextDay: number) => {
    const maxWeek = Math.max(0, heatmapWeeks.length - 1);
    const w = Math.max(0, Math.min(maxWeek, nextWeek));
    const weekTiles = heatmapWeeks[w] ?? [];
    const maxDay = Math.max(0, weekTiles.length - 1);
    let d = Math.max(0, Math.min(maxDay, nextDay));
    if (weekTiles[d]?.isFuture) {
      let fallbackDay = -1;
      for (let i = d - 1; i >= 0; i -= 1) {
        if (weekTiles[i] && !weekTiles[i].isFuture) {
          fallbackDay = i;
          break;
        }
      }
      if (fallbackDay < 0) return;
      d = fallbackDay;
    }
    const tile = weekTiles[d];
    if (!tile || tile.isFuture) return;
    setFocusedPos({ week: w, day: d });
    const targetBtn = gridContainerRef.current?.querySelector<HTMLButtonElement>(
      `[data-heatmap-cell="${w}-${d}"]`
    );
    targetBtn?.focus();
    setHoveredTile({ dateStr: tile.dateStr, count: tile.count });
  };

  const handleCellKeyDown = (e: React.KeyboardEvent, w: number, d: number) => {
    const maxWeek = Math.max(0, heatmapWeeks.length - 1);
    const maxDay = Math.max(0, (heatmapWeeks[w]?.length ?? 7) - 1);

    if (e.key === "ArrowRight") {
      e.preventDefault();
      moveFocusTo(w + 1, d);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      moveFocusTo(w - 1, d);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      moveFocusTo(w, d + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      moveFocusTo(w, d - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      moveFocusTo(0, d);
    } else if (e.key === "End") {
      e.preventDefault();
      moveFocusTo(maxWeek, maxDay);
    }
  };

  return (
    <div
      aria-busy={isLoading ? "true" : undefined}
      className="px-4 sm:px-6 py-4 sm:py-5 bg-gradient-to-br from-brand-tint/85 via-brand-tint/40 to-canvas-subtle"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-5 lg:gap-0">
        {/* LEFT COLUMN (7/12): 6-Month Calendar Heatmap Matrix */}
        <div className="lg:col-span-7 lg:pr-6 space-y-3 min-w-0 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-main font-display leading-snug">
                Ma trận hoạt động học tập
              </h3>
              <p className="text-xs font-medium text-sub leading-tight mt-0.5">
                Tổng hợp 6 tháng gần nhất
              </p>
            </div>

            {isLoading ? (
              <ShimmerBox className="h-5 w-32 rounded-md" />
            ) : (
              <div className="animate-section-reveal text-xs font-sans tabular-nums whitespace-nowrap flex items-center gap-1.5">
                <span className="text-sub font-semibold">Tổng:</span>
                <span className="font-bold text-brand-text">
                  {totalActivities} hoạt động
                </span>
              </div>
            )}
          </div>

          {isLoading ? (
            <>
              <div className="relative w-full overflow-x-auto no-scrollbar pb-1 touch-pan-x">
                <div className="flex items-end gap-2 sm:gap-2.5 min-w-max">
                  <div className="flex flex-col gap-[3px] 2xl:gap-1 pr-1 text-[0.6875rem] font-semibold text-sub font-sans shrink-0">
                    {Y_AXIS_DAY_LABELS.map((lbl, i) => (
                      <span key={i} className="h-3 sm:h-3.5 2xl:h-4 flex items-center leading-none">
                        {lbl}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-start gap-2 xl:gap-2.5 2xl:gap-3">
                    {monthList.map((m, mIdx) => (
                      <div key={mIdx} className="space-y-1.5">
                        <div className="text-xs font-semibold text-sub font-sans text-center">
                          {m.name}
                        </div>
                        <div className="flex items-center gap-[3px] 2xl:gap-1">
                          {Array.from({ length: 4 }).map((_, wInMonth) => (
                            <div key={wInMonth} className="flex flex-col gap-[3px] 2xl:gap-1">
                              {Array.from({ length: 7 }).map((_, dIdx) => (
                                <div
                                  key={dIdx}
                                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 2xl:w-4 2xl:h-4 rounded-[3px] relative overflow-hidden bg-slate-900/[0.09] dark:bg-slate-100/[0.11] before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/60 dark:before:via-white/10 before:to-transparent"
                                />
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-sub pt-2.5 border-t border-theme">
                <ShimmerBox className="h-4 w-56 rounded" />
                <LegendScale />
              </div>
            </>
          ) : (
            <div className="animate-section-reveal space-y-3">
              <div className="relative w-full overflow-x-auto no-scrollbar pb-1 touch-pan-x">
                <div
                  ref={gridContainerRef}
                  role="grid"
                  aria-label="Ma trận hoạt động học tập 6 tháng"
                  className="flex items-end gap-2 sm:gap-2.5 min-w-max"
                >
                  <div
                    aria-hidden="true"
                    className="flex flex-col gap-[3px] 2xl:gap-1 pr-1 text-[0.6875rem] font-semibold text-sub font-sans shrink-0"
                  >
                    {Y_AXIS_DAY_LABELS.map((lbl, i) => (
                      <span key={i} className="h-3 sm:h-3.5 2xl:h-4 flex items-center leading-none">
                        {lbl}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-start gap-2 xl:gap-2.5 2xl:gap-3">
                    {monthList.map((m, mIdx) => (
                      <div key={mIdx} className="space-y-1.5">
                        <div className="text-xs font-semibold text-sub font-sans text-center">
                          {m.name}
                        </div>
                        <div className="flex items-center gap-[3px] 2xl:gap-1">
                          {Array.from({ length: 4 }).map((_, wInMonth) => {
                            const globalWeekIdx = mIdx * 4 + wInMonth;
                            const weekTiles = heatmapWeeks[globalWeekIdx] || [];

                            return (
                              <div key={wInMonth} role="row" className="flex flex-col gap-[3px] 2xl:gap-1">
                                {weekTiles.map((tile, dIdx) => {
                                  if (tile.isFuture) {
                                    return (
                                      <div
                                        key={dIdx}
                                        role="gridcell"
                                        aria-disabled="true"
                                        aria-label={`${tile.dateStr}: Chưa tới`}
                                        className="w-3 h-3 sm:w-3.5 sm:h-3.5 2xl:w-4 2xl:h-4 rounded-[3px] bg-surface/35 border border-theme/40 opacity-45"
                                      />
                                    );
                                  }

                                  const tileBg =
                                    tile.intensity === 3
                                      ? "bg-brand"
                                      : tile.intensity === 2
                                      ? "bg-brand/70"
                                      : tile.intensity === 1
                                      ? "bg-brand/35"
                                      : "bg-surface/90 border border-theme";
                                  const isFocusable =
                                    globalWeekIdx === focusedPos.week && dIdx === focusedPos.day;
                                  const isSelected = selectedTile?.dateStr === tile.dateStr;

                                  return (
                                    <button
                                      key={dIdx}
                                      type="button"
                                      role="gridcell"
                                      data-heatmap-cell={`${globalWeekIdx}-${dIdx}`}
                                      tabIndex={isFocusable ? 0 : -1}
                                      aria-selected={isSelected}
                                      aria-label={`${tile.dateStr}: ${tile.count} hoạt động`}
                                      onMouseEnter={() =>
                                        setHoveredTile({ dateStr: tile.dateStr, count: tile.count })
                                      }
                                      onMouseLeave={() => setHoveredTile(null)}
                                      onFocus={() => {
                                        setFocusedPos({ week: globalWeekIdx, day: dIdx });
                                        setHoveredTile({ dateStr: tile.dateStr, count: tile.count });
                                      }}
                                      onBlur={() => setHoveredTile(null)}
                                      onKeyDown={(e) => handleCellKeyDown(e, globalWeekIdx, dIdx)}
                                      onClick={() => {
                                        setFocusedPos({ week: globalWeekIdx, day: dIdx });
                                        setSelectedTile((prev) =>
                                          prev?.dateStr === tile.dateStr
                                            ? null
                                            : { dateStr: tile.dateStr, count: tile.count }
                                        );
                                      }}
                                      className={`w-3 h-3 sm:w-3.5 sm:h-3.5 2xl:w-4 2xl:h-4 rounded-[3px] cursor-pointer transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-[var(--color-primary-ring)] ${
                                        isSelected ? "ring-2 ring-[var(--color-primary)] ring-offset-1 ring-offset-transparent" : ""
                                      } ${tileBg}`}
                                    />
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-sub pt-2.5 border-t border-theme">
                <span className="tabular-nums text-xs font-semibold truncate">
                  {activeTile
                    ? `${activeTile.dateStr}: ${activeTile.count} hoạt động hoàn thành`
                    : "Chạm hoặc di chuột vào ô để xem từng ngày"}
                </span>
                <LegendScale />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (5/12): 6-Month Derived Consistency Insights */}
        <div className="lg:col-span-5 lg:border-l border-t lg:border-t-0 border-theme pt-4 lg:pt-0 lg:pl-7 flex flex-col justify-between gap-3">
          <div className="space-y-1">
            <h4 className="text-xs sm:text-sm font-bold text-brand-text font-display leading-snug">
              Nhịp độ 6 tháng
            </h4>
            <p className="text-xs text-sub leading-relaxed">
              Thống kê thực tế từ lịch sử luyện tập của bạn
            </p>
          </div>

          <div className="divide-y divide-[var(--xp-border)]">
            <div className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <CalendarCheck2 className="w-4 h-4 text-brand-text shrink-0" />
                <span className="text-xs font-semibold text-main truncate">
                  Số ngày có học
                </span>
              </div>
              {isLoading ? (
                <ShimmerBox className="h-4 w-14 rounded" />
              ) : (
                <span className="animate-section-reveal text-xs sm:text-sm font-bold font-sans text-main tabular-nums shrink-0">
                  {insights.activeDays} ngày
                </span>
              )}
            </div>

            <div className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Flame className="w-4 h-4 text-[var(--color-warning-text)] shrink-0" />
                <span className="text-xs font-semibold text-main truncate">
                  Ngày cao điểm
                </span>
              </div>
              {isLoading ? (
                <ShimmerBox className="h-4 w-20 rounded" />
              ) : (
                <span className="animate-section-reveal text-xs sm:text-sm font-bold font-sans text-main tabular-nums shrink-0">
                  {insights.peakCount > 0 ? `${insights.peakCount} (${insights.peakDate})` : "0 hoạt động"}
                </span>
              )}
            </div>

            <div className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-[var(--color-success-text)] shrink-0" />
                <span className="text-xs font-semibold text-main truncate">
                  {monthList[monthList.length - 1]?.name || "Tháng này"}
                </span>
              </div>
              {isLoading ? (
                <ShimmerBox className="h-4 w-16 rounded" />
              ) : (
                <span className="animate-section-reveal text-xs sm:text-sm font-bold font-sans text-[var(--color-success-text)] tabular-nums shrink-0">
                  {insights.recentMonthTotal} hoạt động
                </span>
              )}
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between gap-2">
            <span className="text-[0.6875rem] font-medium text-sub">
              Giữ nhịp mỗi ngày để lấp đầy lịch học
            </span>
            <Link
              href="/vocabulary"
              className="shrink-0 text-xs font-bold text-brand-text hover:underline flex items-center gap-1 whitespace-nowrap rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <span>Luyện ngay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
});

HeatmapMatrixCard.displayName = "HeatmapMatrixCard";
