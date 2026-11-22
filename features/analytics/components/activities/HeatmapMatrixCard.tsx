"use client";
import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, Flame, Sparkles } from "lucide-react";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";

interface HeatmapTileData {
  dateStr: string;
  count: number;
  intensity: number;
  isoDate?: string;
}

interface HeatmapMatrixCardProps {
  isLoading: boolean;
  totalActivities: number;
  monthList: { name: string; startIndex: number }[];
  heatmapWeeks: HeatmapTileData[][];
  hoveredHeatmapTile: { dateStr: string; count: number } | null;
  onHoverTile: (tile: { dateStr: string; count: number } | null) => void;
}

const TILE_COLORS = [
  "bg-white/90 dark:bg-slate-800/80 border border-blue-200/50 dark:border-slate-700/60",
  "bg-[#0059bb]/35 dark:bg-sky-600/40",
  "bg-[#0059bb]/70 dark:bg-sky-500/70",
  "bg-[#0059bb] dark:bg-sky-400",
];

const LegendScale = () => (
  <div className="flex items-center gap-1.5 font-display shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-400 select-none">
    <span>Ít</span>
    <div className="flex items-center gap-1">
      {TILE_COLORS.map((c, i) => (
        <span key={i} className={`w-3 h-3 rounded-[3px] ${c}`} />
      ))}
    </div>
    <span>Nhiều</span>
  </div>
);

