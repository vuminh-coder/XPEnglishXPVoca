import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";
import { NextRequest, type NextResponse } from "next/server";
import { assertSafeSeedEnvironment } from "../prisma/seedGuard";
import { seedPlanCatalog } from "../prisma/seedPlans";
import {
  analyzeSchemaDrift,
  formatSchemaDriftReport,
  parseMigrationFolderSpecs,
  parsePrismaSchemaTables,
  sanitizeSecretOutput,
  type SchemaDriftReport,
} from "../infrastructure/database/schemaDriftChecker";
import { hashValueForAudit } from "../infrastructure/security/auditLog";

export interface SmokeStepResult {
  name: string;
  status: number | "OK";
  detail: string;
}

export interface PostDeleteDbState {
  profileExists: boolean;
  orderExistsWithNullUser: boolean;
}

export interface DevBranchSmokeSummary {
  passed: boolean;
  userId: string;
  createdOrderId: string;
  steps: SmokeStepResult[];
}

export interface DevBranchSmokeDeps {
  env: Record<string, string | undefined>;
  customDevHosts?: readonly string[];
  checkDrift: () => Promise<SchemaDriftReport>;
  ensurePlanCatalog: () => Promise<void>;
  registerHandler: (req: NextRequest) => Promise<NextResponse | Response>;
  loginHandler: (req: NextRequest) => Promise<NextResponse | Response>;
  meHandler: (req: NextRequest) => Promise<NextResponse | Response>;
  exportHandler: (req: NextRequest) => Promise<NextResponse | Response>;
  createPaymentOrderHandler: (req: Request) => Promise<NextResponse | Response>;
  deleteAccountHandler: (req: NextRequest) => Promise<NextResponse | Response>;
  verifyPostDeleteState: (
    userId: string,
    orderId: string
  ) => Promise<PostDeleteDbState>;
  cleanupSmokeArtifacts: (userId: string | null, orderId: string | null, email: string) => Promise<void>;
}

const SMOKE_ORIGIN = "http://127.0.0.1:3000";
const SMOKE_HOST = "127.0.0.1:3000";

function loadEnvFileIntoProcess(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    if (!key || process.env[key] !== undefined) continue;
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

export function ensureDevSmokeEnvLoaded(): void {
  // Ưu tiên .env.local trước .env giống Next.js/vitest.setup, không ghi đè biến đã đặt ở shell.
  loadEnvFileIntoProcess(path.resolve(process.cwd(), ".env.local"));
  loadEnvFileIntoProcess(path.resolve(process.cwd(), ".env"));
}

export function extractSessionCookieValue(response: Response): string | null {
  const withCookies = response as NextResponse;
  if (typeof withCookies.cookies?.get === "function") {
    const parsed = withCookies.cookies.get("xp_voca_session")?.value;
    if (parsed) return parsed;
  }

  const headersObj = response.headers as Headers & { getSetCookie?: () => string[] };
  const setCookieValues =
    typeof headersObj.getSetCookie === "function"
      ? headersObj.getSetCookie()
      : response.headers.get("set-cookie")
        ? [response.headers.get("set-cookie") as string]
        : [];

  for (const headerLine of setCookieValues) {
    const match = /(?:^|,\s*|\s)xp_voca_session=([^;,\s]+)/.exec(headerLine);
    if (match?.[1]) {
      return decodeURIComponent(match[1]);
    }
  }
  return null;
}

function makeSmokeRequest(
  pathname: string,
  options: {
    method: string;
    cookie?: string | null;
    body?: unknown;
    smokeIp: string;
  }
): NextRequest {
  const headers: Record<string, string> = {
    origin: SMOKE_ORIGIN,
    host: SMOKE_HOST,
    "x-real-ip": options.smokeIp,
  };
  if (options.cookie) {
    headers.cookie = `xp_voca_session=${encodeURIComponent(options.cookie)}`;
  }
  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }

  return new NextRequest(`${SMOKE_ORIGIN}${pathname}`, {
    method: options.method,
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });
}

async function readJsonSafe(res: Response): Promise<Record<string, unknown>> {
  const text = await res.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { rawText: text.slice(0, 300) };
  }
}

