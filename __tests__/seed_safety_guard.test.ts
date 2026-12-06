import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  assertSafeSeedEnvironment,
  assertSafeVitestDatabaseEnvironment,
  loadAllowedDevHosts,
} from "../prisma/seedGuard";

describe("prisma/seedGuard safety barrier", () => {
  it("rejects execution when NODE_ENV=production even with local or allowlisted host", () => {
    expect(() =>
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "production",
          DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/xp_voca",
        },
        ["ep-branch.aws.neon.tech"]
      )
    ).toThrow(/NODE_ENV=production/);

    expect(() =>
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "production",
          DATABASE_URL: "postgresql://user:pass@ep-branch.aws.neon.tech/neondb",
        },
        ["ep-branch.aws.neon.tech"]
      )
    ).toThrow(/NODE_ENV=production/);
  });

  it("rejects execution when DATABASE_URL is missing or invalid", () => {
    expect(() => assertSafeSeedEnvironment({ NODE_ENV: "development" }, [])).toThrow(/DATABASE_URL/);
    expect(() =>
      assertSafeSeedEnvironment({ NODE_ENV: "development", DATABASE_URL: "not-a-url" }, [])
    ).toThrow(/không phải URL hợp lệ/);
  });

  it("rejects unlisted remote hosts even if DB name or hostname contains dev/test", () => {
    const prodUrl =
      "postgresql://user:supersecretpass@ep-prod-example-pooler.c-3.us-east-1.aws.neon.tech/neondb_dev?sslmode=require";

    let caught: Error | null = null;
    try {
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "development",
          DATABASE_URL: prodUrl,
        },
        []
      );
    } catch (err) {
      caught = err as Error;
    }

    expect(caught).not.toBeNull();
    expect(caught?.message).toMatch(/TỪ CHỐI CHẠY/);
    expect(caught?.message).toContain("ep-prod-example-pooler.c-3.us-east-1.aws.neon.tech");
    expect(caught?.message).not.toContain("supersecretpass");

    expect(() =>
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "development",
          DATABASE_URL: "postgresql://user:pass@ep-unlisted-dev.c-3.us-east-1.aws.neon.tech/neondb_test",
        },
        []
      )
    ).toThrow(/allowedDevHosts/);
  });

  it("rejects when DATABASE_URL is local but DIRECT_DATABASE_URL points to unlisted remote host", () => {
    expect(() =>
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "test",
          DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:5432/xp_voca",
          DIRECT_DATABASE_URL:
            "postgresql://user:pass@ep-prod-example.c-3.us-east-1.aws.neon.tech/neondb",
        },
        []
      )
    ).toThrow(/DIRECT_DATABASE_URL/);
  });

  it("allows local Postgres hosts and explicitly allowlisted dev hostnames only", () => {
    expect(() =>
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "development",
          DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:5432/xp_voca_local",
          DIRECT_DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/xp_voca_local",
        },
        []
      )
    ).not.toThrow();

    expect(() =>
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "test",
          DATABASE_URL: "postgresql://postgres:postgres@postgres:5432/xp_voca_ci",
        },
        []
      )
    ).not.toThrow();

    expect(() =>
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "development",
          DATABASE_URL:
            "postgresql://user:pass@ep-preview-branch-pooler.c-3.us-east-1.aws.neon.tech/neondb",
        },
        ["ep-preview-branch-pooler.c-3.us-east-1.aws.neon.tech"]
      )
    ).not.toThrow();
  });

  it("rejects URI or credential strings inside allowedDevHosts and validates repo config file", () => {
    expect(() =>
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "development",
          DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/xp_voca",
        },
        ["postgresql://user:pass@ep-dev.neon.tech/db"]
      )
    ).toThrow(/hostname thuần/);

    const repoConfigRaw = fs.readFileSync(
      path.resolve(process.cwd(), "prisma", "seed-dev-hosts.json"),
      "utf8"
    );
    expect(repoConfigRaw).not.toMatch(/postgresql:|@|password=/i);
    expect(Array.isArray(loadAllowedDevHosts())).toBe(true);
  });

  it("enforces vitest DB guard across process.env and .env/.env.local files", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vitest-db-guard-"));
    try {
      fs.writeFileSync(
        path.join(tmpDir, ".env"),
        'DATABASE_URL="postgresql://user:pass@ep-prod-example.c-3.us-east-1.aws.neon.tech/neondb"\n'
      );

      expect(() =>
        assertSafeVitestDatabaseEnvironment({}, [], tmpDir)
      ).toThrow(/vitest-db-guard/);

      expect(() =>
        assertSafeVitestDatabaseEnvironment(
          { DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/xp_voca_ci" },
          [],
          tmpDir
        )
      ).not.toThrow();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
