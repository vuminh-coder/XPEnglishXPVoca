import { useNotificationStore } from "./notificationStore";

export type CanonicalTelemetrySkill =
  | "dictation"
  | "shadowing"
  | "speaking"
  | "vocab"
  | "writing";

export interface XpQueueBucket {
  xp: number;
  minutes: number;
  lastFlush: number;
  retries: number;
  updatedAt?: number;
}

export interface TelemetryFlushCallbacks {
  getCurrentUserId: () => string | null | undefined;
  onSyncedStats: (stats: Record<string, unknown>) => void;
  onRevertDelta: (revertedXp: number, revertedMinutes: number) => void;
}

export const MAX_TELEMETRY_CHUNK_XP = 50;
export const MAX_TELEMETRY_CHUNK_MINUTES = 30;
export const TELEMETRY_DEBOUNCE_MS = 5_000;
export const TELEMETRY_RETRY_BASE_MS = 5_000;
export const MAX_TELEMETRY_RETRIES = 3;
export const TELEMETRY_QUEUE_TTL_MS = 24 * 60 * 60 * 1000;
const TELEMETRY_TOAST_COOLDOWN_MS = 30_000;
let currentAdaptiveDebounceMs = TELEMETRY_DEBOUNCE_MS;

export function getXpQueueStorageKey(userId: string): string {
  return `xp_queue_${userId}`;
}

export function normalizeQueueSkill(rawSkill: string | undefined | null): CanonicalTelemetrySkill {
  if (!rawSkill) return "vocab";
  const s = String(rawSkill).toLowerCase().trim();
  if (s.includes("dictation") || s.includes("nghe") || s.includes("listening")) return "dictation";
  if (s.includes("shadowing") || s.includes("nhại")) return "shadowing";
  if (s.includes("speaking") || s.includes("nói")) return "speaking";
  if (s.includes("writing") || s.includes("viết") || s.includes("grammar")) return "writing";
  return "vocab";
}

const telemetryLimitToastAt: Record<string, number> = {};

export function notifyTelemetryLimitToast(
  kind: "rate_limit" | "daily_quota",
  customMessage?: string
): void {
  if (typeof window === "undefined") return;
  const now = Date.now();
  if (now - (telemetryLimitToastAt[kind] || 0) < TELEMETRY_TOAST_COOLDOWN_MS) {
    return;
  }
  telemetryLimitToastAt[kind] = now;
  const addToast = useNotificationStore.getState().addToast;
  if (kind === "rate_limit") {
    addToast({
      type: "warning",
      title: "Thao tác nhận XP quá nhanh",
      message:
        customMessage ||
        "Bạn đang gửi yêu cầu quá nhanh (tối đa 12 lượt/phút). Hệ thống đã giữ lại hàng đợi để đồng bộ lại.",
      duration: 4000,
    });
  } else {
    addToast({
      type: "info",
      title: "Đã đạt giới hạn thưởng tự động hôm nay",
      message:
        customMessage ||
        "Bạn đã đạt trần ghi nhận tự động hôm nay (500 XP / 180 phút). Tiến độ học vẫn tiếp tục bình thường.",
      duration: 4500,
    });
  }
}

const queueByUser = new Map<string, Map<CanonicalTelemetrySkill, XpQueueBucket>>();
const debounceTimers = new Map<string, ReturnType<typeof setTimeout>>();
const inFlightFlushes = new Map<string, Promise<void>>();
let registeredCallbacks: TelemetryFlushCallbacks | null = null;
let lifecycleListenersRegistered = false;

export function setTelemetryFlushCallbacks(callbacks: TelemetryFlushCallbacks): void {
  registeredCallbacks = callbacks;
}

function isBucketExpired(updatedAt: unknown, now = Date.now()): boolean {
  return (
    typeof updatedAt === "number" &&
    Number.isFinite(updatedAt) &&
    updatedAt > 0 &&
    now - updatedAt > TELEMETRY_QUEUE_TTL_MS
  );
}

