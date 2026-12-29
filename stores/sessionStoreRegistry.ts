/**
 * Lightweight zero-dependency lifecycle registry for Zustand stores.
 *
 * Allows `userStore` and `vocabularyStore` to notify domain caches across the app
 * without statically importing heavyweight domain datasets (13+ MB of listening
 * transcripts, reading passages, video presets, vocab decks) into the shared
 * dashboard layout bundle. Any store loaded in the browser or unit tests
 * registers its synchronous hooks at module init time.
 */

export interface AccountChangePayload {
  nextUserId: string;
  isSameAccount: boolean;
  isSameRealAccountF5: boolean;
  existingUserId?: string | null;
}

export type ActivityStaleScope = "xp" | "time" | "profile" | "shop";

export interface SessionStoreLifecycleHooks {
  onPurgeSession?: (prevUserId?: string | null) => void;
  onAccountChanged?: (payload: AccountChangePayload) => void;
  onSyncOwnerUser?: (nextUserId: string | null) => void;
  onActivityStale?: (userId: string, scope: ActivityStaleScope) => void;
  onMarkVocabCachesStale?: () => void;
  onCheckPrefetchFreshness?: (
    cleanHref: string,
    endpoint: string,
    userId?: string | null
  ) => boolean | undefined;
}

const registeredStores = new Map<string, SessionStoreLifecycleHooks>();

export function registerSessionStoreHooks(
  storeId: string,
  hooks: SessionStoreLifecycleHooks
): void {
  registeredStores.set(storeId, hooks);
}

export function notifyPurgeRegisteredStores(prevUserId?: string | null): void {
  for (const hooks of registeredStores.values()) {
    hooks.onPurgeSession?.(prevUserId);
  }
}

export function notifyAccountChangedRegisteredStores(payload: AccountChangePayload): void {
  for (const hooks of registeredStores.values()) {
    hooks.onAccountChanged?.(payload);
  }
}

export function notifySyncOwnerRegisteredStores(nextUserId: string | null): void {
  for (const hooks of registeredStores.values()) {
    hooks.onSyncOwnerUser?.(nextUserId);
  }
}

export function notifyActivityStaleRegisteredStores(
  userId: string,
  scope: ActivityStaleScope
): void {
  for (const hooks of registeredStores.values()) {
    hooks.onActivityStale?.(userId, scope);
  }
}

export function notifyMarkVocabCachesStale(): void {
  for (const hooks of registeredStores.values()) {
    hooks.onMarkVocabCachesStale?.();
  }
}

export function hasFreshRegisteredPrefetchCache(
  cleanHref: string,
  endpoint: string,
  userId?: string | null
): boolean {
  for (const hooks of registeredStores.values()) {
    if (hooks.onCheckPrefetchFreshness?.(cleanHref, endpoint, userId)) {
      return true;
    }
  }
  return false;
}
