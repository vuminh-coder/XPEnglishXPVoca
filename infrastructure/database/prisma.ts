import { PrismaClient, Prisma } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { parseEnv } from '@neon/env';
import { attachDatabasePool } from '@vercel/functions';
import { Pool } from 'pg';
import neonConfig from '@/neon';
import {
  AuthServiceUnavailableError,
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  resolveApiErrorStatus,
} from '@/infrastructure/database/dbErrors';

export { AuthServiceUnavailableError, isDatabaseUnavailableError, resolveApiErrorStatus };

/**
 * Enhanced Database URL Optimizer.
 * Injects connection pooling, pgbouncer flags & keepalive parameters while
 * preserving the original database hostname so OS dual-stack DNS (IPv6 + IPv4)
 * and TLS SNI failover remain intact across networks.
 */
export function getOptimizedDatabaseUrl(rawUrl = process.env.DATABASE_URL): string | undefined {
  if (!rawUrl) return undefined;

  try {
    const parsed = new URL(rawUrl);

    // Auto-detect Neon / Supabase PgBouncer poolers
    const isPooler =
      parsed.port === '6543' ||
      rawUrl.includes('pooler.supabase.com') ||
      rawUrl.includes('-pooler.') ||
      rawUrl.includes('neon.tech');

    if (isPooler) {
      parsed.searchParams.set('pgbouncer', 'true');
      parsed.searchParams.set('statement_cache_size', '0');
    }

    // Always ensure adequate connection pool size (10 dev, 15 prod) to prevent Promise.all queue blockage
    const currentLimit = parseInt(parsed.searchParams.get('connection_limit') || '0', 10);
    const targetLimit = process.env.NODE_ENV === 'production' ? '15' : '10';
    if (!currentLimit || currentLimit < 10) {
      parsed.searchParams.set('connection_limit', targetLimit);
    }

    if (!parsed.searchParams.has('pool_timeout')) {
      parsed.searchParams.set('pool_timeout', '30');
    }

    // Cap connect_timeout to <= 10s so unreachable IP families never stall requests for 30s-60s
    const currentConnectTimeout = parseInt(parsed.searchParams.get('connect_timeout') || '0', 10);
    if (!currentConnectTimeout || currentConnectTimeout > 10) {
      parsed.searchParams.set('connect_timeout', '10');
    }

    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

function resolveDatabaseUrl(): string | undefined {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) return undefined;

  const neonEnv = process.env.DATABASE_URL_UNPOOLED
    ? parseEnv(neonConfig)
    : parseEnv(neonConfig, ['DATABASE_URL']);

  return getOptimizedDatabaseUrl(neonEnv.postgres?.databaseUrl ?? rawUrl);
}

function buildPgConnectionString(connectionString: string): string {
  try {
    const parsed = new URL(connectionString);
    const isNeonHost =
      parsed.hostname.includes('neon.tech') || parsed.hostname.includes('-pooler.');
    if (
      isNeonHost &&
      parsed.searchParams.get('sslmode') === 'require' &&
      !parsed.searchParams.has('uselibpqcompat')
    ) {
      // Preserve verified TLS in pg v8+ without triggering libpq sslmode deprecation warnings
      parsed.searchParams.set('sslmode', 'verify-full');
    }
    return parsed.toString();
  } catch {
    return connectionString;
  }
}

const globalForPrisma = globalThis as unknown as {
  prismaBase: PrismaClient | undefined;
  prismaPool: Pool | undefined;
  prismaUrl: string | undefined;
};

const optimizedUrl = resolveDatabaseUrl();
const shouldReuseClient = Boolean(
  globalForPrisma.prismaBase && globalForPrisma.prismaUrl === optimizedUrl
);

if (!shouldReuseClient) {
  if (globalForPrisma.prismaBase) {
    void globalForPrisma.prismaBase.$disconnect().catch(() => {});
  }
  if (globalForPrisma.prismaPool) {
    void globalForPrisma.prismaPool.end().catch(() => {});
  }
}

const pool = shouldReuseClient
  ? globalForPrisma.prismaPool
  : optimizedUrl
    ? (() => {
        const pgPool = new Pool({
          connectionString: buildPgConnectionString(optimizedUrl),
          max: process.env.VERCEL ? 5 : 10,
          idleTimeoutMillis: 5000,
          connectionTimeoutMillis: process.env.VERCEL ? 10_000 : 20_000,
        });
        pgPool.on('error', (err) => {
          console.error('[PrismaPool] Idle Postgres client error:', err);
        });
        attachDatabasePool(pgPool);
        return pgPool;
      })()
    : undefined;

const basePrisma = shouldReuseClient
  ? globalForPrisma.prismaBase!
  : pool
    ? new PrismaClient({
        adapter: new PrismaPg(pool, { disposeExternalPool: true }),
        log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
      })
    : new PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
      });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prismaBase = basePrisma;
  globalForPrisma.prismaPool = pool;
  globalForPrisma.prismaUrl = optimizedUrl;
}

/**
 * Executes a Prisma database operation with automatic reconnect & retry
 * if a "Closed" connection, OS error 10054 (ConnectionReset), or transient network error occurs.
 */