function getOrLoadUserQueue(userId: string): Map<CanonicalTelemetrySkill, XpQueueBucket> {
  const existing = queueByUser.get(userId);
  if (existing) {
    let expiredInMemory = false;
    const now = Date.now();
    for (const [skill, bucket] of existing.entries()) {
      if (isBucketExpired(bucket.updatedAt, now)) {
        existing.delete(skill);
        expiredInMemory = true;
      }
    }
    if (expiredInMemory) {
      queueByUser.set(userId, existing);
      persistUserQueue(userId);
    }
    return existing;
  }

  const loaded = new Map<CanonicalTelemetrySkill, XpQueueBucket>();
  let expiredOnLoad = false;
  const now = Date.now();
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(getXpQueueStorageKey(userId));
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, Partial<XpQueueBucket>>;
        if (parsed && typeof parsed === "object") {
          for (const [k, v] of Object.entries(parsed)) {
            if (isBucketExpired(v?.updatedAt, now)) {
              expiredOnLoad = true;
              continue;
            }
            const skill = normalizeQueueSkill(k);
            const xp = Math.max(0, Math.round(Number(v?.xp) || 0));
            const minutes = Math.max(0, Math.round(Number(v?.minutes) || 0));
            if (xp > 0 || minutes > 0) {
              loaded.set(skill, {
                xp,
                minutes,
                lastFlush: Number(v?.lastFlush) || 0,
                retries: Math.max(0, Math.round(Number(v?.retries) || 0)),
                ...(typeof v?.updatedAt === "number" && Number.isFinite(v.updatedAt) && v.updatedAt > 0
                  ? { updatedAt: v.updatedAt }
                  : {}),
              });
            }
          }
        }
      }
    } catch {
      // Ignore corrupt queue payload
    }
  }
  queueByUser.set(userId, loaded);
  if (expiredOnLoad) {
    persistUserQueue(userId);
  }
  return loaded;
}

function persistUserQueue(userId: string): void {
  if (typeof window === "undefined") return;
  const map = queueByUser.get(userId);
  const key = getXpQueueStorageKey(userId);
  try {
    if (!map || map.size === 0) {
      localStorage.removeItem(key);
      return;
    }
    const obj: Record<string, XpQueueBucket> = {};
    for (const [skill, entry] of map.entries()) {
      if (entry.xp > 0 || entry.minutes > 0) {
        obj[skill] = entry;
      }
    }
    if (Object.keys(obj).length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(obj));
    }
  } catch {
    // Ignore storage quota issues
  }
}

function clearUserDebounceTimer(userId: string): void {
  const timer = debounceTimers.get(userId);
  if (timer !== undefined) {
    clearTimeout(timer);
    debounceTimers.delete(userId);
  }
}

function scheduleFlush(userId: string, delayMs: number): void {
  clearUserDebounceTimer(userId);
  const timer = setTimeout(() => {
    debounceTimers.delete(userId);
    void flushXpTelemetryQueue(userId);
  }, delayMs);
  debounceTimers.set(userId, timer);
}

/**
 * Registers browser page-exit and visibility listeners once so pending XP/minutes chunks
 * are flushed via `keepalive: true` on tab close, hide, or reload recovery.
 */
export function ensureTelemetryLifecycleListeners(): void {
  if (typeof window === "undefined" || lifecycleListenersRegistered) return;
  lifecycleListenersRegistered = true;

  const handleBackgroundOrUnload = (isUnload: boolean) => {
    const activeId =
      registeredCallbacks?.getCurrentUserId() ||
      localStorage.getItem("xp_voca_active_userId") ||
      "";
    if (!activeId || activeId === "local_user" || activeId.startsWith("local_user")) {
      return;
    }
    void flushXpTelemetryQueue(activeId, { keepalive: true, unload: isUnload });
  };

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") {
        handleBackgroundOrUnload(false);
      }
    });
  }
  window.addEventListener("pagehide", () => handleBackgroundOrUnload(true));
  window.addEventListener("beforeunload", () => handleBackgroundOrUnload(true));
}

/**
 * Enqueues earned XP or practice minutes grouped by normalized skill, persists immediately
 * to `localStorage["xp_queue_<userId>"]`, and triggers debounced or threshold-based flushing.
 */
export function enqueueXpTelemetry(
  userId: string,
  skill: string | undefined | null,
  xpDelta: number,
  minutesDelta: number
): void {
  const safeXp = Math.max(0, Math.round(xpDelta));
  const safeMinutes = Math.max(0, Math.round(minutesDelta));
  if (safeXp === 0 && safeMinutes === 0) return;

  ensureTelemetryLifecycleListeners();
  const normSkill = normalizeQueueSkill(skill);
  const userQueue = getOrLoadUserQueue(userId);
  const current = userQueue.get(normSkill) || {
    xp: 0,
    minutes: 0,
    lastFlush: 0,
    retries: 0,
  };

  const next: XpQueueBucket = {
    xp: current.xp + safeXp,
    minutes: current.minutes + safeMinutes,
    lastFlush: current.lastFlush,
    retries: 0,
    updatedAt: Date.now(),
  };
  userQueue.set(normSkill, next);
  persistUserQueue(userId);

  if (next.xp >= MAX_TELEMETRY_CHUNK_XP || next.minutes >= MAX_TELEMETRY_CHUNK_MINUTES) {
    clearUserDebounceTimer(userId);
    void flushXpTelemetryQueue(userId);
  } else {
    scheduleFlush(userId, currentAdaptiveDebounceMs);
  }
}

