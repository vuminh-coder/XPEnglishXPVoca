"use client";

import { getScopedStorageKey, readScopedStorageItem } from "@/shared/utils/storageKeys";

export interface GameRecordData {
  bestScore: number;
  maxStreak: number;
  lastPlayedAt?: string;
}

const STORAGE_KEY = "xp_games_best_records";
export const GAME_RECORD_UPDATED_EVENT = "xp-game-record-updated";

export function getAllBestRecords(): Record<string, GameRecordData> {
  if (typeof window === "undefined" && typeof localStorage === "undefined") return {};
  try {
    const raw = readScopedStorageItem(STORAGE_KEY, null, "local", true);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getBestRecord(gameType: string): GameRecordData {
  const records = getAllBestRecords();
  return records[gameType] || { bestScore: 0, maxStreak: 0 };
}

export function updateBestRecord(
  gameType: string,
  score: number,
  combo: number = 0
): { isNewBest: boolean; bestScore: number } {
  if (typeof window === "undefined" && typeof localStorage === "undefined") {
    return { isNewBest: false, bestScore: score };
  }
  try {
    const records = getAllBestRecords();
    const current = records[gameType] || { bestScore: 0, maxStreak: 0 };

    const isNewBest = score > current.bestScore;
    const updated: GameRecordData = {
      bestScore: Math.max(score, current.bestScore),
      maxStreak: Math.max(combo, current.maxStreak),
      lastPlayedAt: new Date().toISOString(),
    };

    records[gameType] = updated;
    localStorage.setItem(getScopedStorageKey(STORAGE_KEY), JSON.stringify(records));

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(GAME_RECORD_UPDATED_EVENT, {
          detail: { gameType, record: updated },
        })
      );
    }

    return { isNewBest, bestScore: updated.bestScore };
  } catch {
    return { isNewBest: false, bestScore: score };
  }
}

/** Clears scoped mini-game high-score records for a user on logout. */
export function clearUserGameRecordsLocalStorage(userId?: string | null): void {
  const cleanId = typeof userId === "string" ? userId.trim() : "";
  if (typeof window === "undefined" && typeof localStorage === "undefined") return;
  if (!cleanId) return;
  try {
    localStorage.removeItem(`${STORAGE_KEY}_${cleanId}`);
  } catch {}
}
