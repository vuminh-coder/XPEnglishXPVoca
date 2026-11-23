"use client";

import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useUserStore } from "@/stores/userStore";
import { ShimmerBox } from "@/shared/components/feedback/ShimmerSkeleton";
import {
  formatRankXp,
  type RankTier,
  type SeasonInfo,
  type TierProgress,
} from "@/features/gamification/utils/seasonRank";
import { TierShieldIcon } from "./TierShieldIcon";

interface SeasonPayload {
  season: SeasonInfo;
  tiers: RankTier[];
  me: null | {
    xp: number;
    rank: number;
    progress: TierProgress;
    previousSeason: {
      season: SeasonInfo;
      xp: number;
      tier: RankTier;
      rewardCoins: number;
      claimed: boolean;
      claimable: boolean;
    };
  };
}

const TIER_TEXT_ACCENT: Record<RankTier["id"], string> = {
  bronze: "text-amber-800 dark:text-amber-400",
  silver: "text-slate-700 dark:text-slate-200",
  gold: "text-amber-600 dark:text-amber-400",
  platinum: "text-sky-700 dark:text-sky-300",
  diamond: "text-[#0059bb] dark:text-sky-300",
};

export const SeasonRankCard: React.FC = () => {
  const [data, setData] = useState<SeasonPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const updateUserStats = useUserStore((s) => s.updateUserStats);

  const refreshData = async () => {
    try {
      const res = await fetch("/api/season", { credentials: "include", cache: "no-store" });
      const json = await res.json();
      if (json?.success) setData(json.data);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    let active = true;
    const fetchSeason = async () => {
      try {
        const res = await fetch("/api/season", { credentials: "include", cache: "no-store" });
        const json = await res.json();
        if (active && json?.success) setData(json.data);
      } catch {
        /* keep empty on network error */
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchSeason();
    return () => {
      active = false;
    };
  }, []);

  const handleClaim = async () => {
    setClaiming(true);
    setMessage(null);
    try {
      const res = await fetch("/api/season/claim", { method: "POST", credentials: "include" });
      const json = await res.json();
      if (json?.success) {
        setMessage(`Đã nhận +${json.data.coinsAwarded} Coins!`);
        if (typeof json.data.coins === "number") updateUserStats({ coins: json.data.coins });
        await refreshData();
      } else {
        setMessage(json?.error || "Không thể nhận thưởng.");
      }
    } catch {
      setMessage("Lỗi kết nối, vui lòng thử lại.");
    } finally {
      setClaiming(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3" aria-busy="true">
        <div className="flex items-center justify-between">
          <ShimmerBox className="h-4 w-28 rounded" />
          <ShimmerBox className="h-3.5 w-20 rounded" />
        </div>
        <ShimmerBox className="h-10 w-full rounded" />
        <div className="space-y-2 pt-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <ShimmerBox key={i} className="h-6 w-full rounded" />
          ))}
        </div>
      </div>
    );
  }

  if (!data || !data.season || !Array.isArray(data.tiers) || data.tiers.length === 0) {
    return null;
  }

  const { season, tiers, me } = data;
  const progress = me?.progress;
  const currentTier = progress?.tier ?? tiers[0];
  const activeAccent = TIER_TEXT_ACCENT[currentTier.id] || TIER_TEXT_ACCENT.bronze;
  const prev = me?.previousSeason;

  return (
    <section aria-label="Mùa giải và hạng" className="space-y-4">
      {/* Header: Editorial Title + Plain Countdown Text */}
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {season.name}
        </h4>
        <span className="text-xs font-mono text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
          Còn {season.daysLeft} ngày
        </span>
      </div>

      {/* Unboxed Season Progress & Rank */}
      {me ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <TierShieldIcon tierId={currentTier.id} className="w-7 h-7 shrink-0" />
              <div className="min-w-0">
                <div className={`text-sm font-black font-display leading-tight ${activeAccent}`}>
                  Hạng {currentTier.name}
                </div>
                {me.rank > 0 && (
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    Xếp #{me.rank} mùa này
                  </div>
                )}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-lg font-black tabular-nums text-slate-900 dark:text-white leading-none">
                {me.xp.toLocaleString("vi-VN")}{" "}
                <span className="text-[11px] font-bold text-slate-400">XP</span>
              </div>
            </div>
          </div>

          <div
            className="h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden"
            role="progressbar"
            aria-valuenow={progress?.percent ?? 0}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-[#0059bb] dark:bg-sky-400 transition-all duration-500"
              style={{ width: `${progress?.percent ?? 0}%` }}
            />
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {progress?.nextTier ? (
              <>
                Còn{" "}
                <strong className="font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                  {progress.xpToNext.toLocaleString("vi-VN")} XP
                </strong>{" "}
                để lên {progress.nextTier.name}
              </>
            ) : (
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                Đã đạt hạng cao nhất mùa giải
              </span>
            )}
          </p>
        </div>
      ) : (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          Đăng nhập để ghi nhận XP mùa giải và thăng hạng theo từng mốc.
        </p>
      )}

      {/* Unboxed Typographic Tier Ladder (Single-line rows, zero cramped 5-col mini boxes) */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          <span>Mốc thăng hạng</span>
          <span>Ngưỡng XP</span>
        </div>

        <ul
          className="divide-y divide-slate-200/60 dark:divide-slate-800/60 border-t border-slate-200/70 dark:border-slate-800/70"
          aria-label="Các hạng và mốc XP"
        >
          {tiers.map((t) => {
            const isCurrent = Boolean(me && t.id === currentTier.id);
            const tAccent = TIER_TEXT_ACCENT[t.id] || "text-slate-700 dark:text-slate-300";

            return (
              <li
                key={t.id}
                className={`py-2 flex items-center justify-between gap-2 text-xs transition-colors ${
                  isCurrent
                    ? "border-l-2 border-l-[#0059bb] dark:border-l-sky-400 pl-2.5 bg-sky-50/40 dark:bg-sky-950/20 -mx-1 pr-1"
                    : "px-0.5 text-slate-500 dark:text-slate-400"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <TierShieldIcon tierId={t.id} className="w-4 h-4 shrink-0" />
                  <span
                    className={`truncate ${
                      isCurrent ? `font-extrabold ${tAccent}` : "font-semibold text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {t.name}
                  </span>
                  {isCurrent && (
                    <span className="text-[11px] font-bold text-[#0059bb] dark:text-sky-400 shrink-0">
                      · Hiện tại
                    </span>
                  )}
                </div>

                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    isCurrent
                      ? "font-extrabold text-slate-900 dark:text-white"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {formatRankXp(t.minXp)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Unboxed Previous Season Settlement */}
      {prev && prev.rewardCoins > 0 && (
        <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800/70 space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              {prev.season.name} · Hạng{" "}
              <strong className="font-bold text-slate-900 dark:text-white">{prev.tier.name}</strong>
            </span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
              +{prev.rewardCoins} Coins
            </span>
          </div>

          {prev.claimed ? (
            <div className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Check className="w-3.5 h-3.5" />
              <span>Đã nhận thưởng mùa trước</span>
            </div>
          ) : prev.claimable ? (
            <button
              type="button"
              id="season-claim-reward"
              onClick={handleClaim}
              disabled={claiming}
              className="w-full h-8 px-3 rounded-lg bg-[#f5f7fa] hover:bg-amber-50 dark:bg-slate-800 dark:hover:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/60 font-bold text-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {claiming ? "Đang nhận..." : `Nhận ${prev.rewardCoins} Coins thưởng`}
            </button>
          ) : null}

          {message && (
            <p role="status" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {message}
            </p>
          )}
        </div>
      )}
    </section>
  );
};