/**
 * Recovers and flushes any persisted `localStorage["xp_queue_<userId>"]` entries
 * (for example after a previous tab crash or unexpected reload).
 */
export function hydrateAndFlushXpQueue(userId: string): void {
  if (!userId || userId === "local_user" || userId.startsWith("local_user")) return;
  ensureTelemetryLifecycleListeners();
  const queue = getOrLoadUserQueue(userId);
  if (queue.size > 0) {
    void flushXpTelemetryQueue(userId);
  }
}

/**
 * Clears in-memory and persisted queue entries for a user (used on logout or test teardown).
 */
export function resetXpTelemetryQueue(userId?: string): void {
  if (userId) {
    clearUserDebounceTimer(userId);
    queueByUser.delete(userId);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(getXpQueueStorageKey(userId));
      } catch {}
    }
    return;
  }
  for (const id of debounceTimers.keys()) {
    clearUserDebounceTimer(id);
  }
  queueByUser.clear();
  for (const k of Object.keys(telemetryLimitToastAt)) {
    delete telemetryLimitToastAt[k];
  }
  currentAdaptiveDebounceMs = TELEMETRY_DEBOUNCE_MS;
}

/**
 * Drains queued skill buckets in `<= 50 XP / 30 min` chunks to `/api/user/activity-award`.
 * Handles retries (up to 3x), HTTP 429 backoff, quotaReached rollback/toast, and keepalive unload.
 */
