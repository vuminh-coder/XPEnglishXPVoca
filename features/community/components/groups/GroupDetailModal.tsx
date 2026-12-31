"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  X,
  Users,
  Trophy,
  Clock,
  Award,
  TrendingUp,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { UserAvatar } from "@/shared/components/feedback/UserAvatar";
import { ShimmerBox, ShimmerCircle } from "@/shared/components/feedback/ShimmerSkeleton";
import { useDialogA11y } from "@/shared/hooks/useDialogA11y";

interface GroupDetailModalProps {
  groupId: string | null;
  onClose: () => void;
  onJoinToggle: (id: string) => void;
  isJoined?: boolean;
}

const WEEKDAY_VN = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

function formatChartDayLabels(dates?: string[]): string[] {
  if (Array.isArray(dates) && dates.length === 7) {
    return dates.map((iso) => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
      if (!m) return iso;
      const utcDay = new Date(
        Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
      ).getUTCDay();
      return WEEKDAY_VN[utcDay] ?? iso;
    });
  }
  const now = new Date();
  const labels: string[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const vnDate = new Date(now.getTime() + (7 * 60 * 60 * 1000) + offset * 86_400_000);
    labels.push(WEEKDAY_VN[vnDate.getUTCDay()]);
  }
  return labels;
}

