import { prisma } from "@/infrastructure/database/prisma";
import { getUpstashConfig, upstashPipeline } from "@/infrastructure/cache/sharedStore";
import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";

export interface DistributedRateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

export interface DistributedRateLimitOptions {
  keyPrefix?: string;
  useDatabaseFallback?: boolean;
  respectOfflineVitestBypass?: boolean;
}

function shouldBypassDbInOfflineTest(respectOfflineVitestBypass: boolean): boolean {
  return (
    respectOfflineVitestBypass &&
    Boolean(process.env.VITEST) &&
    !getUpstashConfig() &&
    process.env.ALLOW_DISTRIBUTED_RL_IN_TEST !== "true"
  );
}

/**
 * Serverless-safe atomic fixed-window distributed rate limiter.
 * Execution order:
 *   1. Upstash Redis atomic pipeline (`INCR` + `PEXPIRE NX`) with timeout
 *   2. Atomic PostgreSQL `ephemeral_states` UPSERT (`ON CONFLICT DO UPDATE`)
 *   3. Bounded in-memory rate limiter fallback
 */
export async function checkDistributedRateLimitResult(
  key: string,
  limit: number,
  windowMs: number,
  options: DistributedRateLimitOptions = {}
): Promise<DistributedRateLimitResult> {
  const safeLimit = Math.max(1, Math.trunc(limit));
  const safeWindowMs = Math.max(1000, Math.trunc(windowMs));
  const keyPrefix = options.keyPrefix || "rl_dist";
  const useDatabaseFallback = options.useDatabaseFallback ?? true;
  const respectOfflineVitestBypass = options.respectOfflineVitestBypass ?? true;

  if (shouldBypassDbInOfflineTest(respectOfflineVitestBypass)) {
    return memoryRateLimiter.check(`rl:${key}`, safeLimit, safeWindowMs);
  }

  const nowMs = Date.now();
  const windowId = Math.floor(nowMs / safeWindowMs);
  const scopedKey = `${keyPrefix}:${key}:${windowId}`;
  const resetSeconds = Math.max(
    1,
    Math.ceil(((windowId + 1) * safeWindowMs - nowMs) / 1000)
  );
  const expiresAt = new Date((windowId + 1) * safeWindowMs);

  // 1. Atomic Upstash Redis fixed-window counter
  if (getUpstashConfig()) {
    try {
      const results = await upstashPipeline<number>([
        ["INCR", scopedKey],
        ["PEXPIRE", scopedKey, safeWindowMs, "NX"],
      ]);
      const count = Number(results?.[0]?.result ?? 0);
      if (Number.isFinite(count) && count > 0) {
        return {
          allowed: count <= safeLimit,
          limit: safeLimit,
          remaining: Math.max(0, safeLimit - count),
          resetSeconds,
        };
      }
    } catch {
      // Fall through cleanly to Postgres-backed atomic limiter or bounded RAM limiter
    }
  }

  // 2. Atomic PostgreSQL `ephemeral_states` fixed-window counter
  if (useDatabaseFallback) {
    const rawExecutor = (
      prisma as unknown as {
        $queryRawUnsafe?: <T>(query: string, ...values: unknown[]) => Promise<T>;
      }
    )?.$queryRawUnsafe;

    if (typeof rawExecutor === "function") {
      try {
        const rows = await rawExecutor<Array<{ value_json?: string }>>(
          `INSERT INTO "ephemeral_states" ("key", "value_json", "expires_at", "updated_at")
           VALUES ($1, '1', $2, NOW())
           ON CONFLICT ("key") DO UPDATE
           SET "value_json" = CASE
               WHEN "ephemeral_states"."expires_at" <= NOW() THEN '1'
               ELSE ((COALESCE(NULLIF("ephemeral_states"."value_json", ''), '0')::int) + 1)::text
             END,
             "expires_at" = CASE
               WHEN "ephemeral_states"."expires_at" <= NOW() THEN $2
               ELSE "ephemeral_states"."expires_at"
             END,
             "updated_at" = NOW()
           RETURNING "value_json"`,
          scopedKey,
          expiresAt
        );
        if (Array.isArray(rows) && rows.length > 0 && rows[0]?.value_json !== undefined) {
          const count = Number(rows[0].value_json);
          if (Number.isFinite(count) && count > 0) {
            return {
              allowed: count <= safeLimit,
              limit: safeLimit,
              remaining: Math.max(0, safeLimit - count),
              resetSeconds,
            };
          }
        }
      } catch {
        // Fall through cleanly to Prisma model upsert or bounded RAM limiter
      }
    }

    const model = (
      prisma as unknown as {
        ephemeralState?: {
          findUnique: (args: { where: { key: string } }) => Promise<{ valueJson: string; expiresAt: Date } | null>;
          upsert: (args: {
            where: { key: string };
            update: { valueJson: string; expiresAt: Date };
            create: { key: string; valueJson: string; expiresAt: Date };
          }) => Promise<unknown>;
        };
      }
    )?.ephemeralState;

    if (model && typeof model.findUnique === "function" && typeof model.upsert === "function") {
      try {
        const existing = await model.findUnique({ where: { key: scopedKey } });
        const currentCount =
          existing && existing.expiresAt.getTime() > nowMs
            ? Math.max(0, parseInt(existing.valueJson, 10) || 0)
            : 0;
        const nextCount = currentCount + 1;
        await model.upsert({
          where: { key: scopedKey },
          update: { valueJson: String(nextCount), expiresAt },
          create: { key: scopedKey, valueJson: String(nextCount), expiresAt },
        });
        return {
          allowed: nextCount <= safeLimit,
          limit: safeLimit,
          remaining: Math.max(0, safeLimit - nextCount),
          resetSeconds,
        };
      } catch {
        // Degrade gracefully to bounded memory limiter
      }
    }
  }

  // 3. Local bounded memory fallback (still limits single-instance floods cleanly)
  return memoryRateLimiter.check(`rl:${key}`, safeLimit, safeWindowMs);
}

/**
 * Checks per-user / per-IP rate limits using atomic Upstash Redis -> Postgres EphemeralState -> RAM fallback,
 * closing multi-isolate serverless counter bypasses.
 */
export async function isDistributedRateLimited(
  key: string,
  limit: number,
  windowMs: number
): Promise<boolean> {
  const result = await checkDistributedRateLimitResult(key, limit, windowMs);
  return !result.allowed;
}
