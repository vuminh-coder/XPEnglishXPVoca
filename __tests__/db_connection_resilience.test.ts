import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";

const { mockAuth, mockCache } = vi.hoisted(() => ({
  mockAuth: { userId: null as string | null },
  mockCache: { invalidateDashboardCache: vi.fn() },
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: mockCache.invalidateDashboardCache,
}));

import {
  getOptimizedDatabaseUrl,
  prisma,
  withPrismaRetry,
} from "@/infrastructure/database/prisma";
import { POST as postSkillPractice } from "@/app/api/user/skill-practice/route";

describe("Database Connection Resilience & Dual-Stack Neon Routing", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockAuth.userId = null;
    mockCache.invalidateDashboardCache.mockClear();
  });

  it("preserves original Neon hostname and caps connect_timeout without IPv4 rewriting", () => {
    const raw =
      "postgresql://user:secret@ep-example-test-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&connect_timeout=30&connection_limit=2";
    const optimized = getOptimizedDatabaseUrl(raw);

    expect(optimized).toBeDefined();
    const parsed = new URL(optimized!);
    expect(parsed.hostname).toBe(
      "ep-example-test-pooler.c-3.us-east-1.aws.neon.tech"
    );
    expect(parsed.password).toBe("secret");
    expect(parsed.searchParams.get("pgbouncer")).toBe("true");
    expect(parsed.searchParams.get("statement_cache_size")).toBe("0");
    expect(Number(parsed.searchParams.get("connection_limit"))).toBeGreaterThanOrEqual(10);
    expect(parsed.searchParams.get("connect_timeout")).toBe("10");
  });

  it("fails fast on P1001 unreachable host without double-waiting, while retrying transient socket resets", async () => {
    const p1001Op = vi.fn().mockRejectedValue(
      Object.assign(new Error("Can't reach database server"), { code: "P1001" })
    );
    await expect(withPrismaRetry(p1001Op, 2)).rejects.toThrow("Can't reach database server");
    expect(p1001Op).toHaveBeenCalledTimes(1);

    let tries = 0;
    const transientOp = vi.fn().mockImplementation(async () => {
      tries++;
      if (tries === 1) {
        throw new Error("PostgreSQL connection: Error(kind: Closed)");
      }
      return "ok";
    });
    await expect(withPrismaRetry(transientOp, 2)).resolves.toBe("ok");
    expect(transientOp).toHaveBeenCalledTimes(2);
  });

  it("skips redundant fallback writes in POST /api/user/skill-practice when transaction fails with P1001", async () => {
    mockAuth.userId = "user_resilience_01";
    const txSpy = vi
      .spyOn(prisma, "$transaction")
      .mockRejectedValueOnce(
        Object.assign(new Error("Can't reach database server"), { code: "P1001" })
      );
    const upsertSpy = vi.spyOn(prisma.dailySkillPractice, "upsert");
    const profileSpy = vi.spyOn(prisma.profile, "update");

    const req = new NextRequest("http://localhost:3000/api/user/skill-practice", {
      method: "POST",
      body: JSON.stringify({ skill: "speaking", minutes: 2, xp: 15 }),
    });

    const res = await postSkillPractice(req);
    const json = await res.json();

    expect(res.status).toBe(503);
    expect(json.success).toBe(false);
    expect(txSpy).toHaveBeenCalledTimes(1);
    expect(upsertSpy).not.toHaveBeenCalled();
    expect(profileSpy).not.toHaveBeenCalled();
    expect(mockCache.invalidateDashboardCache).not.toHaveBeenCalled();
  });

  it("excludes public/test-artifacts from .dockerignore, removes debug PNGs from public/, and avoids real Neon hostnames", () => {
    const repoRoot = process.cwd();
    const dockerignore = fs.readFileSync(path.join(repoRoot, ".dockerignore"), "utf8");
    expect(dockerignore).toMatch(/^\s*public\/test-artifacts\s*$/m);

    const publicFiles = fs.readdirSync(path.join(repoRoot, "public"));
    const staleDebugPngs = publicFiles.filter((file) =>
      /^(comprehension_.*|dictation_.*(?:100_verbatim|_debug|_deep_audit)|r35_.*|test_dictation_debug)\.png$/.test(
        file
      )
    );
    expect(staleDebugPngs).toEqual([]);

    const thisTestSource = fs.readFileSync(
      path.join(repoRoot, "__tests__", "db_connection_resilience.test.ts"),
      "utf8"
    );
    expect(thisTestSource).not.toContain(["ep-gentle", "mountain", "ah795z8f"].join("-"));
  });
});
