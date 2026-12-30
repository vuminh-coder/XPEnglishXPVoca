export const DB_UNAVAILABLE_MESSAGE =
  "Hệ thống cơ sở dữ liệu hiện không khả dụng. Vui lòng quay lại sau.";

const TRANSIENT_DB_CODES = new Set([
  "P1000",
  "P1001",
  "P1002",
  "P1008",
  "P1017",
  "P2024",
  "P2028",
  "ECONNREFUSED",
  "ECONNRESET",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EAI_AGAIN",
  "EPIPE",
]);

const TRANSIENT_DB_MESSAGE_FRAGMENTS = [
  "can't reach database server",
  "connection timed out",
  "timed out fetching a new connection",
  "connection timeout",
  "query timeout",
  "statement timeout",
  "socket timeout",
  "pool timeout",
  "timed out",
  "econnrefused",
  "econnreset",
  "etimedout",
  "connection closed",
  "kind: closed",
  "kind: io(",
  "engine is not yet connected",
  "response from the engine was empty",
  "server closed the connection",
  "database unavailable",
  "service unavailable",
];

/**
 * Thrown when verifying an otherwise syntactically valid session JWT against PostgreSQL
 * fails because the database is unreachable or timed out (HTTP 503, never false 401).
 */
export class AuthServiceUnavailableError extends Error {
  readonly status = 503;

  constructor(message = DB_UNAVAILABLE_MESSAGE, cause?: unknown) {
    super(message);
    this.name = "AuthServiceUnavailableError";
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

/**
 * Detects whether an unknown thrown error represents database unavailability or a
 * transient connection/pool timeout that should surface HTTP 503 instead of 401 or 500.
 */
export function isDatabaseUnavailableError(error: unknown): boolean {
  if (!error) return false;
  if (error instanceof AuthServiceUnavailableError) return true;

  const errObj = error as { name?: unknown; code?: unknown; message?: unknown; cause?: unknown };
  if (
    errObj.name === "AuthServiceUnavailableError" ||
    errObj.name === "PrismaClientInitializationError"
  ) {
    return true;
  }

  if (typeof errObj.code === "string" && TRANSIENT_DB_CODES.has(errObj.code)) {
    return true;
  }

  const msg = String(errObj.message ?? error).toLowerCase();
  if (TRANSIENT_DB_MESSAGE_FRAGMENTS.some((frag) => msg.includes(frag))) {
    return true;
  }

  if (errObj.cause && errObj.cause !== error) {
    return isDatabaseUnavailableError(errObj.cause);
  }

  return false;
}

/**
 * Resolves the HTTP status code for API route catch blocks so database outages
 * consistently return HTTP 503 instead of masking behind HTTP 500.
 */
export function resolveApiErrorStatus(error: unknown, fallbackStatus = 500): number {
  return isDatabaseUnavailableError(error) ? 503 : fallbackStatus;
}

/**
 * Bounds a Prisma/database query so slow or hung cold starts reject with a
 * transient timeout error (recognized by `isDatabaseUnavailableError`) instead
 * of exhausting serverless invocation timeouts.
 */
export async function withDbTimeout<T>(
  operation: Promise<T>,
  label: string,
  timeoutMs = 3500
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`Database query timed out (${timeoutMs}ms): ${label}`));
    }, timeoutMs);
    if (typeof (timer as { unref?: () => void }).unref === "function") {
      (timer as { unref: () => void }).unref();
    }
  });

  try {
    return await Promise.race([operation, timeoutPromise]);
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }
}

const DOT3_PROFILE_COLUMN_FRAGMENTS = [
  "age_confirmed_at",
  "email_verified_at",
  "email_verification_token",
  "email_verification_expires",
  "ageConfirmedAt",
  "emailVerifiedAt",
  "emailVerificationToken",
  "emailVerificationExpires",
];

let warnedMissingDot3Columns = false;

/**
 * Detects Prisma P2022 column-missing errors specifically caused when additive Dot 3A
 * compliance/verification columns on `profiles` have not been migrated yet.
 */
export function isMissingDot3ProfileColumnError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const errObj = error as {
    code?: unknown;
    message?: unknown;
    meta?: {
      modelName?: unknown;
      column?: unknown;
      driverAdapterError?: {
        cause?: {
          originalCode?: unknown;
          originalMessage?: unknown;
          kind?: unknown;
          column?: unknown;
        };
      };
    };
    cause?: unknown;
  };
  const driverCause = errObj.meta?.driverAdapterError?.cause;
  const isColumnNotFound =
    errObj.code === "P2022" ||
    driverCause?.originalCode === "42703" ||
    driverCause?.kind === "ColumnNotFound";

  if (isColumnNotFound) {
    const haystack = [
      errObj.meta?.column,
      driverCause?.column,
      driverCause?.originalMessage,
      errObj.message,
    ]
      .filter((part) => part !== undefined && part !== null)
      .map(String)
      .join(" ");
    if (DOT3_PROFILE_COLUMN_FRAGMENTS.some((frag) => haystack.includes(frag))) {
      return true;
    }

    // Under @prisma/adapter-pg, P2022 omits the concrete PostgreSQL column name and reports
    // `meta.column === "(not available)"` with `meta.modelName === "Profile"`.
    // Triggering fallback here is safe: `withDot3ProfileSchemaFallback` immediately re-runs the
    // base query without Dot 3A columns, so any missing base column will still fail and surface.
    const normalizedColumn =
      typeof errObj.meta?.column === "string" ? errObj.meta.column.trim().toLowerCase() : "";
    const normalizedModel =
      typeof errObj.meta?.modelName === "string" ? errObj.meta.modelName.trim().toLowerCase() : "";
    const msgLower = typeof errObj.message === "string" ? errObj.message.toLowerCase() : "";
    const isProfileModel =
      normalizedModel === "profile" ||
      normalizedModel === "profiles" ||
      msgLower.includes("prisma.profile.");

    return (
      normalizedColumn === "(not available)" &&
      !driverCause?.column &&
      !driverCause?.originalMessage &&
      isProfileModel
    );
  }
  if (errObj.cause && errObj.cause !== error) {
    return isMissingDot3ProfileColumnError(errObj.cause);
  }
  return false;
}

/**
 * Runs a `profiles` query with Dot 3A columns, falling back to legacy columns if the target
 * database has not applied `20261221000000_dot3_privacy_age_email_verify/migration.sql` yet.
 */
export async function withDot3ProfileSchemaFallback<T>(
  contextLabel: string,
  primaryFn: () => Promise<T>,
  fallbackFn: () => Promise<T>
): Promise<{ result: T; usedLegacySchemaFallback: boolean }> {
  try {
    return { result: await primaryFn(), usedLegacySchemaFallback: false };
  } catch (error) {
    if (!isMissingDot3ProfileColumnError(error)) {
      throw error;
    }
    if (!warnedMissingDot3Columns) {
      warnedMissingDot3Columns = true;
      console.warn(
        `[DB Schema Drift] ${contextLabel}: thiếu cột Đợt 3A (age_confirmed_at / email_verified_*) trên bảng profiles — đang chạy tương thích ngược. Hãy chạy prisma/migrations/20261221000000_dot3_privacy_age_email_verify/migration.sql trên DB.`
      );
    }
    return { result: await fallbackFn(), usedLegacySchemaFallback: true };
  }
}