function assertOkStatus(stepName: string, actual: number, expected: number | number[], payload: unknown): void {
  const allowed = Array.isArray(expected) ? expected : [expected];
  if (!allowed.includes(actual)) {
    throw new Error(
      `[smoke:dev-db] Bước "${stepName}" thất bại (HTTP ${actual}, mong đợi ${allowed.join("/")}): ${sanitizeSecretOutput(
        JSON.stringify(payload)
      )}`
    );
  }
}

async function buildDefaultSmokeDeps(env: Record<string, string | undefined>): Promise<DevBranchSmokeDeps> {
  const { prisma } = await import("../infrastructure/database/prisma");
  const { POST: registerHandler } = await import("../app/api/auth/register/route");
  const { POST: loginHandler } = await import("../app/api/auth/login/route");
  const { GET: meHandler } = await import("../app/api/auth/me/route");
  const { GET: exportHandler } = await import("../app/api/user/export/route");
  const { POST: createPaymentOrderHandler } = await import("../app/api/payments/orders/route");
  const { DELETE: deleteAccountHandler } = await import("../app/api/user/account/route");

  return {
    env,
    checkDrift: async () => {
      const schemaSource = fs.readFileSync(
        path.join(process.cwd(), "prisma", "schema.prisma"),
        "utf8"
      );
      const expectedTables = parsePrismaSchemaTables(schemaSource);
      const migrations = parseMigrationFolderSpecs(
        path.join(process.cwd(), "prisma", "migrations")
      );

      const columnRows = await prisma.$queryRawUnsafe<
        Array<{ table_name: string; column_name: string }>
      >(
        `SELECT table_name, column_name
         FROM information_schema.columns
         WHERE table_schema = current_schema()
         ORDER BY table_name, ordinal_position`
      );
      const indexRows = await prisma.$queryRawUnsafe<
        Array<{ tablename: string; indexname: string }>
      >(
        `SELECT tablename, indexname
         FROM pg_indexes
         WHERE schemaname = current_schema()`
      );
      const regRows = await prisma.$queryRawUnsafe<Array<{ reg: string | null }>>(
        `SELECT to_regclass('_prisma_migrations')::text AS reg`
      );
      const hasMigrationsTable = Boolean(regRows[0]?.reg);

      const appliedMigrationNames = new Set<string>();
      if (hasMigrationsTable) {
        const migRows = await prisma.$queryRawUnsafe<
          Array<{ migration_name: string; finished_at: Date | null; rolled_back_at: Date | null }>
        >(
          `SELECT migration_name, finished_at, rolled_back_at
           FROM "_prisma_migrations"`
        );
        for (const row of migRows) {
          if (row.finished_at && !row.rolled_back_at) {
            appliedMigrationNames.add(row.migration_name);
          }
        }
      }

      const dbColumnsByTable = new Map<string, Set<string>>();
      for (const row of columnRows) {
        let set = dbColumnsByTable.get(row.table_name);
        if (!set) {
          set = new Set<string>();
          dbColumnsByTable.set(row.table_name, set);
        }
        set.add(row.column_name);
      }

      const dbIndexesByTable = new Map<string, Set<string>>();
      for (const row of indexRows) {
        let set = dbIndexesByTable.get(row.tablename);
        if (!set) {
          set = new Set<string>();
          dbIndexesByTable.set(row.tablename, set);
        }
        set.add(row.indexname);
      }

      return analyzeSchemaDrift({
        expectedTables,
        migrations,
        dbColumnsByTable,
        dbIndexesByTable,
        hasMigrationsTable,
        appliedMigrationNames,
      });
    },
    ensurePlanCatalog: async () => {
      await seedPlanCatalog(prisma, { dryRun: false });
    },
    registerHandler,
    loginHandler,
    meHandler,
    exportHandler,
    createPaymentOrderHandler,
    deleteAccountHandler,
    verifyPostDeleteState: async (userId, orderId) => {
      const [profileRow, orderRow] = await Promise.all([
        prisma.profile.findUnique({ where: { id: userId }, select: { id: true } }),
        prisma.paymentOrder.findUnique({ where: { id: orderId }, select: { id: true, userId: true } }),
      ]);
      return {
        profileExists: Boolean(profileRow),
        orderExistsWithNullUser: Boolean(orderRow && orderRow.userId === null),
      };
    },
    cleanupSmokeArtifacts: async (userId, orderId, email) => {
      try {
        if (orderId) {
          await prisma.paymentEvent.deleteMany({ where: { orderId } });
          await prisma.subscriptionEntitlement.deleteMany({ where: { orderId } });
          await prisma.paymentOrder.deleteMany({ where: { id: orderId } });
          await prisma.auditLog.deleteMany({ where: { targetId: orderId } });
        }
        if (userId) {
          await prisma.ephemeralState.deleteMany({
            where: { key: `jwt_revoked:${userId}` },
          });
          await prisma.auditLog.deleteMany({
            where: {
              OR: [
                { actorId: userId },
                { actorId: hashValueForAudit(userId) },
                { targetId: userId },
              ],
            },
          });
          await prisma.profile.deleteMany({ where: { id: userId } });
        } else if (email) {
          await prisma.profile.deleteMany({ where: { email } });
        }
      } catch (cleanupErr) {
        console.warn(
          "[smoke:dev-db] Cảnh báo khi dọn dữ liệu smoke:",
          sanitizeSecretOutput(cleanupErr instanceof Error ? cleanupErr.message : String(cleanupErr))
        );
      } finally {
        await prisma.$disconnect().catch(() => {});
      }
    },
  };
}

