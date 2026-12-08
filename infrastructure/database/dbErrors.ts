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
