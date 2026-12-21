import { sharedStore } from "@/infrastructure/cache/sharedStore";
import { isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { prisma } from "@/infrastructure/database/prisma";
import { MAX_DAILY_AI_SESSION_XP } from "@/shared/constants/aiConversationXp";

function hasUpstashEnv(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

const offlineVitestQuotaMap = new Map<string, { valueJson: string; expiresAt: number }>();

function shouldUseOfflineVitestMemoryQuota(txDb?: QuotaDbClient): boolean {
  if (!process.env.VITEST || hasUpstashEnv() || process.env.ALLOW_DISTRIBUTED_RL_IN_TEST === "true") {
    return false;
  }
  if (txDb) return false;
  const rawGet = (sharedStore as { get?: { mock?: unknown } }).get;
  if (rawGet && "mock" in rawGet) return false;
  const prismaModel = (prisma as unknown as {
    ephemeralState?: { findUnique?: { mock?: unknown } };
    $queryRawUnsafe?: { mock?: unknown };
  });
  if (
    (prismaModel?.ephemeralState?.findUnique && "mock" in prismaModel.ephemeralState.findUnique) ||
    (prismaModel?.$queryRawUnsafe && "mock" in prismaModel.$queryRawUnsafe)
  ) {
    return false;
  }
  return true;
}

export { MAX_DAILY_AI_SESSION_XP };

export const VALID_TELEMETRY_SKILLS = [
  "dictation",
  "shadowing",
  "speaking",
  "vocab",
  "writing",
] as const;

export type TelemetrySkillKey = (typeof VALID_TELEMETRY_SKILLS)[number];

/** Maximum cumulative self-reported XP allowed per user per day via open telemetry routes. */
export const MAX_DAILY_TELEMETRY_XP = 500;
/** Maximum cumulative self-reported practice minutes allowed per user per day via open telemetry routes. */
export const MAX_DAILY_TELEMETRY_MINUTES = 180;

const DAILY_QUOTA_TTL_SECONDS = 24 * 60 * 60;

interface DailyTelemetryState {
  xp: number;
  minutes: number;
}

export interface QuotaDbClient {
  ephemeralState?: typeof prisma.ephemeralState;
  $queryRawUnsafe?: <T>(query: string, ...values: unknown[]) => Promise<T>;
}

/**
 * Normalizes any raw skill label to one of the 5 core learning skills.
 * Prevents pollution of DailySkillPractice with internal system markers (`checkin`, `ai_ask`, etc.).
 */
export function normalizeTelemetrySkill(rawSkill: string | undefined | null): TelemetrySkillKey {
  if (!rawSkill) return "vocab";
  const s = String(rawSkill).toLowerCase().trim();
  if (s.includes("dictation") || s.includes("nghe") || s.includes("listening")) return "dictation";
  if (s.includes("shadowing") || s.includes("nhại")) return "shadowing";
  if (s.includes("speaking") || s.includes("nói")) return "speaking";
  if (s.includes("writing") || s.includes("viết") || s.includes("grammar")) return "writing";
  return "vocab";
}

function parseJsonSafe<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function consumeTelemetryInPostgres(
  db: QuotaDbClient,
  key: string,
  safeReqXp: number,
  safeReqMin: number
): Promise<{ grantedXp: number; grantedMinutes: number } | null> {
  const expiresAt = new Date(Date.now() + DAILY_QUOTA_TTL_SECONDS * 1000);

  if (typeof db.$queryRawUnsafe === "function") {
    try {
      const rows = await db.$queryRawUnsafe<Array<{ value_json?: string }>>(
        `INSERT INTO "ephemeral_states" ("key", "value_json", "expires_at", "updated_at")
         VALUES (
           $1,
           jsonb_build_object(
             'xp', LEAST($4::int, $2::int),
             'minutes', LEAST($5::int, $3::int),
             'gx', LEAST($4::int, $2::int),
             'gm', LEAST($5::int, $3::int)
           )::text,
           $6,
           NOW()
         )
         ON CONFLICT ("key") DO UPDATE
         SET "value_json" = jsonb_build_object(
               'xp', LEAST(
                 $4::int,
                 CASE WHEN "ephemeral_states"."expires_at" <= NOW() THEN 0
                      ELSE COALESCE(("ephemeral_states"."value_json"::jsonb->>'xp')::int, 0) END + $2::int
               ),
               'minutes', LEAST(
                 $5::int,
                 CASE WHEN "ephemeral_states"."expires_at" <= NOW() THEN 0
                      ELSE COALESCE(("ephemeral_states"."value_json"::jsonb->>'minutes')::int, 0) END + $3::int
               ),
               'gx', GREATEST(
                 0,
                 LEAST(
                   $4::int - CASE WHEN "ephemeral_states"."expires_at" <= NOW() THEN 0
                                  ELSE COALESCE(("ephemeral_states"."value_json"::jsonb->>'xp')::int, 0) END,
                   $2::int
                 )
               ),
               'gm', GREATEST(
                 0,
                 LEAST(
                   $5::int - CASE WHEN "ephemeral_states"."expires_at" <= NOW() THEN 0
                                  ELSE COALESCE(("ephemeral_states"."value_json"::jsonb->>'minutes')::int, 0) END,
                   $3::int
                 )
               )
             )::text,
             "expires_at" = CASE
               WHEN "ephemeral_states"."expires_at" <= NOW() THEN $6
               ELSE "ephemeral_states"."expires_at"
             END,
             "updated_at" = NOW()
         RETURNING "value_json"`,
        key,
        safeReqXp,
        safeReqMin,
        MAX_DAILY_TELEMETRY_XP,
        MAX_DAILY_TELEMETRY_MINUTES,
        expiresAt
      );

      if (Array.isArray(rows) && rows.length > 0 && typeof rows[0]?.value_json === "string") {
        const parsed = parseJsonSafe<{ gx?: number; gm?: number }>(rows[0].value_json);
        if (parsed && typeof parsed.gx === "number" && typeof parsed.gm === "number") {
          return {
            grantedXp: Math.max(0, Math.round(parsed.gx)),
            grantedMinutes: Math.max(0, Math.round(parsed.gm)),
          };
        }
      }
    } catch (sqlErr) {
      if (isDatabaseUnavailableError(sqlErr)) {
        throw sqlErr;
      }
      // If mock $queryRawUnsafe rejects or lacks SQL functions, try model upsert below
    }
  }

  if (
    db.ephemeralState &&
    typeof db.ephemeralState.findUnique === "function" &&
    typeof db.ephemeralState.upsert === "function"
  ) {
    const record = await db.ephemeralState.findUnique({
      where: { key },
      select: { valueJson: true, expiresAt: true },
    });
    const parsed =
      record && record.expiresAt.getTime() > Date.now()
        ? parseJsonSafe<DailyTelemetryState>(record.valueJson)
        : null;

    const currentXp = Math.max(0, Number(parsed?.xp) || 0);
    const currentMin = Math.max(0, Number(parsed?.minutes) || 0);
    const grantedXp = Math.min(safeReqXp, Math.max(0, MAX_DAILY_TELEMETRY_XP - currentXp));
    const grantedMinutes = Math.min(safeReqMin, Math.max(0, MAX_DAILY_TELEMETRY_MINUTES - currentMin));

    if (grantedXp > 0 || grantedMinutes > 0) {
      await db.ephemeralState.upsert({
        where: { key },
        update: {
          valueJson: JSON.stringify({ xp: currentXp + grantedXp, minutes: currentMin + grantedMinutes }),
          expiresAt,
        },
        create: {
          key,
          valueJson: JSON.stringify({ xp: currentXp + grantedXp, minutes: currentMin + grantedMinutes }),
          expiresAt,
        },
      });
    }
    return { grantedXp, grantedMinutes };
  }

  return null;
}

/**
 * Enforces a shared per-user daily ceiling on self-reported XP & minutes across
 * serverless instances (Atomic Upstash Lua EVAL -> Atomic PostgreSQL UPSERT -> fail-closed).
 */
export async function consumeDailyTelemetryQuota(
  userId: string,
  dateStr: string,
  requestedXp: number,
  requestedMinutes: number,
  txDb?: QuotaDbClient
): Promise<{ grantedXp: number; grantedMinutes: number; quotaExceeded: boolean }> {
  const safeReqXp = Math.max(0, Math.round(requestedXp));
  const safeReqMin = Math.max(0, Math.round(requestedMinutes));
  if (safeReqXp === 0 && safeReqMin === 0) {
    return { grantedXp: 0, grantedMinutes: 0, quotaExceeded: false };
  }

  const key = `telemetry_quota:${userId}:${dateStr}`;

  // 1. Atomic Redis Lua path when Upstash is configured
  const upstashFn = (
    sharedStore as unknown as {
      atomicConsumeDailyTelemetryViaRedis?: (
        k: string,
        rx: number,
        rm: number,
        mx: number,
        mm: number,
        ttl: number
      ) => Promise<{ grantedXp: number; grantedMinutes: number } | null>;
    }
  )?.atomicConsumeDailyTelemetryViaRedis;

  if (typeof upstashFn === "function" && hasUpstashEnv()) {
    try {
      const redisRes = await upstashFn(
        key,
        safeReqXp,
        safeReqMin,
        MAX_DAILY_TELEMETRY_XP,
        MAX_DAILY_TELEMETRY_MINUTES,
        DAILY_QUOTA_TTL_SECONDS
      );
      if (redisRes) {
        const quotaExceeded =
          (safeReqXp > 0 && redisRes.grantedXp === 0) ||
          (safeReqMin > 0 && redisRes.grantedMinutes === 0);
        return { ...redisRes, quotaExceeded };
      }
    } catch (redisErr) {
      console.warn("[telemetryGuard] Upstash atomic telemetry failed, falling back to DB:", redisErr);
    }
  }

  // 2. Atomic PostgreSQL path (uses caller transaction when provided)
  try {
    const dbTarget: QuotaDbClient = txDb ?? (prisma as unknown as QuotaDbClient);
    const pgRes = await consumeTelemetryInPostgres(dbTarget, key, safeReqXp, safeReqMin);
    if (pgRes) {
      const quotaExceeded =
        (safeReqXp > 0 && pgRes.grantedXp === 0) || (safeReqMin > 0 && pgRes.grantedMinutes === 0);
      return { ...pgRes, quotaExceeded };
    }

    // 3. Unit-test mock fallback only when no real DB table is present
    const current = await sharedStore.get<DailyTelemetryState>(key);
    const safeCurrent = current || { xp: 0, minutes: 0 };
    const currentXp = Math.max(0, Number(safeCurrent.xp) || 0);
    const currentMin = Math.max(0, Number(safeCurrent.minutes) || 0);
    const grantedXp = Math.min(safeReqXp, Math.max(0, MAX_DAILY_TELEMETRY_XP - currentXp));
    const grantedMinutes = Math.min(safeReqMin, Math.max(0, MAX_DAILY_TELEMETRY_MINUTES - currentMin));
    const quotaExceeded =
      (safeReqXp > 0 && grantedXp === 0) || (safeReqMin > 0 && grantedMinutes === 0);

    if (grantedXp > 0 || grantedMinutes > 0) {
      await sharedStore.set<DailyTelemetryState>(
        key,
        { xp: currentXp + grantedXp, minutes: currentMin + grantedMinutes },
        DAILY_QUOTA_TTL_SECONDS
      );
    }
    return { grantedXp, grantedMinutes, quotaExceeded };
  } catch (err) {
    if (isDatabaseUnavailableError(err)) {
      throw err;
    }
    console.error("[telemetryGuard] Quota store error, failing closed (0 granted):", err);
    return { grantedXp: 0, grantedMinutes: 0, quotaExceeded: true };
  }
}

/**
 * Enforces a per-user daily ceiling for a generic XP/Coin counter stored in Upstash / PostgreSQL.
 */
export async function consumeDailyCounterQuota(
  keyPrefix: string,
  userId: string,
  dateStr: string,
  requestedAmount: number,
  maxDailyAmount: number,
  txDb?: QuotaDbClient
): Promise<number> {
  const safeReq = Math.max(0, Math.round(requestedAmount));
  if (safeReq === 0) return 0;

  const key = `${keyPrefix}:${userId}:${dateStr}`;
  const hasRealAtomicStore =
    typeof (sharedStore as unknown as { atomicConsumeCounterViaRedis?: unknown })
      ?.atomicConsumeCounterViaRedis === "function";

  // 1. Atomic Redis path when Upstash is configured and sharedStore is not mocked in unit tests
  if (hasRealAtomicStore && hasUpstashEnv()) {
    try {
      const granted = await (
        sharedStore as unknown as {
          atomicConsumeCounterViaRedis: (
            k: string,
            req: number,
            maxv: number,
            ttl: number
          ) => Promise<number | null>;
        }
      ).atomicConsumeCounterViaRedis(key, safeReq, maxDailyAmount, DAILY_QUOTA_TTL_SECONDS);
      if (typeof granted === "number") {
        return granted;
      }
    } catch (redisErr) {
      console.warn("[telemetryGuard] Upstash counter quota failed, falling back to DB:", redisErr);
    }
  }

  if (shouldUseOfflineVitestMemoryQuota(txDb)) {
    const now = Date.now();
    const rec = offlineVitestQuotaMap.get(key);
    const parsed = rec && rec.expiresAt > now ? parseJsonSafe<{ total?: number }>(rec.valueJson) : null;
    const used = Math.max(0, Number(parsed?.total) || 0);
    const granted = Math.min(safeReq, Math.max(0, maxDailyAmount - used));
    if (granted > 0) {
      offlineVitestQuotaMap.set(key, {
        valueJson: JSON.stringify({ total: used + granted }),
        expiresAt: now + DAILY_QUOTA_TTL_SECONDS * 1000,
      });
    }
    return granted;
  }

  try {
    const dbTarget: QuotaDbClient | undefined =
      txDb ?? (!hasUpstashEnv() ? (prisma as unknown as QuotaDbClient) : undefined);

    if (dbTarget && typeof dbTarget.$queryRawUnsafe === "function") {
      try {
        const expiresAt = new Date(Date.now() + DAILY_QUOTA_TTL_SECONDS * 1000);
        const rows = await dbTarget.$queryRawUnsafe<Array<{ value_json?: string }>>(
          `INSERT INTO "ephemeral_states" ("key", "value_json", "expires_at", "updated_at")
           VALUES (
             $1,
             jsonb_build_object(
               'total', LEAST($3::int, $2::int),
               'g', LEAST($3::int, $2::int)
             )::text,
             $4,
             NOW()
           )
           ON CONFLICT ("key") DO UPDATE
           SET "value_json" = jsonb_build_object(
                 'total', LEAST(
                   $3::int,
                   CASE WHEN "ephemeral_states"."expires_at" <= NOW() THEN 0
                        ELSE COALESCE(("ephemeral_states"."value_json"::jsonb->>'total')::int, 0) END + $2::int
                 ),
                 'g', GREATEST(
                   0,
                   LEAST(
                     $3::int - CASE WHEN "ephemeral_states"."expires_at" <= NOW() THEN 0
                                    ELSE COALESCE(("ephemeral_states"."value_json"::jsonb->>'total')::int, 0) END,
                     $2::int
                   )
                 )
               )::text,
               "expires_at" = CASE
                 WHEN "ephemeral_states"."expires_at" <= NOW() THEN $4
                 ELSE "ephemeral_states"."expires_at"
               END,
               "updated_at" = NOW()
           RETURNING "value_json"`,
          key,
          safeReq,
          maxDailyAmount,
          expiresAt
        );
        if (Array.isArray(rows) && rows.length > 0 && typeof rows[0]?.value_json === "string") {
          const parsed = parseJsonSafe<{ g?: number }>(rows[0].value_json);
          if (parsed && typeof parsed.g === "number") {
            return Math.max(0, Math.round(parsed.g));
          }
        }
      } catch (sqlErr) {
        if (isDatabaseUnavailableError(sqlErr)) {
          throw sqlErr;
        }
      }
    }

    if (
      txDb?.ephemeralState &&
      typeof txDb.ephemeralState.findUnique === "function" &&
      typeof txDb.ephemeralState.upsert === "function"
    ) {
      const record = await txDb.ephemeralState.findUnique({
        where: { key },
        select: { valueJson: true, expiresAt: true },
      });
      let used = 0;
      if (record && record.expiresAt.getTime() > Date.now()) {
        const parsed = parseJsonSafe<{ total?: number }>(record.valueJson);
        used = Math.max(0, Number(parsed?.total) || 0);
      }
      const remaining = Math.max(0, maxDailyAmount - used);
      const granted = Math.min(safeReq, remaining);
      if (granted > 0) {
        const expiresAt = new Date(Date.now() + DAILY_QUOTA_TTL_SECONDS * 1000);
        await txDb.ephemeralState.upsert({
          where: { key },
          update: { valueJson: JSON.stringify({ total: used + granted }), expiresAt },
          create: { key, valueJson: JSON.stringify({ total: used + granted }), expiresAt },
        });
      }
      return granted;
    }

    const current = (await sharedStore.get<{ total: number }>(key)) || { total: 0 };
    const used = Math.max(0, Number(current.total) || 0);
    const remaining = Math.max(0, maxDailyAmount - used);
    const granted = Math.min(safeReq, remaining);

    if (granted > 0) {
      await sharedStore.set(key, { total: used + granted }, DAILY_QUOTA_TTL_SECONDS);
    }

    return granted;
  } catch (err) {
    if (isDatabaseUnavailableError(err)) {
      throw err;
    }
    console.error("[telemetryGuard] Counter quota error, failing closed (0 granted):", err);
    return 0;
  }
}
