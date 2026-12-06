import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockAuthState = vi.hoisted(() => ({
  userId: null as string | null,
  adminAuthorized: false,
}));

const mockPrisma = vi.hoisted(() => ({
  profile: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    update: vi.fn(),
  },
  subscriptionOrder: {
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
  },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  withPrismaRetry: async <T>(fn: () => Promise<T>) => fn(),
  safeDbExecute: async <T>(fn: () => Promise<T>) => fn(),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuthState.userId,
  requireAdminUser: async () =>
    mockAuthState.adminAuthorized
      ? { authorized: true as const, userId: "admin_1" }
      : {
          authorized: false as const,
          response: new Response(JSON.stringify({ error: "Forbidden" }), { status: 403 }),
        },
}));

import { GET as cronGET, POST as cronPOST } from "../app/api/cron/daily-maintenance/route";
import { POST as confirmPOST } from "../app/api/subscription/confirm/route";
import { POST as webhookPOST } from "../app/api/subscription/webhook/route";
import { GET as checkoutGET, POST as checkoutPOST } from "../app/api/subscription/checkout/route";

describe("H1 — Fail-Closed Secret Verification Audit on Legacy Routes", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.userId = null;
    mockAuthState.adminAuthorized = false;
    process.env.PAYMENTS_ENABLED = "true";
    delete process.env.CRON_SECRET;
    delete process.env.PAYMENT_WEBHOOK_SECRET;
    delete process.env.SEPAY_WEBHOOK_TOKEN;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("rejects /api/cron/daily-maintenance with 401 across dev/test/prod whenever CRON_SECRET is missing or blank", async () => {
    for (const nodeEnv of ["development", "test", "production"] as const) {
      (process.env as Record<string, string | undefined>).NODE_ENV = nodeEnv;

      for (const secretVal of [undefined, "", "   "]) {
        if (secretVal === undefined) delete process.env.CRON_SECRET;
        else process.env.CRON_SECRET = secretVal;

        const r1 = await cronGET(
          new Request("http://localhost:3000/api/cron/daily-maintenance", { method: "GET" })
        );
        expect(r1.status).toBe(401);

        const r2 = await cronPOST(
          new Request("http://localhost:3000/api/cron/daily-maintenance", {
            method: "POST",
            headers: {
              Authorization: "Bearer ",
              "x-cron-secret": "",
            },
          })
        );
        expect(r2.status).toBe(401);
      }
    }

    expect(mockPrisma.profile.findMany).not.toHaveBeenCalled();
  });

  it("rejects /api/subscription/confirm when PAYMENT_WEBHOOK_SECRET is missing/empty or header is empty", async () => {
    for (const secretVal of [undefined, "", "   "]) {
      mockAuthState.userId = null;
      mockAuthState.adminAuthorized = false;
      if (secretVal === undefined) delete process.env.PAYMENT_WEBHOOK_SECRET;
      else process.env.PAYMENT_WEBHOOK_SECRET = secretVal;

      const reqNoSession = new NextRequest("http://localhost:3000/api/subscription/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-webhook-secret": "" },
        body: JSON.stringify({ planKey: "yearly", userId: "usr_victim" }),
      });
      const res1 = await confirmPOST(reqNoSession);
      expect(res1.status).toBe(401);

      // Even if authenticated as learner or local_user with empty secret header, never grants VIP
      mockAuthState.userId = "local_user";
      const resLocal = await confirmPOST(
        new NextRequest("http://localhost:3000/api/subscription/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-webhook-secret": "" },
          body: JSON.stringify({ planKey: "yearly", userId: "usr_victim" }),
        })
      );
      expect(resLocal.status).toBe(401);

      mockAuthState.userId = "usr_learner";
      mockPrisma.subscriptionOrder.findFirst.mockResolvedValueOnce({
        id: "ord_1",
        transferSyntax: "XP PRO LEARNER",
        status: "pending",
        amount: 828000,
      });
      const resLearner = await confirmPOST(
        new NextRequest("http://localhost:3000/api/subscription/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-webhook-secret": "" },
          body: JSON.stringify({ planKey: "yearly", userId: "usr_victim" }),
        })
      );
      expect(resLearner.status).toBe(403);
    }

    expect(mockPrisma.profile.update).not.toHaveBeenCalled();
  });

  it("rejects /api/subscription/webhook with 401 when webhook secrets are missing/empty or empty token/HMAC headers sent", async () => {
    for (const nodeEnv of ["development", "production"] as const) {
      (process.env as Record<string, string | undefined>).NODE_ENV = nodeEnv;

      for (const secretVal of [undefined, "", "   "]) {
        if (secretVal === undefined) {
          delete process.env.PAYMENT_WEBHOOK_SECRET;
          delete process.env.SEPAY_WEBHOOK_TOKEN;
        } else {
          process.env.PAYMENT_WEBHOOK_SECRET = secretVal;
          process.env.SEPAY_WEBHOOK_TOKEN = secretVal;
        }

        const res = await webhookPOST(
          new NextRequest("http://localhost:3000/api/subscription/webhook", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer ",
              "x-webhook-secret": "",
              "x-api-key": "",
              "x-webhook-signature": "",
            },
            body: JSON.stringify({ content: "XP PRO ABC", amount: 828000 }),
          })
        );
        expect(res.status).toBe(401);
      }
    }

    expect(mockPrisma.subscriptionOrder.findFirst).not.toHaveBeenCalled();
    expect(mockPrisma.profile.update).not.toHaveBeenCalled();
  });

  it("blocks unauthenticated and local_user access on /api/subscription/checkout", async () => {
    for (const uid of [null, "local_user", "guest_user"]) {
      mockAuthState.userId = uid;
      const g = await checkoutGET(
        new NextRequest("http://localhost:3000/api/subscription/checkout")
      );
      expect(g.status).toBe(401);

      const p = await checkoutPOST(
        new NextRequest("http://localhost:3000/api/subscription/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planKey: "yearly" }),
        })
      );
      expect(p.status).toBe(401);
    }
  });
});
