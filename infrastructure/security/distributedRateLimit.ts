import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";
import { sharedStore } from "@/infrastructure/cache/sharedStore";

interface DistributedRateRecord {
  count: number;
  resetAt: number;
}

/**
 * Checks per-user / per-IP rate limits using in-memory fast rejection backed by
 * distributed `sharedStore` (Upstash Redis -> Postgres EphemeralState -> RAM fallback),
 * closing multi-isolate serverless counter bypasses.
 */
export async function isDistributedRateLimited(
  key: string,
  limit: number,
  windowMs: number
): Promise<boolean> {
  const localCheck = memoryRateLimiter.check(`rl:${key}`, limit, windowMs);
  if (!localCheck.allowed) {
    return true;
  }

  const shouldBypassDbStoreInOfflineUnitTest =
    Boolean(process.env.VITEST) &&
    !process.env.UPSTASH_REDIS_REST_URL &&
    process.env.ALLOW_DISTRIBUTED_RL_IN_TEST !== "true";
  if (shouldBypassDbStoreInOfflineUnitTest) {
    return false;
  }

  // Skip remote DB hop in fast unit/mocked runs where EphemeralState table is absent or unconfigured
  const distKey = `rl_dist:${key}`;
  try {
    const now = Date.now();
    const ttlSeconds = Math.max(1, Math.ceil(windowMs / 1000));
    const current = await sharedStore.get<DistributedRateRecord>(distKey);

    if (!current || typeof current.resetAt !== "number" || current.resetAt <= now) {
      await sharedStore.set<DistributedRateRecord>(
        distKey,
        { count: 1, resetAt: now + windowMs },
        ttlSeconds
      );
      return false;
    }

    if (current.count >= limit) {
      return true;
    }

    const remainingTtl = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
    await sharedStore.set<DistributedRateRecord>(
      distKey,
      { count: current.count + 1, resetAt: current.resetAt },
      remainingTtl
    );
    return false;
  } catch {
    // Graceful degradation: rely on in-memory limiter when backing store is transiently offline
    return false;
  }
}
