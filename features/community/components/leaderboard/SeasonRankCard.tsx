"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { Check, RefreshCw } from "lucide-react";
import { useUserStore } from "@/stores/userStore";
import { isAuthenticatedUserId } from "@/features/listening/utils/lessonIdHelper";
import {
  useLeaderboardCatalogStore,
  type SeasonPayload,
} from "@/stores/leaderboardCatalogStore";
import { LeaderboardSeasonSkeleton } from "../skeletons/LeaderboardAsideSkeleton";
import {
  formatRankXp,
  type RankTier,
} from "@/features/gamification/utils/seasonRank";
import { TierShieldIcon } from "./TierShieldIcon";

const TIER_TEXT_ACCENT: Record<RankTier["id"], string> = {
  bronze: "text-amber-800 dark:text-amber-400",
  silver: "text-slate-700 dark:text-slate-200",
  gold: "text-amber-600 dark:text-amber-400",
  platinum: "text-sky-700 dark:text-sky-300",
  diamond: "text-brand-text",
};

interface SeasonRankCardProps {
  paused?: boolean;
  userId?: string | null;
}

export const SeasonRankCard: React.FC<SeasonRankCardProps> = ({
  paused = false,
  userId: propUserId,
}) => {
  const storeUserId = useUserStore((s) => (s as any)?.user?.id as string | undefined);
  const isCheckingSession = useUserStore((s) => Boolean((s as any)?.isCheckingSession));
  const hasCheckedSession = useUserStore((s) => Boolean((s as any)?.hasCheckedSession));
  const updateUserStats = useUserStore((s) => s.updateUserStats);

  const rawUserId = propUserId !== undefined ? propUserId : storeUserId;
  const effectiveUserScope = isAuthenticatedUserId(rawUserId) ? rawUserId!.trim() : null;
  const isAuthPending = !effectiveUserScope && isCheckingSession && !hasCheckedSession;

  const hasClientHydrated = useLeaderboardCatalogStore((s) => s.hasClientHydrated);

  const initialSeasonSnap =
    hasClientHydrated && !isAuthPending
      ? useLeaderboardCatalogStore.getState().getCachedSeasonSnapshot(effectiveUserScope)
      : null;

  const [data, setData] = useState<SeasonPayload | null>(() => initialSeasonSnap?.data ?? null);
  const [loading, setLoading] = useState<boolean>(() => !initialSeasonSnap);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [prevUserScope, setPrevUserScope] = useState<string>(
    `${effectiveUserScope ?? "guest"}:${isAuthPending}`
  );

  const abortRef = useRef<AbortController | null>(null);
  const reqGenRef = useRef(0);
  const attemptedErrorKeyRef = useRef<string | null>(null);

  const currentScopeKey = `${effectiveUserScope ?? "guest"}:${isAuthPending}`;
  if (currentScopeKey !== prevUserScope) {
    setPrevUserScope(currentScopeKey);
    const snap =
      hasClientHydrated && !isAuthPending
        ? useLeaderboardCatalogStore.getState().getCachedSeasonSnapshot(effectiveUserScope)
        : null;
    if (snap) {
      setData(snap.data);
      setMessage(null);
      setLoadError(null);
      setLoading(false);
    } else {
      setData(null);
      setMessage(null);
      setLoadError(null);
      setLoading(true);
    }
  }

  const loadSeasonData = useCallback(
    async (forceRefresh = false, attemptKey?: string) => {
      if (isAuthPending) return;
      const store = useLeaderboardCatalogStore.getState();

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const { signal } = controller;
      const currentGen = ++reqGenRef.current;

      const existingSnap = store.getCachedSeasonSnapshot(effectiveUserScope);
      if (!existingSnap) {
        setLoading(true);
      }

      try {
        const res = await store.fetchSeason({
          userId: effectiveUserScope,
          forceRefresh,
          signal,
        });
        if (signal.aborted || reqGenRef.current !== currentGen) return;
        attemptedErrorKeyRef.current = null;
        setLoadError(null);
        setData(res.data);
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError" || reqGenRef.current !== currentGen) {
          return;
        }
        if (!existingSnap) {
          if (attemptKey) {
            attemptedErrorKeyRef.current = attemptKey;
          }
          setLoadError(
            err instanceof Error ? err.message : "Không thể kết nối máy chủ mùa giải."
          );
        }
      } finally {
        if (!signal.aborted && reqGenRef.current === currentGen) {
          setLoading(false);
        }
      }
    },
    [effectiveUserScope, isAuthPending]
  );

  useEffect(() => {
    const store = useLeaderboardCatalogStore.getState();
    store.hydrateLeaderboardSessionCaches();
    store.markClientHydrated();

    if (isAuthPending) {
      return;
    }

    const snap = store.getCachedSeasonSnapshot(effectiveUserScope);
    if (snap) {
      attemptedErrorKeyRef.current = null;
      setData(snap.data);
      setLoadError(null);
      setLoading(false);
      if (snap.isFresh && retryNonce === 0) {
        return;
      }
    }

    // Enforce top-down afterAbove sequence when no cached season exists yet
    if (paused && !snap) return;

    const attemptKey = `${effectiveUserScope ?? "guest"}:${retryNonce}`;
    if (attemptedErrorKeyRef.current === attemptKey) {
      return;
    }

    void loadSeasonData(Boolean(snap?.isStale) || retryNonce > 0, attemptKey);

    return () => {
      abortRef.current?.abort();
    };
  }, [effectiveUserScope, paused, isAuthPending, retryNonce, loadSeasonData]);

  const handleClaim = async () => {
    setClaiming(true);
    setMessage(null);
    try {
      const res = await fetch("/api/season/claim", { method: "POST", credentials: "include" });
      const json = await res.json();
      if (res.ok && json?.success) {
        setMessage(`Đã nhận +${json.data.coinsAwarded} Coins!`);
        if (typeof json.data.coins === "number") updateUserStats?.({ coins: json.data.coins });
        const store = useLeaderboardCatalogStore.getState();
        store.markSeasonCacheStale();
        store.markLeaderboardCachesStale();
        await loadSeasonData(true);
      } else {
        setMessage(json?.error || "Không thể nhận thưởng.");
      }
    } catch {
      setMessage("Lỗi kết nối, vui lòng thử lại.");
    } finally {
      setClaiming(false);
    }
  };

  if (!hasClientHydrated || isAuthPending || (paused && !data && !loadError) || loading) {
    return <LeaderboardSeasonSkeleton />;
  }

  if (loadError && !data) {
    return (
      <div
        role="alert"
        className="p-3 rounded-xl bg-amber-tint border border-amber-accent/35 text-xs font-medium text-amber-text flex items-center justify-between gap-2.5"
      >
        <span className="min-w-0">{loadError}</span>
        <button
          type="button"
          onClick={() => {
            setLoadError(null);
            setLoading(true);
            setRetryNonce((n) => n + 1);
          }}
          className="h-7 px-2.5 rounded-full bg-surface border border-theme hover:border-brand/40 text-[0.6875rem] font-semibold text-main inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3 h-3" aria-hidden="true" />
          <span>Thử lại</span>
        </button>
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
    <section aria-label="Mùa giải và hạng" className="space-y-4 animate-section-reveal">
      {/* Header: Editorial Title + Plain Countdown Text */}
      <div className="flex items-baseline justify-between gap-2">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-sub">
          {season.name}
        </h4>
        <span className="text-xs font-mono text-muted-theme tabular-nums shrink-0">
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
                  <div className="text-[0.6875rem] font-medium text-sub tabular-nums">
                    Xếp #{me.rank} mùa này
                  </div>
                )}
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-lg font-black tabular-nums text-main leading-none">
                {me.xp.toLocaleString("vi-VN")}{" "}
                <span className="text-[0.6875rem] font-bold text-muted-theme">XP</span>
              </div>
            </div>
          </div>

          <div
            className="h-1.5 w-full rounded-full bg-canvas-subtle overflow-hidden"
            role="progressbar"
            aria-valuenow={progress?.percent ?? 0}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-brand transition-all duration-500"
              style={{ width: `${progress?.percent ?? 0}%` }}
            />
          </div>

          <p className="text-xs text-sub">
            {progress?.nextTier ? (
              <>
                Còn{" "}
                <strong className="font-bold text-main tabular-nums">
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
        <p className="text-xs text-sub leading-relaxed">
          Đăng nhập để ghi nhận XP mùa giải và thăng hạng theo từng mốc.
        </p>
      )}

      {/* Unboxed Typographic Tier Ladder (Single-line rows, zero cramped 5-col mini boxes) */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center justify-between text-[0.6875rem] font-bold uppercase tracking-wider text-muted-theme">
          <span>Mốc thăng hạng</span>
          <span>Ngưỡng XP</span>
        </div>

        <ul
          className="divide-y divide-[var(--xp-border)] border-t border-theme"
          aria-label="Các hạng và mốc XP"
        >
          {tiers.map((t) => {
            const isCurrent = Boolean(me && t.id === currentTier.id);
            const tAccent = TIER_TEXT_ACCENT[t.id] || "text-main";

            return (
              <li
                key={t.id}
                className={`py-2 flex items-center justify-between gap-2 text-xs transition-colors ${
                  isCurrent
                    ? "border-l-2 border-l-brand pl-2.5 bg-brand-tint/60 -mx-1 pr-1"
                    : "px-0.5 text-sub"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <TierShieldIcon tierId={t.id} className="w-4 h-4 shrink-0" />
                  <span
                    className={`truncate ${
                      isCurrent ? `font-extrabold ${tAccent}` : "font-semibold text-sub"
                    }`}
                  >
                    {t.name}
                  </span>
                  {isCurrent && (
                    <span className="text-[0.6875rem] font-bold text-brand-text shrink-0">
                      · Hiện tại
                    </span>
                  )}
                </div>

                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    isCurrent
                      ? "font-extrabold text-main"
                      : "text-muted-theme"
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
        <div className="pt-3 border-t border-theme space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <span className="text-sub font-medium">
              {prev.season.name} · Hạng{" "}
              <strong className="font-bold text-main">{prev.tier.name}</strong>
            </span>
            <span className="font-mono font-bold text-amber-text tabular-nums shrink-0">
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
              className="w-full h-10 rounded-full bg-brand hover:bg-brand-hover disabled:opacity-60 text-[var(--color-primary-contrast)] text-xs font-bold transition-colors cursor-pointer"
            >
              {claiming ? "Đang nhận thưởng..." : `Nhận ${prev.rewardCoins} Coins thưởng`}
            </button>
          ) : null}
        </div>
      )}

      {message && (
        <p className="text-xs font-semibold text-brand-text">{message}</p>
      )}
    </section>
  );
};