export async function runDevBranchSmoke(
  partialDeps: Partial<DevBranchSmokeDeps> = {}
): Promise<DevBranchSmokeSummary> {
  const env = partialDeps.env ?? process.env;

  // Rào chắn bắt buộc: chỉ cho phép local host hoặc host dev trong prisma/seed-dev-hosts.json
  assertSafeSeedEnvironment(env, partialDeps.customDevHosts);

  if (!env.JWT_SECRET?.trim()) {
    throw new Error("[smoke:dev-db] Thiếu JWT_SECRET để chạy smoke auth/me/JWT.");
  }

  const hasAllHandlers =
    partialDeps.checkDrift &&
    partialDeps.ensurePlanCatalog &&
    partialDeps.registerHandler &&
    partialDeps.loginHandler &&
    partialDeps.meHandler &&
    partialDeps.exportHandler &&
    partialDeps.createPaymentOrderHandler &&
    partialDeps.deleteAccountHandler &&
    partialDeps.verifyPostDeleteState &&
    partialDeps.cleanupSmokeArtifacts;

  const deps: DevBranchSmokeDeps = hasAllHandlers
    ? (partialDeps as DevBranchSmokeDeps)
    : {
        ...(await buildDefaultSmokeDeps(env)),
        ...partialDeps,
        env,
      };

  const runSuffix = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  const smokeEmail = `smoke_${runSuffix}@xpenglish.example`;
  const smokePassword = `SmokePass!${runSuffix}`;
  const smokeIp = `127.0.1.${10 + Math.floor(Math.random() * 200)}`;

  const originalPaymentsEnabled = env.PAYMENTS_ENABLED;
  const originalProviderMode = env.PAYMENT_PROVIDER_MODE;
  const originalAppUrl = env.NEXT_PUBLIC_APP_URL;
  const originalAllowedOrigins = env.ALLOWED_ORIGINS;

  const steps: SmokeStepResult[] = [];
  let userId: string | null = null;
  let createdOrderId: string | null = null;

  try {
    // 1. db:check (fail-fast nếu có drift hoặc thiếu migration)
    const driftReport = await deps.checkDrift();
    if (driftReport.hasDrift) {
      throw new Error(
        `[smoke:dev-db] Phát hiện DRIFT schema, dừng smoke trước khi ghi DB:\n${formatSchemaDriftReport(
          driftReport
        )}`
      );
    }
    steps.push({
      name: "db:check",
      status: "OK",
      detail: `${driftReport.totalExpectedTables} bảng, ${driftReport.appliedMigrationsCount} migration đã áp dụng`,
    });

    await deps.ensurePlanCatalog();

    // Ép base URL/origin nội bộ trong suốt lượt chạy in-process để CSRF và PayOS mock callback nhất quán
    env.NEXT_PUBLIC_APP_URL = SMOKE_ORIGIN;
    delete env.ALLOWED_ORIGINS;

    // 2. POST /api/auth/register
    const registerRes = await deps.registerHandler(
      makeSmokeRequest("/api/auth/register", {
        method: "POST",
        smokeIp,
        body: {
          fullName: `Smoke Tester ${runSuffix}`,
          email: smokeEmail,
          password: smokePassword,
          termsAccepted: true,
        },
      })
    );
    const registerBody = await readJsonSafe(registerRes);
    assertOkStatus("register", registerRes.status, 200, registerBody);
    const registerCookie = extractSessionCookieValue(registerRes);
    const regUser = registerBody.user as { id?: string } | undefined;
    if (!registerCookie || !regUser?.id) {
      throw new Error("[smoke:dev-db] register không trả về session cookie hoặc user.id.");
    }
    userId = regUser.id;
    steps.push({
      name: "register",
      status: registerRes.status,
      detail: `Tạo user ${userId}`,
    });

    // 3. GET /api/auth/me
    const meBeforeRes = await deps.meHandler(
      makeSmokeRequest("/api/auth/me", {
        method: "GET",
        cookie: registerCookie,
        smokeIp,
      })
    );
    const meBeforeBody = await readJsonSafe(meBeforeRes);
    assertOkStatus("auth:me", meBeforeRes.status, 200, meBeforeBody);
    if (meBeforeBody.success !== true || !(meBeforeBody.data as { id?: string } | undefined)?.id) {
      throw new Error("[smoke:dev-db] GET /api/auth/me trả về dữ liệu không hợp lệ.");
    }
    steps.push({
      name: "auth:me",
      status: meBeforeRes.status,
      detail: "Xác thực session hợp lệ",
    });

    // 4. POST /api/auth/login
    const loginRes = await deps.loginHandler(
      makeSmokeRequest("/api/auth/login", {
        method: "POST",
        smokeIp,
        body: {
          emailOrUsername: smokeEmail,
          password: smokePassword,
          rememberMe: true,
        },
      })
    );
    const loginBody = await readJsonSafe(loginRes);
    assertOkStatus("login", loginRes.status, 200, loginBody);
    const sessionCookie = extractSessionCookieValue(loginRes) ?? registerCookie;
    steps.push({
      name: "login",
      status: loginRes.status,
      detail: "Đăng nhập thành công và nhận JWT cookie mới",
    });

    // 5. GET /api/user/export
    const exportRes = await deps.exportHandler(
      makeSmokeRequest("/api/user/export?section=all", {
        method: "GET",
        cookie: sessionCookie,
        smokeIp,
      })
    );
    const exportRaw = await exportRes.text();
    let exportJson: Record<string, unknown> = {};
    try {
      exportJson = JSON.parse(exportRaw) as Record<string, unknown>;
    } catch {
      exportJson = {};
    }
    assertOkStatus("user:export", exportRes.status, 200, exportJson);
    if (!exportJson.profile || exportRaw.includes('"passwordHash"') || exportRaw.includes('"emailVerificationToken"')) {
      throw new Error("[smoke:dev-db] Payload /api/user/export thiếu profile hoặc lọt trường nhạy cảm.");
    }
    steps.push({
      name: "user:export",
      status: exportRes.status,
      detail: `Xuất JSON sạch (${Buffer.byteLength(exportRaw, "utf8")} bytes)`,
    });

    // 6. POST /api/payments/orders với PAYMENTS_ENABLED=false
    env.PAYMENTS_ENABLED = "false";
    const disabledOrderRes = await deps.createPaymentOrderHandler(
      makeSmokeRequest("/api/payments/orders", {
        method: "POST",
        cookie: sessionCookie,
        smokeIp,
        body: {
          planId: "yearly",
          idempotencyKey: crypto.randomUUID(),
          adultOrGuardianConfirmed: true,
        },
      })
    );
    const disabledOrderBody = await readJsonSafe(disabledOrderRes);
    assertOkStatus("payments:disabled", disabledOrderRes.status, 503, disabledOrderBody);
    if (disabledOrderBody.code !== "PAYMENTS_DISABLED") {
      throw new Error("[smoke:dev-db] Khi PAYMENTS_ENABLED=false phải trả code PAYMENTS_DISABLED.");
    }
    steps.push({
      name: "payments:disabled",
      status: disabledOrderRes.status,
      detail: "Kill-switch PAYMENTS_ENABLED=false chặn tạo đơn đúng 503",
    });

    // 7. POST /api/payments/orders với PAYMENTS_ENABLED=true (mock provider trên dev)
    env.PAYMENTS_ENABLED = "true";
    env.PAYMENT_PROVIDER_MODE = "mock";
    const enabledOrderRes = await deps.createPaymentOrderHandler(
      makeSmokeRequest("/api/payments/orders", {
        method: "POST",
        cookie: sessionCookie,
        smokeIp,
        body: {
          planId: "yearly",
          idempotencyKey: crypto.randomUUID(),
          adultOrGuardianConfirmed: true,
        },
      })
    );
    const enabledOrderBody = await readJsonSafe(enabledOrderRes);
    assertOkStatus("payments:enabled", enabledOrderRes.status, [200, 201], enabledOrderBody);
    const createdOrder = enabledOrderBody.order as { id?: string } | undefined;
    if (!createdOrder?.id) {
      throw new Error("[smoke:dev-db] POST /api/payments/orders thiếu order.id.");
    }
    createdOrderId = createdOrder.id;
    steps.push({
      name: "payments:enabled",
      status: enabledOrderRes.status,
      detail: `Tạo đơn V2 thành công (${createdOrderId})`,
    });

    // 8. DELETE /api/user/account
    const deleteRes = await deps.deleteAccountHandler(
      makeSmokeRequest("/api/user/account", {
        method: "DELETE",
        cookie: sessionCookie,
        smokeIp,
        body: {
          currentPassword: smokePassword,
        },
      })
    );
    const deleteBody = await readJsonSafe(deleteRes);
    assertOkStatus("user:delete", deleteRes.status, 200, deleteBody);
    if (deleteBody.deleted !== true) {
      throw new Error("[smoke:dev-db] DELETE /api/user/account không trả deleted=true.");
    }
    steps.push({
      name: "user:delete",
      status: deleteRes.status,
      detail: "Xóa cứng tài khoản thành công",
    });

    // 9. Xác nhận token cũ bị thu hồi + profile bị xóa + đơn thanh toán ẩn danh userId = null
    const meAfterRes = await deps.meHandler(
      makeSmokeRequest("/api/auth/me", {
        method: "GET",
        cookie: sessionCookie,
        smokeIp,
      })
    );
    const meAfterBody = await readJsonSafe(meAfterRes);
    if (meAfterRes.status !== 401 && meAfterBody.data !== null) {
      throw new Error(
        `[smoke:dev-db] JWT cũ vẫn chưa bị thu hồi sau khi xóa tài khoản (HTTP ${meAfterRes.status}).`
      );
    }

    const postDb = await deps.verifyPostDeleteState(userId, createdOrderId);
    if (postDb.profileExists || !postDb.orderExistsWithNullUser) {
      throw new Error(
        `[smoke:dev-db] Trạng thái DB sau xóa không khớp: profileExists=${postDb.profileExists}, orderExistsWithNullUser=${postDb.orderExistsWithNullUser}`
      );
    }
    steps.push({
      name: "post_delete:verify",
      status: meAfterRes.status,
      detail: "JWT bị thu hồi (401), Profile đã xóa, PaymentOrder giữ nguyên với userId=null",
    });

    return {
      passed: true,
      userId,
      createdOrderId,
      steps,
    };
  } finally {
    if (originalPaymentsEnabled === undefined) delete env.PAYMENTS_ENABLED;
    else env.PAYMENTS_ENABLED = originalPaymentsEnabled;

    if (originalProviderMode === undefined) delete env.PAYMENT_PROVIDER_MODE;
    else env.PAYMENT_PROVIDER_MODE = originalProviderMode;

    if (originalAppUrl === undefined) delete env.NEXT_PUBLIC_APP_URL;
    else env.NEXT_PUBLIC_APP_URL = originalAppUrl;

    if (originalAllowedOrigins === undefined) delete env.ALLOWED_ORIGINS;
    else env.ALLOWED_ORIGINS = originalAllowedOrigins;

    await deps.cleanupSmokeArtifacts(userId, createdOrderId, smokeEmail);
  }
}

async function runCli(): Promise<void> {
  ensureDevSmokeEnvLoaded();
  const summary = await runDevBranchSmoke();
  console.log("=== SMOKE TEST NEON DEV BRANCH: THÀNH CÔNG ===");
  for (const step of summary.steps) {
    console.log(`  [PASS] ${step.name} (${step.status}): ${step.detail}`);
  }
}

const isMainModule =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  runCli().catch((err) => {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(sanitizeSecretOutput(msg));
    process.exit(1);
  });
}