export async function flushXpTelemetryQueue(
  userId: string,
  options: { keepalive?: boolean; unload?: boolean } = {}
): Promise<void> {
  if (!userId || userId === "local_user" || userId.startsWith("local_user")) return;
  if (typeof fetch !== "function") return;

  if (options.unload) {
    clearUserDebounceTimer(userId);
    const userQueue = getOrLoadUserQueue(userId);
    if (userQueue.size === 0) return;

    const snapshots = Array.from(userQueue.entries());
    userQueue.clear();
    persistUserQueue(userId);

    for (const [skill, entry] of snapshots) {
      let remXp = entry.xp;
      let remMin = entry.minutes;
      while (remXp > 0 || remMin > 0) {
        const chunkXp = Math.min(MAX_TELEMETRY_CHUNK_XP, remXp);
        const chunkMin = Math.min(MAX_TELEMETRY_CHUNK_MINUTES, remMin);
        remXp -= chunkXp;
        remMin -= chunkMin;
        try {
          void fetch("/api/user/activity-award", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            keepalive: true,
            body: JSON.stringify({
              ...(chunkXp > 0 ? { xp: chunkXp } : {}),
              ...(chunkMin > 0 ? { minutes: chunkMin } : {}),
              skill,
            }),
          }).catch(() => {});
        } catch {}
      }
    }
    return;
  }

  const existingFlight = inFlightFlushes.get(userId);
  if (existingFlight) {
    return existingFlight;
  }

  const runFlush = (async () => {
    clearUserDebounceTimer(userId);
    const userQueue = getOrLoadUserQueue(userId);
    if (userQueue.size === 0) return;

    let shouldRescheduleDelay: number | null = null;
    let stopDrainingFurtherSkills = false;
    const skills = Array.from(userQueue.keys());

    for (const skill of skills) {
      if (stopDrainingFurtherSkills) break;
      while (true) {
        const entry = userQueue.get(skill);
        if (!entry || (entry.xp <= 0 && entry.minutes <= 0)) {
          userQueue.delete(skill);
          persistUserQueue(userId);
          break;
        }

        const chunkXp = Math.min(MAX_TELEMETRY_CHUNK_XP, entry.xp);
        const chunkMin = Math.min(MAX_TELEMETRY_CHUNK_MINUTES, entry.minutes);

        try {
          const res = await fetch("/api/user/activity-award", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            ...(options.keepalive ? { keepalive: true } : {}),
            body: JSON.stringify({
              ...(chunkXp > 0 ? { xp: chunkXp } : {}),
              ...(chunkMin > 0 ? { minutes: chunkMin } : {}),
              skill,
            }),
          });
          const json = await res.json().catch(() => null);
          const isSameActiveUser =
            !registeredCallbacks || registeredCallbacks.getCurrentUserId() === userId;

          if (res.status === 429) {
            notifyTelemetryLimitToast("rate_limit", json?.error);
            currentAdaptiveDebounceMs = Math.min(20_000, currentAdaptiveDebounceMs * 2);
            const nextRetries = entry.retries + 1;
            if (nextRetries >= MAX_TELEMETRY_RETRIES) {
              const dropXp = entry.xp;
              const dropMin = entry.minutes;
              userQueue.delete(skill);
              persistUserQueue(userId);
              if (isSameActiveUser) {
                registeredCallbacks?.onRevertDelta(dropXp, dropMin);
              }
            } else {
              userQueue.set(skill, { ...entry, retries: nextRetries, updatedAt: Date.now() });
              persistUserQueue(userId);
              const backoff = Math.min(30_000, TELEMETRY_RETRY_BASE_MS * Math.pow(2, nextRetries));
              shouldRescheduleDelay =
                shouldRescheduleDelay === null ? backoff : Math.max(shouldRescheduleDelay, backoff);
            }
            stopDrainingFurtherSkills = true;
            break;
          }

          if (res.status >= 500 || !res.ok) {
            const nextRetries = entry.retries + 1;
            if (nextRetries >= MAX_TELEMETRY_RETRIES) {
              const dropXp = entry.xp;
              const dropMin = entry.minutes;
              userQueue.delete(skill);
              persistUserQueue(userId);
              if (isSameActiveUser) {
                registeredCallbacks?.onRevertDelta(dropXp, dropMin);
              }
            } else {
              userQueue.set(skill, { ...entry, retries: nextRetries, updatedAt: Date.now() });
              persistUserQueue(userId);
              shouldRescheduleDelay =
                shouldRescheduleDelay === null
                  ? TELEMETRY_RETRY_BASE_MS
                  : Math.max(shouldRescheduleDelay, TELEMETRY_RETRY_BASE_MS);
            }
            break;
          }

          if (json?.quotaReached) {
            const dropXp = entry.xp;
            const dropMin = entry.minutes;
            userQueue.delete(skill);
            persistUserQueue(userId);
            notifyTelemetryLimitToast("daily_quota", json?.message);
            if (isSameActiveUser) {
              registeredCallbacks?.onRevertDelta(dropXp, dropMin);
            }
            break;
          }

          // Success: deduct chunk from persisted queue and sync authoritative server stats
          const latest = userQueue.get(skill);
          if (latest) {
            const remXp = Math.max(0, latest.xp - chunkXp);
            const remMin = Math.max(0, latest.minutes - chunkMin);
            if (remXp === 0 && remMin === 0) {
              userQueue.delete(skill);
            } else {
              userQueue.set(skill, {
                xp: remXp,
                minutes: remMin,
                lastFlush: Date.now(),
                retries: 0,
                updatedAt: Date.now(),
              });
            }
            currentAdaptiveDebounceMs = TELEMETRY_DEBOUNCE_MS;
            persistUserQueue(userId);
          }

          if (isSameActiveUser && json?.success && json?.data) {
            registeredCallbacks?.onSyncedStats(json.data);
          }
        } catch {
          const nextRetries = entry.retries + 1;
          if (nextRetries >= MAX_TELEMETRY_RETRIES) {
            const dropXp = entry.xp;
            const dropMin = entry.minutes;
            userQueue.delete(skill);
            persistUserQueue(userId);
            if (!registeredCallbacks || registeredCallbacks.getCurrentUserId() === userId) {
              registeredCallbacks?.onRevertDelta(dropXp, dropMin);
            }
          } else {
            userQueue.set(skill, { ...entry, retries: nextRetries, updatedAt: Date.now() });
            persistUserQueue(userId);
            shouldRescheduleDelay =
              shouldRescheduleDelay === null
                ? TELEMETRY_RETRY_BASE_MS
                : Math.max(shouldRescheduleDelay, TELEMETRY_RETRY_BASE_MS);
          }
          break;
        }
      }
    }

    if (shouldRescheduleDelay !== null && userQueue.size > 0) {
      scheduleFlush(userId, shouldRescheduleDelay);
    }
  })().finally(() => {
    inFlightFlushes.delete(userId);
  });

  inFlightFlushes.set(userId, runFlush);
  return runFlush;
}
