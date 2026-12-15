"use client";

import { getLocalDateString } from "@/shared/utils/dateUtils";
import {
  registerUserSessionCleanup,
  resolveActiveStorageUserId,
} from "@/shared/utils/storageKeys";

const STORAGE_KEY_PREFIX = "xp_quick_vocab_reward";
const MAX_DAILY_GUARD_ITEMS = 500;

// Fast in-memory guard backing + cross-reload localStorage persistence per (userId, +07:00 date)
const memoryClaimedKeys = new Set<string>();

function getStorageKey(userId: string, dateVn: string): string {
  return `${STORAGE_KEY_PREFIX}_${userId}_${dateVn}`;
}

function readStoredTokens(storageKey: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string" && item.length > 0)
      : [];
  } catch {
    return [];
  }
}

/**
 * Checks whether a vocab reward token (e.g. `quiz:themeId`, `learn:vocabId`, `srs:vocabId`)
 * has already been granted for this user on the current Vietnam (+07:00) calendar day.
 */
export function hasVocabXpRewardClaimed(
  explicitUserId: string | undefined | null,
  scopeToken: string,
  now: Date = new Date()
): boolean {
  const uid = resolveActiveStorageUserId(explicitUserId);
  const dateVn = getLocalDateString(now);
  const compositeKey = `${uid}:${dateVn}:${scopeToken}`;
  if (memoryClaimedKeys.has(compositeKey)) {
    return true;
  }

  const stored = readStoredTokens(getStorageKey(uid, dateVn));
  if (stored.includes(scopeToken)) {
    memoryClaimedKeys.add(compositeKey);
    return true;
  }
  return false;
}

/**
 * Records a granted vocab XP reward token in memory and localStorage (`xp_quick_vocab_reward_<userId>_<YYYY-MM-DD>`),
 * preventing refresh (F5) XP farming while staying isolated per account and cleaned up on logout.
 */
export function markVocabXpRewardClaimed(
  explicitUserId: string | undefined | null,
  scopeToken: string,
  now: Date = new Date()
): void {
  const uid = resolveActiveStorageUserId(explicitUserId);
  const dateVn = getLocalDateString(now);
  const compositeKey = `${uid}:${dateVn}:${scopeToken}`;
  memoryClaimedKeys.add(compositeKey);

  if (typeof window === "undefined") return;
  try {
    const storageKey = getStorageKey(uid, dateVn);
    const existing = readStoredTokens(storageKey);
    if (existing.includes(scopeToken)) return;
    const next = [...existing, scopeToken].slice(-MAX_DAILY_GUARD_ITEMS);
    window.localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {}
}

/**
 * Clears in-memory vocab XP reward guards on account switch, logout, or unit test teardown.
 */
export function resetVocabXpRewardGuards(): void {
  memoryClaimedKeys.clear();
}

registerUserSessionCleanup(resetVocabXpRewardGuards);
