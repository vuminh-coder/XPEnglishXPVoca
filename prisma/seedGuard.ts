const ALLOWED_LOCAL_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "::1",
  "[::1]",
  "postgres",
]);

function isExplicitDevDatabaseUrl(parsed: URL): boolean {
  const hostname = parsed.hostname.toLowerCase();
  if (ALLOWED_LOCAL_HOSTS.has(hostname)) {
    return true;
  }

  // Cho phép nhánh Neon dev/test (vd: ep-...-dev-pooler.*.neon.tech) hoặc tên DB hậu tố dev/test/ci/local
  const isDevBranchHost = /(?:^|-)dev(?:-pooler)?\./i.test(hostname) || /(?:^|-)test(?:-pooler)?\./i.test(hostname);
  const dbName = parsed.pathname.replace(/^\//, "").toLowerCase();
  const isDevDbName = /(?:_|-)(?:dev|test|ci|local)$/.test(dbName);

  return isDevBranchHost || isDevDbName;
}

function validateUrlTarget(rawUrl: string | undefined, label: string): void {
  if (!rawUrl || !rawUrl.trim()) {
    throw new Error(`[seed-guard] Từ chối chạy seed: thiếu biến môi trường ${label}.`);
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error(`[seed-guard] Từ chối chạy seed: ${label} không phải URL hợp lệ.`);
  }

  if (parsed.protocol !== "postgresql:" && parsed.protocol !== "postgres:") {
    throw new Error(`[seed-guard] Từ chối chạy seed: giao thức ${parsed.protocol} của ${label} không hợp lệ.`);
  }

  if (!isExplicitDevDatabaseUrl(parsed)) {
    const dbName = parsed.pathname.replace(/^\//, "") || "(trống)";
    throw new Error(
      `[seed-guard] TỪ CHỐI CHẠY SEED VÌ AN TOÀN DỮ LIỆU: ${label} đang trỏ tới host="${parsed.hostname}", db="${dbName}" (không phải Postgres local hoặc nhánh Neon dev/test).`
    );
  }
}

/**
 * Rào chắn cứng chống xóa/ghi đè nhầm dữ liệu production trong prisma/seed.ts.
 * Không hỗ trợ bất kỳ biến hay cờ ghi đè (bypass) nào.
 */
export function assertSafeSeedEnvironment(env: NodeJS.ProcessEnv = process.env): void {
  if ((env.NODE_ENV || "").toLowerCase() === "production") {
    throw new Error("[seed-guard] Từ chối chạy seed khi NODE_ENV=production.");
  }

  validateUrlTarget(env.DATABASE_URL, "DATABASE_URL");

  if (env.DIRECT_DATABASE_URL && env.DIRECT_DATABASE_URL.trim()) {
    validateUrlTarget(env.DIRECT_DATABASE_URL, "DIRECT_DATABASE_URL");
  }
}