export const GroupDetailModal: React.FC<GroupDetailModalProps> = ({
  groupId,
  onClose,
  onJoinToggle,
  isJoined = false,
}) => {
  const [loading, setLoading] = useState(Boolean(groupId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [criterion, setCriterion] = useState<"time" | "xp">("time");
  const [statsData, setStatsData] = useState<any>(null);
  const fetchKey = groupId ? `${groupId}:${criterion}` : null;
  const [prevFetchKey, setPrevFetchKey] = useState<string | null>(fetchKey);
  const dialogContainerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  if (fetchKey !== prevFetchKey) {
    setPrevFetchKey(fetchKey);
    if (!groupId) {
      setStatsData(null);
      setLoadError(null);
      setLoading(false);
    } else {
      setLoadError(null);
      setLoading(true);
    }
  }

  useDialogA11y({
    isOpen: Boolean(groupId),
    onClose,
    containerRef: dialogContainerRef,
    initialFocusRef: closeButtonRef,
  });

  useEffect(() => {
    if (!groupId) {
      return;
    }

    let isMounted = true;

    fetch(`/api/groups/${encodeURIComponent(groupId)}/stats?criterion=${criterion}`)
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(json?.error || "Không thể tải thống kê nhóm học lúc này.");
        }
        return json;
      })
      .then((json) => {
        if (json.success && json.data && isMounted) {
          setStatsData(json.data);
          setLoadError(null);
        }
      })
      .catch((err) => {
        console.error("Error loading group stats:", err);
        if (isMounted) {
          setLoadError(
            err instanceof Error ? err.message : "Không thể tải thống kê nhóm học."
          );
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [groupId, criterion]);

  const dayLabels = useMemo(
    () => formatChartDayLabels(statsData?.chart?.dates),
    [statsData?.chart?.dates]
  );

  if (!groupId) return null;

  const group = statsData?.group;
  const chart = statsData?.chart;
  const leaderboard = statsData?.leaderboard || [];

  const minutesSeries: number[] = chart?.minutesSeries || [0, 0, 0, 0, 0, 0, 0];
  const maxMins = Math.max(60, Math.ceil(Math.max(...minutesSeries, 0) / 15) * 15);
  const totalMins = chart?.totalMinutes || 0;
  const bestDay = chart?.bestDayMinutes || 0;
  const avgDay = chart?.averageMinutes || 0;

  // Chart SVG coordinates
  const svgW = 600;
  const svgH = 180;
  const padLeft = 40;
  const padRight = 10;
  const baselineY = 170;
  const colWidth = (svgW - padLeft - padRight) / 7;

  const points = minutesSeries.map((val, idx) => {
    const x = padLeft + (idx + 0.5) * colWidth;
    const ratio = Math.min(1, Math.max(0, val) / maxMins);
    const y = baselineY - ratio * (baselineY - 20);
    return { x, y, val };
  });

  const fullCurvePoints = [
    { x: padLeft, y: points[0]?.y ?? baselineY },
    ...points,
    { x: svgW - padRight, y: points[points.length - 1]?.y ?? baselineY },
  ];

  let pathD = `M ${fullCurvePoints[0].x},${fullCurvePoints[0].y}`;
  for (let i = 0; i < fullCurvePoints.length - 1; i++) {
    const p0 = fullCurvePoints[i];
    const p1 = fullCurvePoints[i + 1];
    const cp1x = p0.x + (p1.x - p0.x) / 2;
    const cp1y = p0.y;
    const cp2x = p0.x + (p1.x - p0.x) / 2;
    const cp2y = p1.y;
    pathD += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p1.x},${p1.y}`;
  }
  const areaD = `${pathD} L ${svgW - padRight},${baselineY} L ${padLeft},${baselineY} Z`;

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogContainerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="group-modal-title"
        tabIndex={-1}
        className="w-full max-w-2xl bg-surface rounded-2xl border border-theme shadow-2xl overflow-hidden my-auto focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-theme flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-tint text-brand-text flex items-center justify-center shrink-0 shadow-2xs">
              <Users className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2
                  id="group-modal-title"
                  className="text-base sm:text-lg font-black text-main font-display truncate"
                >
                  {group?.name || "Chi Tiết Nhóm Học"}
                </h2>
                <span className="px-2 py-0.5 rounded-md text-xs font-mono font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-900/40 shrink-0">
                  {group?.themeName || group?.tag || "General"}
                </span>
              </div>
              <p className="text-xs text-sub font-medium truncate mt-0.5">
                {group?.description || "Phân tích biểu đồ phút học & bảng xếp hạng thành viên"}
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Đóng cửa sổ"
            onClick={onClose}
            className="w-9 h-9 rounded-lg hover:bg-surface-hover text-muted-theme hover:text-main flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[75dvh] overflow-y-auto no-scrollbar">
          {loading ? (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-canvas-subtle space-y-3">
                <ShimmerBox className="h-4 w-40 rounded" />
                <div className="h-32 w-full rounded-lg flex items-end justify-between gap-2.5 pt-4 px-2">
                  {[45, 70, 55, 85, 60, 95, 50].map((pct, idx) => (
                    <ShimmerBox
                      key={idx}
                      className="flex-1 rounded-t-md"
                      style={{ height: `${pct}%` }}
                    />
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-canvas-subtle">
                    <div className="flex items-center gap-2">
                      <ShimmerCircle className="w-7 h-7" />
                      <ShimmerBox className="w-28 h-4 rounded" />
                    </div>
                    <ShimmerBox className="w-16 h-4 rounded" />
                  </div>
                ))}
              </div>
            </div>
          ) : loadError ? (
            <div
              role="alert"
              className="p-4 rounded-xl bg-amber-tint border border-amber-accent/35 text-xs font-medium text-amber-text"
            >
              {loadError}
            </div>
          ) : (
            <>
              {/* SECTION 1: 7-DAY GROUP MINUTES CHART */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-canvas-subtle border border-theme space-y-3 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-brand-text stroke-[2.2]" />
                    <span className="text-xs sm:text-sm font-bold text-main font-display">
                      Biểu Đồ Phút Luyện Tập Cả Nhóm (7 Ngày)
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 font-mono text-[0.6875rem]">
                    <span className="px-2 py-0.5 rounded-md bg-brand-tint text-brand-text font-bold border border-brand-subtle">
                      Tổng: {totalMins}m
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-200/60 dark:border-emerald-800/40">
                      Đỉnh: {bestDay}m
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-surface text-sub border border-theme font-bold">
                      TB: {avgDay}m/ngày
                    </span>
                  </div>
                </div>

                {/* SVG Curve */}
                <div className="relative pt-1 overflow-hidden">
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto overflow-visible select-none">
                    <defs>
                      <linearGradient id="groupChartGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="var(--xp-brand)" stopOpacity="0.25" />
                        <stop offset="60%" stopColor="var(--xp-brand)" stopOpacity="0.08" />
                        <stop offset="100%" stopColor="var(--xp-brand)" stopOpacity="0.00" />
                      </linearGradient>
                    </defs>

                    {/* Baseline */}
                    <line
                      x1={padLeft}
                      y1={baselineY}
                      x2={svgW - padRight}
                      y2={baselineY}
                      stroke="currentColor"
                      className="text-muted-theme/30"
                    />

                    {/* Gradient Fill */}
                    <path d={areaD} fill="url(#groupChartGrad)" />

                    {/* Curve Line */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke="var(--xp-brand)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Dots and Values */}
                    {points.map((p, idx) => (
                      <g key={idx}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={p.val > 0 ? "3.5" : "2"}
                          className="fill-[var(--color-primary-text)]"
                        />
                        {p.val > 0 && (
                          <text
                            x={p.x}
                            y={Math.max(14, p.y - 8)}
                            textAnchor="middle"
                            className="fill-[var(--color-primary-text)] font-mono text-[0.6875rem] font-black"
                          >
                            {p.val}m
                          </text>
                        )}
                      </g>
                    ))}
                  </svg>

                  {/* Dynamic Day Labels from chart.dates (CM-04) */}
                  <div
                    style={{
                      paddingLeft: `${(padLeft / svgW) * 100}%`,
                      paddingRight: `${(padRight / svgW) * 100}%`,
                    }}
                    className="grid grid-cols-7 text-center pt-1 border-t border-theme"
                  >
                    {dayLabels.map((lbl, i) => (
                      <span key={i} className="text-[0.625rem] sm:text-xs font-mono font-bold text-muted-theme">
                        {lbl}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* SECTION 2: GROUP LEADERBOARD */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-500 stroke-[2.2]" />
                    <h3 className="text-xs sm:text-sm font-bold text-main font-display">
                      Bảng Xếp Hạng Thành Viên ({leaderboard.length})
                    </h3>
                  </div>

                  {/* Criterion Switcher */}
                  <div className="flex items-center gap-4 border-b border-theme">
                    <button
                      type="button"
                      onClick={() => setCriterion("time")}
                      className={`pb-2 pt-1 -mb-px text-xs font-mono border-b-2 transition-colors cursor-pointer flex items-center gap-1 ${
                        criterion === "time"
                          ? "border-brand text-brand-text font-extrabold"
                          : "border-transparent text-sub font-semibold"
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      <span>Phút học</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCriterion("xp")}
                      className={`pb-2 pt-1 -mb-px text-xs font-mono border-b-2 transition-colors cursor-pointer flex items-center gap-1 ${
                        criterion === "xp"
                          ? "border-brand text-brand-text font-extrabold"
                          : "border-transparent text-sub font-semibold"
                      }`}
                    >
                      <Award className="w-3 h-3" />
                      <span>Điểm XP</span>
                    </button>
                  </div>
                </div>

                {/* Member Ranks */}
                <div className="space-y-2">
                  {leaderboard.map((member: any) => {
                    const isTop1 = member.rank === 1;
                    const isTop2 = member.rank === 2;
                    const isTop3 = member.rank === 3;

                    return (
                      <div
                        key={member.id || member.rank}
                        className={`flex items-center justify-between p-2.5 sm:p-3 rounded-xl border transition-colors ${
                          isTop1
                            ? "bg-amber-50/60 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-900/50"
                            : "bg-canvas-subtle border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center font-mono text-xs font-black shrink-0 ${
                              isTop1
                                ? "bg-amber-400/20 text-amber-600 dark:text-amber-400 border border-amber-400/40"
                                : isTop2
                                ? "bg-surface text-main border border-theme"
                                : isTop3
                                ? "bg-amber-600/15 text-amber-700 dark:text-amber-500 border border-amber-600/30"
                                : "text-muted-theme"
                            }`}
                          >
                            {member.rank}
                          </span>

                          <UserAvatar
                            avatar={member.avatarUrl}
                            emoji={member.avatarEmoji}
                            name={member.fullName}
                            size="w-7 h-7"
                          />

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-main truncate">
                                {member.fullName}
                              </span>
                              {member.role === "ADMIN" && (
                                <span className="px-1.5 py-0.5 rounded text-xs font-bold bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                                  Trưởng nhóm
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-sub font-mono">
                              Cấp {member.level} • {member.title}
                            </span>
                          </div>
                        </div>

                        <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-surface border border-theme text-brand-text shadow-2xs shrink-0">
                          {criterion === "time"
                            ? `${member.weeklyMinutes ?? 0}m`
                            : `${member.weeklyXp ?? 0} XP`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-theme flex items-center justify-between gap-3 bg-canvas-subtle">
          <span className="text-xs text-sub font-medium">
            Tối đa {group?.maxMembers || 50} thành viên
          </span>

          <button
            type="button"
            onClick={() => {
              if (groupId) onJoinToggle(groupId);
            }}
            className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              isJoined
                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
                : "bg-brand hover:bg-brand-hover text-white"
            }`}
          >
            {isJoined ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Đã tham gia</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Tham gia nhóm</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