export async function withPrismaRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 2
): Promise<T> {
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      return await operation();
    } catch (error: any) {
      // Never retry true schema/data constraint violations (P2002 Unique, P2003 FK, P2025 Not Found, etc.)
      const isDataConstraintError =
        error?.code === "P2002" ||
        error?.code === "P2003" ||
        error?.code === "P2004" ||
        error?.code === "P2000" ||
        error?.code === "P2011" ||
        error?.code === "P2012" ||
        error?.code === "P2014" ||
        error?.code === "P2025";

      if (isDataConstraintError) {
        throw error;
      }

      attempt++;
      const msg = String(error?.message || error?.stack || error || "");
      const isClosedOrResetError =
        msg.includes("Closed") ||
        msg.includes("connection closed") ||
        msg.includes("PostgreSQL connection: Error") ||
        msg.includes("kind: Closed") ||
        msg.includes("10054") ||
        msg.includes("ConnectionReset") ||
        msg.includes("ECONNRESET") ||
        msg.includes("ETIMEDOUT") ||
        msg.includes("forcibly closed") ||
        msg.includes("Connection terminated unexpectedly") ||
        msg.includes("Broken pipe") ||
        msg.includes("Connection refused") ||
        msg.includes("EngineClosed") ||
        msg.includes("Engine is not yet connected") ||
        msg.includes("Response from the Engine was empty") ||
        msg.includes("kind: Io(") ||
        error?.code === "57P01" ||
        error?.code === "P1017" ||
        error?.code === "P2024" ||
        error?.code === "P2028" ||
        error?.code === "P2034";

      if (isClosedOrResetError && attempt < maxRetries) {
        const backoffMs = Math.min(150 * Math.pow(2, attempt), 800);
        console.warn(`[Prisma Connection Resilience] Connection reset/closed or transaction timeout detected (${error?.code || 'closed/10054'}). Reconnecting in ${backoffMs}ms (Attempt ${attempt}/${maxRetries})...`);
        try {
          await new Promise((r) => setTimeout(r, backoffMs));
          await basePrisma.$connect().catch(() => {});
        } catch (reconnectErr) {
          console.error("[Prisma Reconnect Error]:", reconnectErr);
        }
      } else {
        throw error;
      }
    }
  }
  throw new Error("Failed to execute database query after retries.");
}

/**
 * Universal Auto-Healing Extended Prisma Client.
 * Automatically wraps all model queries with retry and connection resilience.
 */
export const prisma = basePrisma.$extends({
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        return withPrismaRetry(() => query(args));
      },
    },
  },
}) as unknown as PrismaClient;

/**
 * Checks if the database is reachable by running a simple query.
 * Useful for health checks and API grace diagnostics.
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await withPrismaRetry(async () => {
      await (basePrisma as any).$queryRaw`SELECT 1`;
    });
    return true;
  } catch (error) {
    console.error("Database health check failed:", error);
    return false;
  }
}

/**
 * Safe Non-Blocking DB Operation Isolation Helper.
 * Wraps background DB operations (logging, caching, history) so any DB connection error
 * NEVER breaks or crashes the caller API response.
 */
export async function safeDbExecute<T>(
  operation: () => Promise<T>,
  fallbackMsg = "DB Operation"
): Promise<T | null> {
  try {
    return await withPrismaRetry(operation);
  } catch (error: any) {
    console.warn(`[Safe DB Isolation] Non-critical ${fallbackMsg} notice:`, error?.message || error);
    return null;
  }
}

/**
 * Standardized database error handler to prevent stack traces leaking to clients.
 */
export function handlePrismaError(error: unknown): { error: string; status: number } {
  console.error("Database error occurred:", error);

  if (error instanceof Prisma.PrismaClientInitializationError || isDatabaseUnavailableError(error)) {
    return {
      error: DB_UNAVAILABLE_MESSAGE,
      status: 503, // Service Unavailable
    };
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return {
        error: "Dữ liệu đã tồn tại trong hệ thống.",
        status: 409, // Conflict
      };
    }
    return {
      error: `Lỗi yêu cầu cơ sở dữ liệu: ${error.code}`,
      status: 400,
    };
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return {
      error: "Dữ liệu truy vấn không hợp lệ.",
      status: 400,
    };
  }

  return {
    error: "Đã xảy ra lỗi hệ thống cơ sở dữ liệu. Vui lòng thử lại sau.",
    status: 500,
  };
}

/**
 * Logs full error details server-side and returns a safe client-facing message
 * without leaking SQL queries, Prisma internals, or connection strings.
 */
export function safeApiErrorMessage(
  error: unknown,
  fallback = "Đã xảy ra lỗi máy chủ nội bộ. Vui lòng thử lại sau."
): string {
  console.error("[API Internal Error]:", error);
  if (error instanceof Prisma.PrismaClientInitializationError || isDatabaseUnavailableError(error)) {
    return DB_UNAVAILABLE_MESSAGE;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return "Dữ liệu đã tồn tại trong hệ thống.";
  }
  return fallback;
}
