import { describe, expect, it } from "vitest";
import { assertSafeSeedEnvironment } from "../prisma/seedGuard";

describe("prisma/seedGuard safety barrier", () => {
  it("rejects execution when NODE_ENV=production even with localhost DB", () => {
    expect(() =>
      assertSafeSeedEnvironment({
        NODE_ENV: "production",
        DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/xp_voca_dev",
      })
    ).toThrow(/NODE_ENV=production/);
  });

  it("rejects execution when DATABASE_URL is missing or invalid", () => {
    expect(() => assertSafeSeedEnvironment({ NODE_ENV: "development" })).toThrow(/DATABASE_URL/);
    expect(() =>
      assertSafeSeedEnvironment({ NODE_ENV: "development", DATABASE_URL: "not-a-url" })
    ).toThrow(/không phải URL hợp lệ/);
  });

  it("rejects production Neon connection strings without exposing credentials", () => {
    const prodUrl =
      "postgresql://user:supersecretpass@ep-gentle-mountain-ah795z8f-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require";

    let caught: Error | null = null;
    try {
      assertSafeSeedEnvironment({
        NODE_ENV: "development",
        DATABASE_URL: prodUrl,
      });
    } catch (err) {
      caught = err as Error;
    }

    expect(caught).not.toBeNull();
    expect(caught?.message).toMatch(/TỪ CHỐI CHẠY SEED/);
    expect(caught?.message).toContain("ep-gentle-mountain-ah795z8f-pooler.c-3.us-east-1.aws.neon.tech");
    expect(caught?.message).not.toContain("supersecretpass");
  });

  it("rejects when DATABASE_URL is local but DIRECT_DATABASE_URL points to production", () => {
    expect(() =>
      assertSafeSeedEnvironment({
        NODE_ENV: "test",
        DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:5432/xp_voca_dev",
        DIRECT_DATABASE_URL:
          "postgresql://user:pass@ep-gentle-mountain-ah795z8f.c-3.us-east-1.aws.neon.tech/neondb",
      })
    ).toThrow(/DIRECT_DATABASE_URL/);
  });

  it("allows local Postgres hosts and explicit Neon dev/test branches or *_dev DBs", () => {
    expect(() =>
      assertSafeSeedEnvironment({
        NODE_ENV: "development",
        DATABASE_URL: "postgresql://postgres:postgres@127.0.0.1:5432/xp_voca_local",
        DIRECT_DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/xp_voca_local",
      })
    ).not.toThrow();

    expect(() =>
      assertSafeSeedEnvironment({
        NODE_ENV: "test",
        DATABASE_URL: "postgresql://postgres:postgres@postgres:5432/xp_voca_ci",
      })
    ).not.toThrow();

    expect(() =>
      assertSafeSeedEnvironment({
        NODE_ENV: "development",
        DATABASE_URL:
          "postgresql://user:pass@ep-gentle-mountain-dev-pooler.c-3.us-east-1.aws.neon.tech/neondb",
      })
    ).not.toThrow();

    expect(() =>
      assertSafeSeedEnvironment({
        NODE_ENV: "development",
        DATABASE_URL:
          "postgresql://user:pass@ep-custom-branch.c-3.us-east-1.aws.neon.tech/neondb_dev",
      })
    ).not.toThrow();
  });
});
