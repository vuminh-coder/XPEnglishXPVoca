import { sharedStore } from "@/infrastructure/cache/sharedStore";
import { prisma } from "@/infrastructure/database/prisma";

const FIRST_TURN_TTL_SECONDS = 24 * 60 * 60;

interface FirstGenuineTurnRecord {
  firstTurnAtMs: number;
}

export function buildAiConvFirstTurnKey(userId: string, sessionId: string): string {
  return `ai_conv_first_turn:${userId}:${sessionId}`;
}

/**
 * Records the server-authoritative timestamp of the earliest genuine user utterance
 * for an AI conversation session. Never overwrites an existing earlier timestamp so
 * clients cannot reset or forge session duration via `timeSpentSeconds`.
 */
export async function recordConversationFirstGenuineTurn(
  userId: string,
  sessionId: string,
  nowMs = Date.now()
): Promise<number> {
  const safeUid = String(userId || "").trim();
  const safeSid = String(sessionId || "").trim().slice(0, 100);
  if (!safeUid || !safeSid) return nowMs;

  const key = buildAiConvFirstTurnKey(safeUid, safeSid);
  const existing = await sharedStore
    .get<FirstGenuineTurnRecord>(key)
    .catch(() => null);
  if (existing && typeof existing.firstTurnAtMs === "number" && Number.isFinite(existing.firstTurnAtMs)) {
    return existing.firstTurnAtMs;
  }

  await sharedStore
    .set<FirstGenuineTurnRecord>(key, { firstTurnAtMs: nowMs }, FIRST_TURN_TTL_SECONDS)
    .catch(() => {});

  // Best-effort sync to ai_practice_sessions row if draft already exists in Postgres
  if (typeof (prisma as any)?.$executeRawUnsafe === "function") {
    await (prisma as any)
      .$executeRawUnsafe(
        `UPDATE ai_practice_sessions
         SET first_genuine_turn_at = COALESCE(first_genuine_turn_at, TO_TIMESTAMP($1 / 1000.0))
         WHERE id = $2 AND user_id = $3`,
        nowMs,
        safeSid,
        safeUid
      )
      .catch(() => {});
  }

  return nowMs;
}

/**
 * Retrieves the server-authoritative timestamp (epoch ms) of the first genuine turn
 * in `(userId, sessionId)`, checking both distributed `sharedStore` and Postgres `ai_practice_sessions`.
 */
export async function getConversationFirstGenuineTurnMs(
  userId: string,
  sessionId: string
): Promise<number | null> {
  const safeUid = String(userId || "").trim();
  const safeSid = String(sessionId || "").trim().slice(0, 100);
  if (!safeUid || !safeSid) return null;

  const key = buildAiConvFirstTurnKey(safeUid, safeSid);
  const cached = await sharedStore
    .get<FirstGenuineTurnRecord>(key)
    .catch(() => null);
  if (cached && typeof cached.firstTurnAtMs === "number" && Number.isFinite(cached.firstTurnAtMs)) {
    return cached.firstTurnAtMs;
  }

  if (typeof (prisma as any)?.$queryRawUnsafe === "function") {
    try {
      const rows: Array<{ first_ms?: number | string | null }> = await (prisma as any).$queryRawUnsafe(
        `SELECT (EXTRACT(EPOCH FROM first_genuine_turn_at) * 1000)::double precision AS first_ms
         FROM ai_practice_sessions
         WHERE id = $1 AND user_id = $2
         LIMIT 1`,
        safeSid,
        safeUid
      );
      const rawMs = rows?.[0]?.first_ms;
      const numMs = typeof rawMs === "number" ? rawMs : Number(rawMs);
      if (Number.isFinite(numMs) && numMs > 0) {
        return numMs;
      }
    } catch {
      // Ignore if column/table absent in partial mock DBs
    }
  }

  return null;
}
