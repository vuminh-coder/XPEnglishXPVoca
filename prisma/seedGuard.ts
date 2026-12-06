import fs from "node:fs";
import path from "node:path";

const ALLOWED_LOCAL_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "::1",
  "[::1]",
  "postgres",
]);

const DEFAULT_DEV_HOSTS_PATH = path.resolve(process.cwd(), "prisma", "seed-dev-hosts.json");

export function loadAllowedDevHosts(configPath: string = DEFAULT_DEV_HOSTS_PATH): string[] {
  if (!fs.existsSync(configPath)) {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(fs.readFileSync(configPath, "utf8"));
  } catch {
    throw new Error(`[seed-guard] File cấu hình host dev không hợp lệ: ${configPath}`);
  }

  const rawHosts =
    parsed && typeof parsed === "object" && Array.isArray((parsed as { allowedDevHosts?: unknown }).allowedDevHosts)
      ? (parsed as { allowedDevHosts: unknown[] }).allowedDevHosts
      : [];

  return rawHosts.map((entry) => {
    if (typeof entry !== "string" || !entry.trim()) {
      throw new Error("[seed-guard] Mọi phần tử trong allowedDevHosts phải là chuỗi hostname không rỗng.");
    }
    const clean = entry.trim().toLowerCase();
    // Chặn tuyệt đối trường hợp ghi nhầm URL hoặc mật khẩu (user:pass@host) vào file cấu hình
    if (clean.includes("@") || clean.includes("://") || clean.includes("/") || clean.includes(":")) {
      throw new Error(
        "[seed-guard] File seed-dev-hosts.json chỉ được chứa hostname thuần (không chứa URL, cổng hoặc mật khẩu)."
      );
    }
    return clean;
  });
}

function normalizeHostAllowlist(hostList: readonly string[]): Set<string> {
  return new Set(
    hostList.map((h) => {
      const clean = h.trim().toLowerCase();
      if (!clean || clean.includes("@") || clean.includes("://") || clean.includes("/") || clean.includes(":")) {
        throw new Error("[seed-guard] allowedDevHosts chỉ được chứa hostname thuần.");
      }
      return clean;
    })
  );
}

function isAllowedTargetHost(hostname: string, allowedDevHosts: ReadonlySet<string>): boolean {
  const normalized = hostname.toLowerCase();
  return ALLOWED_LOCAL_HOSTS.has(normalized) || allowedDevHosts.has(normalized);
}

function validateUrlTarget(
  rawUrl: string | undefined,
  label: string,
  allowedDevHosts: ReadonlySet<string>,
  guardTag: string
): void {
  if (!rawUrl || !rawUrl.trim()) {
    throw new Error(`[${guardTag}] Từ chối chạy: thiếu biến môi trường ${label}.`);
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error(`[${guardTag}] Từ chối chạy: ${label} không phải URL hợp lệ.`);
  }

  if (parsed.protocol !== "postgresql:" && parsed.protocol !== "postgres:") {
    throw new Error(`[${guardTag}] Từ chối chạy: giao thức ${parsed.protocol} của ${label} không hợp lệ.`);
  }

  if (!isAllowedTargetHost(parsed.hostname, allowedDevHosts)) {
    const dbName = parsed.pathname.replace(/^\//, "") || "(trống)";
    throw new Error(
      `[${guardTag}] TỪ CHỐI CHẠY VÌ AN TOÀN DỮ LIỆU: ${label} đang trỏ tới host="${parsed.hostname}", db="${dbName}" (không thuộc host local hay danh sách allowedDevHosts trong prisma/seed-dev-hosts.json).`
    );
  }
}

function readEnvFileKeys(filePath: string): Record<string, string> {
  if (!fs.existsSync(filePath)) return {};
  const result: Record<string, string> = {};
  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key === "DATABASE_URL" || key === "DIRECT_DATABASE_URL") {
      result[key] = val;
    }
  }
  return result;
}

/**
 * Rào chắn cứng chống xóa/ghi đè nhầm dữ liệu production trong prisma/seed.ts.
 * Host ngoài local chỉ được phép khi nằm tường minh trong prisma/seed-dev-hosts.json.
 * Không hỗ trợ bất kỳ biến hay cờ ghi đè (bypass) nào.
 */
export function assertSafeSeedEnvironment(
  env: Record<string, string | undefined> = process.env,
  customDevHosts?: readonly string[]
): void {
  if ((env.NODE_ENV || "").toLowerCase() === "production") {
    throw new Error("[seed-guard] Từ chối chạy seed khi NODE_ENV=production.");
  }

  const normalizedSet = normalizeHostAllowlist(customDevHosts ?? loadAllowedDevHosts());
  validateUrlTarget(env.DATABASE_URL, "DATABASE_URL", normalizedSet, "seed-guard");

  if (env.DIRECT_DATABASE_URL && env.DIRECT_DATABASE_URL.trim()) {
    validateUrlTarget(env.DIRECT_DATABASE_URL, "DIRECT_DATABASE_URL", normalizedSet, "seed-guard");
  }
}

/**
 * Rào chắn cứng ở Vitest setup: từ chối chạy test nếu DATABASE_URL hoặc DIRECT_DATABASE_URL
 * (từ process.env hoặc nạp từ .env/.env.local) trỏ ra ngoài host local hay danh sách allowedDevHosts.
 * Không hỗ trợ bất kỳ biến hay cờ bỏ qua (bypass) nào.
 */
export function assertSafeVitestDatabaseEnvironment(
  env: Record<string, string | undefined> = process.env,
  customDevHosts?: readonly string[],
  rootDir: string = process.cwd()
): void {
  const normalizedSet = normalizeHostAllowlist(customDevHosts ?? loadAllowedDevHosts());

  const envLocal = readEnvFileKeys(path.join(rootDir, ".env.local"));
  const envBase = readEnvFileKeys(path.join(rootDir, ".env"));

  const effectiveDbUrl = env.DATABASE_URL?.trim() || envLocal.DATABASE_URL || envBase.DATABASE_URL;
  const effectiveDirectUrl =
    env.DIRECT_DATABASE_URL?.trim() || envLocal.DIRECT_DATABASE_URL || envBase.DIRECT_DATABASE_URL;

  if (effectiveDbUrl) {
    validateUrlTarget(effectiveDbUrl, "DATABASE_URL", normalizedSet, "vitest-db-guard");
  }
  if (effectiveDirectUrl) {
    validateUrlTarget(effectiveDirectUrl, "DIRECT_DATABASE_URL", normalizedSet, "vitest-db-guard");
  }
}
