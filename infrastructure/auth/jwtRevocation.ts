import { prisma } from "@/infrastructure/database/prisma";
import {
  AuthServiceUnavailableError,
  DB_UNAVAILABLE_MESSAGE,
} from "@/infrastructure/database/dbErrors";

const JWT_REVOCATION_KEY_PREFIX = "jwt_revoked_before:";
// Keep revocation cutoff in DB longer than default 30-day JWT TTL
const JWT_REVOCATION_TTL_MS = 31 * 24 * 60 * 60 * 1000;

interface EphemeralStateDelegate {
  findUnique?: (args: {
    where: { key: string };
    select: { valueJson: true; expiresAt: true };
  }) => Promise<{ valueJson: string; expiresAt: Date | null } | null>;
  upsert?: (args: {
    where: { key: string };
    create: { key: string; valueJson: string; expiresAt: Date };
    update: { valueJson: string; expiresAt: Date };
  }) => Promise<unknown>;
}

function getEphemeralStateDelegate(): EphemeralStateDelegate | undefined {
  return (prisma as unknown as { ephemeralState?: EphemeralStateDelegate })
    ?.ephemeralState;
}

export function getJwtRevocationKey(userId: string): string {
  return `${JWT_REVOCATION_KEY_PREFIX}${userId}`;
}

export function hasValidIssuedAtClaim(payload: {
  iat?: unknown;
}): payload is { iat: number } {
  return (
    typeof payload.iat === "number" &&
    Number.isFinite(payload.iat) &&
    payload.iat > 0
  );
}

/**
 * Persists a per-user JWT revocation timestamp ("all tokens issued before or at
 * this instant are invalid") directly into PostgreSQL `EphemeralState`.
 * Never falls back to in-memory `sharedStore`, because serverless instances do not
 * share RAM across requests.
 */
export async function recordUserJwtRevocation(
  userId: string,
  revokedAtMs: number = Date.now()
): Promise<number> {
  if (!userId) {
    throw new Error("recordUserJwtRevocation requires a non-empty userId");
  }

  const ephemeral = getEphemeralStateDelegate();
  if (!ephemeral || typeof ephemeral.upsert !== "function") {
    if (process.env.NODE_ENV === "test") {
      return revokedAtMs;
    }
    throw new AuthServiceUnavailableError(DB_UNAVAILABLE_MESSAGE);
  }

  const key = getJwtRevocationKey(userId);
  const expiresAt = new Date(revokedAtMs + JWT_REVOCATION_TTL_MS);
  const valueJson = JSON.stringify({ revokedBeforeMs: revokedAtMs });

  try {
    await ephemeral.upsert({
      where: { key },
      create: { key, valueJson, expiresAt },
      update: { valueJson, expiresAt },
    });
    return revokedAtMs;
  } catch (error) {
    throw new AuthServiceUnavailableError(DB_UNAVAILABLE_MESSAGE, error);
  }
}

/**
 * Fail-closed check against PostgreSQL `EphemeralState` for per-user JWT revocation.
 * Rejects tokens without a valid `iat` claim and throws `AuthServiceUnavailableError`
 * (HTTP 503) if the database lookup fails.
 */
export async function isJwtRevokedForUser(payload: {
  userId: string;
  iat?: number;
  iatMs?: number;
}): Promise<boolean> {
  const ephemeral = getEphemeralStateDelegate();
  if (!ephemeral || typeof ephemeral.findUnique !== "function") {
    if (process.env.NODE_ENV === "test") {
      return false;
    }
    throw new AuthServiceUnavailableError(DB_UNAVAILABLE_MESSAGE);
  }

  let row: { valueJson: string; expiresAt: Date | null } | null;
  try {
    row = await ephemeral.findUnique({
      where: { key: getJwtRevocationKey(payload.userId) },
      select: { valueJson: true, expiresAt: true },
    });
  } catch (error) {
    throw new AuthServiceUnavailableError(DB_UNAVAILABLE_MESSAGE, error);
  }

  if (!hasValidIssuedAtClaim(payload)) {
    return true;
  }

  if (!row) {
    return false;
  }

  if (row.expiresAt && row.expiresAt.getTime() <= Date.now()) {
    return false;
  }

  try {
    const parsed = JSON.parse(row.valueJson) as { revokedBeforeMs?: unknown };
    if (
      typeof parsed?.revokedBeforeMs !== "number" ||
      !Number.isFinite(parsed.revokedBeforeMs)
    ) {
      return true;
    }

    const tokenIssuedAtMs =
      typeof payload.iatMs === "number" && Number.isFinite(payload.iatMs)
        ? payload.iatMs
        : payload.iat * 1000;

    return tokenIssuedAtMs <= parsed.revokedBeforeMs;
  } catch (error) {
    console.warn("[jwtRevocation] Invalid EphemeralState revocation payload, failing closed:", error);
    return true;
  }
}
