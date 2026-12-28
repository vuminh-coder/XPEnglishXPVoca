"use client";

export const ACTIVE_STORAGE_USER_KEY = "xp_voca_active_userId";

function getBrowserStorage(storageType: "local" | "session"): Storage | null {
  try {
    if (storageType === "session") {
      if (typeof window !== "undefined" && typeof window.sessionStorage !== "undefined") {
        return window.sessionStorage;
      }
      if (typeof sessionStorage !== "undefined") {
        return sessionStorage;
      }
      return null;
    }

    if (typeof window !== "undefined" && typeof window.localStorage !== "undefined") {
      return window.localStorage;
    }
    if (typeof localStorage !== "undefined") {
      return localStorage;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Resolves the active user identifier synchronously from localStorage when not passed explicitly.
 * Falls back to `"local_user"` for anonymous guest visitors.
 */
export function resolveActiveStorageUserId(explicitUserId?: string | null): string {
  const cleaned = typeof explicitUserId === "string" ? explicitUserId.trim() : "";
  if (cleaned) return cleaned;

  const store = getBrowserStorage("local");
  if (store) {
    try {
      const active = store.getItem(ACTIVE_STORAGE_USER_KEY)?.trim();
      if (active) return active;
    } catch {}
  }
  return "local_user";
}

/** Returns true if the supplied user identifier represents a signed-in account. */
export function isAuthenticatedStorageUser(userId?: string | null): boolean {
  const id = typeof userId === "string" ? userId.trim() : "";
  return Boolean(
    id &&
      id !== "local_user" &&
      id !== "guest" &&
      id !== "u1" &&
      !id.startsWith("local_user") &&
      !id.startsWith("guest")
  );
}

/**
 * Builds a user-scoped key (`${baseKey}_${userId}`) to prevent cross-account cache leakage.
 */
export function getScopedStorageKey(baseKey: string, explicitUserId?: string | null): string {
  return `${baseKey}_${resolveActiveStorageUserId(explicitUserId)}`;
}

/**
 * Reads a user-scoped item from Web Storage. Optional legacy fallback applies only to guests.
 */
export function readScopedStorageItem(
  baseKey: string,
  explicitUserId?: string | null,
  storageType: "local" | "session" = "local",
  allowGuestLegacyFallback = false
): string | null {
  const store = getBrowserStorage(storageType);
  if (!store || typeof store.getItem !== "function") return null;

  try {
    const uid = resolveActiveStorageUserId(explicitUserId);
    const scopedValue = store.getItem(`${baseKey}_${uid}`);
    if (scopedValue !== null) return scopedValue;

    if (allowGuestLegacyFallback && !isAuthenticatedStorageUser(uid)) {
      return store.getItem(baseKey);
    }
    return null;
  } catch {
    return null;
  }
}

/** Writes a user-scoped item to Web Storage cleanly without throwing in private mode. */
export function writeScopedStorageItem(
  baseKey: string,
  value: string,
  explicitUserId?: string | null,
  storageType: "local" | "session" = "local"
): void {
  const store = getBrowserStorage(storageType);
  if (!store || typeof store.setItem !== "function") return;

  try {
    store.setItem(getScopedStorageKey(baseKey, explicitUserId), value);
  } catch {}
}

/** Removes a user-scoped item from Web Storage cleanly. */
export function removeScopedStorageItem(
  baseKey: string,
  explicitUserId?: string | null,
  storageType: "local" | "session" = "local"
): void {
  const store = getBrowserStorage(storageType);
  if (!store || typeof store.removeItem !== "function") return;

  try {
    store.removeItem(getScopedStorageKey(baseKey, explicitUserId));
  } catch {}
}

const sessionCleanupCallbacks = new Set<() => void>();

/** Registers a synchronous in-memory cleanup handler invoked on account switch or logout. */
export function registerUserSessionCleanup(callback: () => void): () => void {
  sessionCleanupCallbacks.add(callback);
  return () => {
    sessionCleanupCallbacks.delete(callback);
  };
}

/**
 * Clears in-memory and Web Storage Roadmap / StudyPlan state when switching accounts or logging out (RM-03).
 */
export function clearUserRoadmapLocalStorage(prevUserId?: string | null): void {
  sessionCleanupCallbacks.forEach((cb) => {
    try {
      cb();
    } catch {}
  });

  const store = getBrowserStorage("local");
  if (!store) return;

  try {
    store.removeItem("xp_ziczac_completed_steps");
    store.removeItem("xp_ziczac_step_sessions");
    store.removeItem("xp_voca_study_plan_local_user");

    const cleanPrev = typeof prevUserId === "string" ? prevUserId.trim() : "";
    if (cleanPrev) {
      store.removeItem(`xp_ziczac_completed_steps_${cleanPrev}`);
      store.removeItem(`xp_ziczac_step_sessions_${cleanPrev}`);
      store.removeItem(`xp_voca_study_plan_${cleanPrev}`);
    }

    const keysToDelete: string[] = [];
    for (let i = 0; i < store.length; i++) {
      const k = typeof store.key === "function" ? store.key(i) : null;
      if (!k) continue;
      if (
        k.startsWith("xp_roadmap_vocab_bridge_local_user_") ||
        k.startsWith("xp_ziczac_rewarded_steps_") ||
        (cleanPrev && k.startsWith(`xp_roadmap_vocab_bridge_${cleanPrev}_`))
      ) {
        keysToDelete.push(k);
      }
    }
    for (const k of keysToDelete) {
      store.removeItem(k);
    }
  } catch {}
}

/** Clears scoped study-room localStorage keys belonging to a user on logout. */
export function clearUserStudyRoomLocalStorageKeys(userId?: string | null): void {
  const cleanId = typeof userId === "string" ? userId.trim() : "";
  const store = getBrowserStorage("local");
  if (!store || !cleanId || !isAuthenticatedStorageUser(cleanId)) return;

  try {
    store.removeItem(`xp_study_rooms_cache_${cleanId}`);
    store.removeItem(`xp_active_study_room_${cleanId}`);
    store.removeItem(`xp_study_rooms_category_${cleanId}`);
    for (let i = store.length - 1; i >= 0; i--) {
      const key = typeof store.key === "function" ? store.key(i) : null;
      if (key && key.startsWith("xp_study_room_messages_") && key.endsWith(`_${cleanId}`)) {
        store.removeItem(key);
      }
    }
  } catch {}
}

/** Clears scoped MyVideo Web Storage and SWR keys without pulling heavy preset datasets. */
export function clearUserMyVideoLocalStorageKeys(userId?: string | null): void {
  const uid = typeof userId === "string" ? userId.trim() : "";
  const session = getBrowserStorage("session");
  if (session) {
    try {
      session.removeItem("xp_swr_myvideo_workspace_v1");
      session.removeItem("xp_swr_myvideo_cards_v1");
    } catch {}
  }

  if (!uid) return;
  const local = getBrowserStorage("local");
  if (local) {
    const keysToRemove = [
      `xp_voca_my_videos_${uid}`,
      `xp_voca_my_videos_deleted_${uid}`,
      `xp_voca_video_dict_rewards_${uid}`,
      `xp_voca_video_shadow_rewards_${uid}`,
      `xp_voca_video_dict_done_${uid}`,
      `xp_voca_video_quiz_done_${uid}`,
    ];
    for (const key of keysToRemove) {
      try {
        local.removeItem(key);
      } catch {}
    }
  }
  if (session) {
    try {
      const studySetSuffix = `_${uid}`;
      for (let i = session.length - 1; i >= 0; i--) {
        const sKey = typeof session.key === "function" ? session.key(i) : null;
        if (sKey && sKey.startsWith("xp_video_study_set_") && sKey.endsWith(studySetSuffix)) {
          session.removeItem(sKey);
        }
      }
    } catch {}
  }
}