export const HeatmapMatrixCard: React.FC<HeatmapMatrixCardProps> = ({
  isLoading,
  totalActivities,
  monthList,
  heatmapWeeks,
  hoveredHeatmapTile,
  onHoverTile,
}) => {
  const insights = useMemo(() => {
    const allTiles = heatmapWeeks.flat().filter(Boolean);
    const activeDays = allTiles.filter((t) => t.count > 0).length;
    const peakTile = allTiles.reduce<HeatmapTileData | null>(
      (best, cur) => (!best || cur.count > best.count ? cur : best),
      null
    );
    const lastFourWeeks = heatmapWeeks.slice(-4).flat();
    const recentMonthTotal = lastFourWeeks.reduce((sum, t) => sum + (t?.count || 0), 0);

    return {
      activeDays,
      peakCount: peakTile?.count || 0,
      peakDate: peakTile && peakTile.count > 0 ? peakTile.dateStr : null,
      recentMonthTotal,
    };
  }, [heatmapWeeks]);

  return (
    <div className="px-4 sm:px-6 py-5 sm:py-6 bg-gradient-to-br from-[#eaf2ff] via-[#f4f8ff] to-[#ecf3ff] dark:from-[#0c1e3e]/80 dark:via-[#0e1930]/75 dark:to-[#102247]/70">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-5 lg:gap-0">
        {/* LEFT COLUMN (8/12): 6-Month Calendar Heatmap Matrix */}
        <div className="lg:col-span-8 lg:pr-7 space-y-3.5 min-w-0 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-display leading-snug">
                Ma trận hoạt động học tập
              </h3>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-tight mt-0.5">
                Tổng hợp 6 tháng gần nhất
              </p>
            </div>

            {isLoading ? (
              <ShimmerBox className="h-5 w-32 rounded-md" />
            ) : (
              <div className="text-xs font-mono tabular-nums whitespace-nowrap flex items-center gap-1.5">
                <span className="text-slate-600 dark:text-slate-400 font-semibold">Tổng:</span>
                <span className="font-extrabold text-[#0059bb] dark:text-sky-400">
                  {totalActivities} hoạt động
                </span>
              </div>
            )}
          </div>

          {isLoading ? (
            <>
              <div className="relative w-full overflow-x-auto no-scrollbar pb-1 touch-pan-x">
                <div className="flex items-end gap-2.5 sm:gap-3.5 min-w-max">
                  <div className="flex flex-col justify-between h-[94px] sm:h-[118px] pb-0.5 pr-1 text-[11px] font-bold text-slate-500/70 dark:text-slate-400/70 font-display shrink-0">
                    <span>T2</span>
                    <span>T4</span>
                    <span>T6</span>
                    <span className="opacity-0">CN</span>
                  </div>

                  <div className="flex items-start gap-2.5 sm:gap-4">
                    {monthList.map((m, mIdx) => (
                      <div key={mIdx} className="space-y-1.5">
                        <div className="text-xs font-bold text-slate-500 dark:text-slate-400 font-display text-center">
                          {m.name}
                        </div>
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          {Array.from({ length: 4 }).map((_, wInMonth) => (
                            <div key={wInMonth} className="flex flex-col gap-1 sm:gap-1.5">
                              {Array.from({ length: 7 }).map((_, dIdx) => (
                                <div
                                  key={dIdx}
                                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] relative overflow-hidden bg-white/85 dark:bg-slate-800/70 before:absolute before:inset-0 before:-translate-x-full before:animate-shimmer before:bg-gradient-to-r before:from-transparent before:via-white/60 dark:before:via-white/10 before:to-transparent"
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

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 pt-2 border-t border-blue-200/50 dark:border-slate-800">
                <ShimmerBox className="h-4 w-56 rounded" />
                <LegendScale />
              </div>
            </>
          ) : (
            <>
              <div className="relative w-full overflow-x-auto no-scrollbar pb-1 touch-pan-x">
                <div className="flex items-end gap-2.5 sm:gap-3.5 min-w-max">
                  <div className="flex flex-col justify-between h-[94px] sm:h-[118px] pb-0.5 pr-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 font-display shrink-0">
                    <span>T2</span>
                    <span>T4</span>
                    <span>T6</span>
                    <span className="opacity-0">CN</span>
                  </div>

                  <div className="flex items-start gap-2.5 sm:gap-4">
                    {monthList.map((m, mIdx) => (
                      <div key={mIdx} className="space-y-1.5">
                        <div className="text-xs font-bold text-slate-600 dark:text-slate-400 font-display text-center">
                          {m.name}
                        </div>
                        <div className="flex items-center gap-1 sm:gap-1.5">
                          {Array.from({ length: 4 }).map((_, wInMonth) => {
                            const globalWeekIdx = mIdx * 4 + wInMonth;
                            const weekTiles = heatmapWeeks[globalWeekIdx] || [];

                            return (
                              <div key={wInMonth} className="flex flex-col gap-1 sm:gap-1.5">
                                {weekTiles.map((tile, dIdx) => {
                                  const tileBg =
                                    tile.intensity === 3
                                      ? "bg-[#0059bb] dark:bg-sky-400"
                                      : tile.intensity === 2
                                      ? "bg-[#0059bb]/70 dark:bg-sky-500/70"
                                      : tile.intensity === 1
                                      ? "bg-[#0059bb]/35 dark:bg-sky-600/40"
                                      : "bg-white/90 dark:bg-slate-800/80 border border-blue-200/40 dark:border-slate-700/50";

                                  return (
                                    <button
                                      key={dIdx}
                                      type="button"
                                      aria-label={`${tile.dateStr}: ${tile.count} hoạt động`}
                                      onMouseEnter={() => onHoverTile({ dateStr: tile.dateStr, count: tile.count })}
                                      onMouseLeave={() => onHoverTile(null)}
                                      onFocus={() => onHoverTile({ dateStr: tile.dateStr, count: tile.count })}
                                      onBlur={() => onHoverTile(null)}
                                      onClick={() => onHoverTile({ dateStr: tile.dateStr, count: tile.count })}
                                      className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] cursor-pointer transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-[#0059bb] ${tileBg}`}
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

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-600 dark:text-slate-400 pt-2.5 border-t border-blue-200/50 dark:border-slate-800/80">
                <span className="tabular-nums text-xs font-semibold truncate">
                  {hoveredHeatmapTile
                    ? `${hoveredHeatmapTile.dateStr}: ${hoveredHeatmapTile.count} hoạt động hoàn thành`
                    : `${totalActivities} hoạt động đã hoàn thành trong 6 tháng qua`}
                </span>
                <LegendScale />
              </div>
            </>
          )}
        </div>

        {/* RIGHT COLUMN (4/12): 6-Month Derived Consistency Insights */}
        <div className="lg:col-span-4 lg:border-l border-t lg:border-t-0 border-blue-200/70 dark:border-slate-800/80 pt-4 lg:pt-0 lg:pl-7 flex flex-col justify-between gap-3.5">
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#0059bb] dark:text-sky-400 font-display">
              Nhịp Độ 6 Tháng
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Thống kê thực tế từ lịch sử luyện tập của bạn
            </p>
          </div>

          <div className="divide-y divide-blue-200/55 dark:divide-slate-800/80">
            <div className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <CalendarCheck2 className="w-4 h-4 text-[#0059bb] dark:text-sky-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                  Số ngày có học
                </span>
              </div>
              {isLoading ? (
                <ShimmerBox className="h-4 w-14 rounded" />
              ) : (
                <span className="text-xs sm:text-sm font-black font-mono text-slate-900 dark:text-white tabular-nums shrink-0">
                  {insights.activeDays} ngày
                </span>
              )}
            </div>

            <div className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Flame className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                  Ngày cao điểm
                </span>
              </div>
              {isLoading ? (
                <ShimmerBox className="h-4 w-20 rounded" />
              ) : (
                <span className="text-xs sm:text-sm font-black font-mono text-slate-900 dark:text-white tabular-nums shrink-0">
                  {insights.peakCount > 0 ? `${insights.peakCount} (${insights.peakDate})` : "0 hoạt động"}
                </span>
              )}
            </div>

            <div className="py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                  {monthList[monthList.length - 1]?.name || "Tháng này"}
                </span>
              </div>
              {isLoading ? (
                <ShimmerBox className="h-4 w-16 rounded" />
              ) : (
                <span className="text-xs sm:text-sm font-black font-mono text-emerald-700 dark:text-emerald-400 tabular-nums shrink-0">
                  {insights.recentMonthTotal} hoạt động
                </span>
              )}
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Duy trì mỗi ngày để tô xanh lịch học
            </span>
            <Link
              href="/study/practice"
              className="shrink-0 text-xs font-bold text-[#0059bb] dark:text-sky-400 hover:underline flex items-center gap-1 whitespace-nowrap rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0059bb]"
            >
              <span>Luyện ngay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
