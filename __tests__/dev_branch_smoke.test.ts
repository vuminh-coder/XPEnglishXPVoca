import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it, vi } from "vitest";
import { NextResponse } from "next/server";
import type { SchemaDriftReport } from "../infrastructure/database/schemaDriftChecker";
import {
  extractSessionCookieValue,
  runDevBranchSmoke,
  type DevBranchSmokeDeps,
} from "../scripts/dev-branch-smoke";

function buildCleanDriftReport(): SchemaDriftReport {
  return {
    totalExpectedTables: 28,
    totalExpectedColumns: 292,
    hasMigrationsTable: true,
    appliedMigrationsCount: 3,
    missingTables: [],
    missingColumns: [],
    missingIndexes: [],
    unappliedMigrations: [],
    hasDrift: false,
  };
}

describe("scripts/dev-branch-smoke — Safety Guard, Schema Check & End-to-End Flow", () => {
  it("extracts xp_voca_session cookie cleanly from Set-Cookie header", () => {
    const res = NextResponse.json({ success: true });
    res.cookies.set("xp_voca_session", "jwt_token_abc123", {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
    });

    expect(extractSessionCookieValue(res)).toBe("jwt_token_abc123");
  });

  it("refuses immediately BEFORE touching DB when DATABASE_URL points to an unlisted remote host", async () => {
    const checkDrift = vi.fn();
    const registerHandler = vi.fn();

    const env: Record<string, string | undefined> = {
      NODE_ENV: "development",
      DATABASE_URL: "postgresql://user:secret@ep-live-prod.us-east-1.aws.neon.tech/neondb?sslmode=require",
      JWT_SECRET: "smoke_test_jwt_secret_1234567890",
    };

    await expect(
      runDevBranchSmoke({
        env,
        customDevHosts: [],
        checkDrift,
        ensurePlanCatalog: vi.fn(),
        registerHandler,
        loginHandler: vi.fn(),
        meHandler: vi.fn(),
        exportHandler: vi.fn(),
        createPaymentOrderHandler: vi.fn(),
        deleteAccountHandler: vi.fn(),
        verifyPostDeleteState: vi.fn(),
        cleanupSmokeArtifacts: vi.fn(),
      })
    ).rejects.toThrow(/TỪ CHỐI CHẠY VÌ AN TOÀN DỮ LIỆU/);

    expect(checkDrift).not.toHaveBeenCalled();
    expect(registerHandler).not.toHaveBeenCalled();
  });

  it("aborts BEFORE writing any smoke rows when db:check detects schema drift", async () => {
    const registerHandler = vi.fn();
    const env: Record<string, string | undefined> = {
      NODE_ENV: "development",
      DATABASE_URL: "postgresql://dev:dev@127.0.0.1:5432/xp_dev",
      JWT_SECRET: "smoke_test_jwt_secret_1234567890",
    };

    await expect(
      runDevBranchSmoke({
        env,
        customDevHosts: [],
        checkDrift: vi.fn(async () => ({
          ...buildCleanDriftReport(),
          hasDrift: true,
          missingColumns: ["profiles.age_confirmed_at"],
        })),
        ensurePlanCatalog: vi.fn(),
        registerHandler,
        loginHandler: vi.fn(),
        meHandler: vi.fn(),
        exportHandler: vi.fn(),
        createPaymentOrderHandler: vi.fn(),
        deleteAccountHandler: vi.fn(),
        verifyPostDeleteState: vi.fn(),
        cleanupSmokeArtifacts: vi.fn(),
      })
    ).rejects.toThrow(/DRIFT/i);

    expect(registerHandler).not.toHaveBeenCalled();
  });

  it("executes register -> me -> login -> export -> payments (false/true) -> delete -> verify revoked + anonymized and restores env", async () => {
    const callOrder: string[] = [];
    const env: Record<string, string | undefined> = {
      NODE_ENV: "development",
      DATABASE_URL: "postgresql://dev:dev@127.0.0.1:5432/xp_dev",
      JWT_SECRET: "smoke_test_jwt_secret_1234567890",
      PAYMENTS_ENABLED: "false",
      PAYMENT_PROVIDER_MODE: "sandbox",
      NEXT_PUBLIC_APP_URL: "https://original.example.com",
    };

    const deps: DevBranchSmokeDeps = {
      env,
      customDevHosts: [],
      checkDrift: vi.fn(async () => {
        callOrder.push("db:check");
        return buildCleanDriftReport();
      }),
      ensurePlanCatalog: vi.fn(async () => {
        callOrder.push("seedPlans");
      }),
      registerHandler: vi.fn(async (req) => {
        const body = await req.json();
        callOrder.push(`register:${body.email}`);
        expect(body.termsAccepted).toBe(true);
        const res = NextResponse.json(
          {
            success: true,
            user: { id: "usr_smoke_1", email: body.email },
          },
          { status: 200 }
        );
        res.cookies.set("xp_voca_session", "smoke_jwt_v1", { httpOnly: true, path: "/" });
        return res;
      }),
      meHandler: vi.fn(async () => {
        if (!callOrder.includes("delete")) {
          callOrder.push("me:before_delete");
          return NextResponse.json(
            { success: true, data: { id: "usr_smoke_1", email: "smoke@xp.local" } },
            { status: 200 }
          );
        }
        callOrder.push("me:after_delete");
        return NextResponse.json({ success: false, data: null }, { status: 401 });
      }),
      loginHandler: vi.fn(async (req) => {
        const body = await req.json();
        callOrder.push(`login:${body.emailOrUsername}`);
        const res = NextResponse.json(
          { success: true, user: { id: "usr_smoke_1" } },
          { status: 200 }
        );
        res.cookies.set("xp_voca_session", "smoke_jwt_v2", { httpOnly: true, path: "/" });
        return res;
      }),
      exportHandler: vi.fn(async () => {
        callOrder.push("export");
        return NextResponse.json(
          {
            meta: {
              exportedAt: new Date().toISOString(),
              formatVersion: "1.0",
              userId: "usr_smoke_1",
              section: "all",
              truncated: false,
            },
            data: {
              profile: { id: "usr_smoke_1" },
            },
          },
          { status: 200 }
        );
      }),
      createPaymentOrderHandler: vi.fn(async (req) => {
        const body = await req.json();
        expect(body.adultOrGuardianConfirmed).toBe(true);
        if (env.PAYMENTS_ENABLED !== "true") {
          callOrder.push("payment:disabled");
          return NextResponse.json(
            { success: false, code: "PAYMENTS_DISABLED" },
            { status: 503 }
          );
        }
        expect(env.PAYMENT_PROVIDER_MODE).toBe("mock");
        callOrder.push("payment:enabled");
        return NextResponse.json(
          {
            success: true,
            created: true,
            order: { id: "ord_smoke_1", status: "PENDING" },
          },
          { status: 201 }
        );
      }),
      deleteAccountHandler: vi.fn(async (req) => {
        const body = await req.json();
        expect(typeof body.currentPassword).toBe("string");
        callOrder.push("delete");
        return NextResponse.json({ success: true, deleted: true }, { status: 200 });
      }),
      verifyPostDeleteState: vi.fn(async () => {
        callOrder.push("verify_db");
        return {
          profileExists: false,
          orderExistsWithNullUser: true,
        };
      }),
      cleanupSmokeArtifacts: vi.fn(async () => {
        callOrder.push("cleanup");
      }),
    };

    const summary = await runDevBranchSmoke(deps);

    expect(summary.passed).toBe(true);
    expect(summary.userId).toBe("usr_smoke_1");
    expect(summary.createdOrderId).toBe("ord_smoke_1");
    expect(summary.steps.map((s) => s.name)).toEqual([
      "db:check",
      "register",
      "auth:me",
      "login",
      "user:export",
      "payments:disabled",
      "payments:enabled",
      "user:delete",
      "post_delete:verify",
    ]);
    expect(callOrder).toEqual([
      "db:check",
      "seedPlans",
      expect.stringMatching(/^register:/),
      "me:before_delete",
      expect.stringMatching(/^login:/),
      "export",
      "payment:disabled",
      "payment:enabled",
      "delete",
      "me:after_delete",
      "verify_db",
      "cleanup",
    ]);
    expect(env.PAYMENTS_ENABLED).toBe("false");
    expect(env.PAYMENT_PROVIDER_MODE).toBe("sandbox");
    expect(env.NEXT_PUBLIC_APP_URL).toBe("https://original.example.com");
  });

  it("does NOT eagerly load .env (via transitive @prisma/client import) before ensureDevSmokeEnvLoaded runs", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "xp-smoke-lazy-prisma-"));
    try {
      fs.writeFileSync(
        path.join(tmpDir, ".env"),
        'DATABASE_URL="postgresql://prod:secret@ep-prod-eager.us-east-1.aws.neon.tech/neondb"\n',
        "utf8"
      );
      fs.writeFileSync(
        path.join(tmpDir, ".env.local"),
        'DATABASE_URL="postgresql://dev:secret@ep-dev-lazy.us-east-1.aws.neon.tech/neondb"\n',
        "utf8"
      );

      const smokeModuleUrl = new URL("../scripts/dev-branch-smoke.ts", import.meta.url).href;
      const probeFile = path.join(tmpDir, "probe.ts");
      fs.writeFileSync(
        probeFile,
        `import { ensureDevSmokeEnvLoaded } from ${JSON.stringify(smokeModuleUrl)};
const beforeLoad = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL).hostname : null;
ensureDevSmokeEnvLoaded();
const afterLoad = process.env.DATABASE_URL ? new URL(process.env.DATABASE_URL).hostname : null;
console.log(JSON.stringify({ beforeLoad, afterLoad }));
`,
        "utf8"
      );

      const childEnv: Record<string, string> = {};
      for (const [k, v] of Object.entries(process.env)) {
        if (v !== undefined && k !== "DATABASE_URL" && k !== "DIRECT_DATABASE_URL") {
          childEnv[k] = v;
        }
      }

      const tsxBin = path.resolve(process.cwd(), "node_modules", "tsx", "dist", "cli.mjs");
      const tsconfigPath = path.resolve(process.cwd(), "tsconfig.json");
      const res = spawnSync(process.execPath, [tsxBin, "--tsconfig", tsconfigPath, probeFile], {
        cwd: tmpDir,
        env: childEnv as NodeJS.ProcessEnv,
        encoding: "utf8",
      });

      if (res.status !== 0) {
        throw new Error(`tsx child failed (${res.status}): ${res.stderr}`);
      }
      expect(res.status).toBe(0);
      const parsed = JSON.parse(res.stdout.trim()) as {
        beforeLoad: string | null;
        afterLoad: string | null;
      };
      expect(parsed.beforeLoad).toBeNull();
      expect(parsed.afterLoad).toBe("ep-dev-lazy.us-east-1.aws.neon.tech");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
