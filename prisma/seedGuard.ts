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

function isAllowedTargetHost(hostname: string, allowedDevHosts: ReadonlySet<string>): boolean {
  const normalized = hostname.toLowerCase();
  return ALLOWED_LOCAL_HOSTS.has(normalized) || allowedDevHosts.has(normalized);
}

function validateUrlTarget(
  rawUrl: string | undefined,
  label: string,
  allowedDevHosts: ReadonlySet<string>
): void {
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

  if (!isAllowedTargetHost(parsed.hostname, allowedDevHosts)) {
    const dbName = parsed.pathname.replace(/^\//, "") || "(trống)";
    throw new Error(
      `[seed-guard] TỪ CHỐI CHẠY SEED VÌ AN TOÀN DỮ LIỆU: ${label} đang trỏ tới host="${parsed.hostname}", db="${dbName}" (không thuộc host local hay danh sách allowedDevHosts trong prisma/seed-dev-hosts.json).`
    );
  }
}

/**
 * Rào chắn cứng chống xóa/ghi đè nhầm dữ liệu production trong prisma/seed.ts.
 * Host ngoài local chỉ được phép khi nằm tường minh trong prisma/seed-dev-hosts.json.
 * Không hỗ trợ bất kỳ biến hay cờ ghi đè (bypass) nào.
 */
export function assertSafeSeedEnvironment(
  env: NodeJS.ProcessEnv = process.env,
  customDevHosts?: readonly string[]
): void {
  if ((env.NODE_ENV || "").toLowerCase() === "production") {
    throw new Error("[seed-guard] Từ chối chạy seed khi NODE_ENV=production.");
  }

  const hostList = customDevHosts ?? loadAllowedDevHosts();
  const normalizedSet = new Set(
    hostList.map((h) => {
      const clean = h.trim().toLowerCase();
      if (!clean || clean.includes("@") || clean.includes("://") || clean.includes("/") || clean.includes(":")) {
        throw new Error("[seed-guard] allowedDevHosts chỉ được chứa hostname thuần.");
      }
      return clean;
    })
  );

  validateUrlTarget(env.DATABASE_URL, "DATABASE_URL", normalizedSet);

  if (env.DIRECT_DATABASE_URL && env.DIRECT_DATABASE_URL.trim()) {
    validateUrlTarget(env.DIRECT_DATABASE_URL, "DIRECT_DATABASE_URL", normalizedSet);
  }
}
