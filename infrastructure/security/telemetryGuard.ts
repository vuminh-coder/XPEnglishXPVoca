import { sharedStore } from "@/infrastructure/cache/sharedStore";
import { prisma } from "@/infrastructure/database/prisma";
import { MAX_DAILY_AI_SESSION_XP } from "@/shared/constants/aiConversationXp";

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

/**
 * Enforces a shared per-user daily ceiling on self-reported XP & minutes across
 * serverless instances (Upstash Redis -> PostgreSQL EphemeralState -> memory fallback).
 */
export async function consumeDailyTelemetryQuota(
  userId: string,
  dateStr: string,
  requestedXp: number,
  requestedMinutes: number
): Promise<{ grantedXp: number; grantedMinutes: number; quotaExceeded: boolean }> {
  const safeReqXp = Math.max(0, Math.round(requestedXp));
  const safeReqMin = Math.max(0, Math.round(requestedMinutes));
  if (safeReqXp === 0 && safeReqMin === 0) {
    return { grantedXp: 0, grantedMinutes: 0, quotaExceeded: false };
  }

  const key = `telemetry_quota:${userId}:${dateStr}`;
  let current: DailyTelemetryState | null = null;
  try {
    current = await sharedStore.get<DailyTelemetryState>(key);
  } catch {
    // Store unreachable (e.g. P1001 in offline test); skip quota write so downstream DB tx handles failure fast
    return { grantedXp: safeReqXp, grantedMinutes: safeReqMin, quotaExceeded: false };
  }
  const safeCurrent = current || { xp: 0, minutes: 0 };

  const currentXp = Math.max(0, Number(safeCurrent.xp) || 0);
  const currentMin = Math.max(0, Number(safeCurrent.minutes) || 0);

  const remainingXp = Math.max(0, MAX_DAILY_TELEMETRY_XP - currentXp);
  const remainingMin = Math.max(0, MAX_DAILY_TELEMETRY_MINUTES - currentMin);

  const grantedXp = Math.min(safeReqXp, remainingXp);
  const grantedMinutes = Math.min(safeReqMin, remainingMin);
  const quotaExceeded =
    (safeReqXp > 0 && grantedXp === 0) || (safeReqMin > 0 && grantedMinutes === 0);

  if (grantedXp > 0 || grantedMinutes > 0) {
    await sharedStore
      .set<DailyTelemetryState>(
        key,
        {
          xp: currentXp + grantedXp,
          minutes: currentMin + grantedMinutes,
        },
        DAILY_QUOTA_TTL_SECONDS
      )
      .catch(() => {});
  }

  return { grantedXp, grantedMinutes, quotaExceeded };
}

/**
 * Enforces a per-user daily ceiling for a generic XP counter stored in `sharedStore`.
 */
export async function consumeDailyCounterQuota(
  keyPrefix: string,
  userId: string,
  dateStr: string,
  requestedAmount: number,
  maxDailyAmount: number,
  txDb?: { ephemeralState?: typeof prisma.ephemeralState }
): Promise<number> {
  const safeReq = Math.max(0, Math.round(requestedAmount));
  if (safeReq === 0) return 0;

  const key = `${keyPrefix}:${userId}:${dateStr}`;
  const hasUpstash = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );

  // When running inside a Postgres transaction without Upstash, keep EphemeralState
  // read/write inside `txDb` so a mid-transaction rollback reverts quota too.
  if (
    !hasUpstash &&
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
      try {
        const parsed = JSON.parse(record.valueJson) as { total?: number };
        used = Math.max(0, Number(parsed?.total) || 0);
      } catch {
        used = 0;
      }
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

  const current = (await sharedStore.get<{ total: number }>(key).catch(() => null)) || { total: 0 };
  const used = Math.max(0, Number(current.total) || 0);
  const remaining = Math.max(0, maxDailyAmount - used);
  const granted = Math.min(safeReq, remaining);

  if (granted > 0) {
    await sharedStore
      .set(key, { total: used + granted }, DAILY_QUOTA_TTL_SECONDS)
      .catch(() => {});
  }

  return granted;
}
