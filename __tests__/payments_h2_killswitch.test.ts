import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockAuthState = vi.hoisted(() => ({
  userId: "usr_valid_learner" as string | null,
}));

const mockPrisma = vi.hoisted(() => ({
  profile: { findUnique: vi.fn(), update: vi.fn() },
  subscriptionOrder: { findFirst: vi.fn(), findMany: vi.fn(), create: vi.fn() },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  withPrismaRetry: async <T>(fn: () => Promise<T>) => fn(),
  safeDbExecute: async <T>(fn: () => Promise<T>) => fn(),
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuthState.userId,
  requireAdminUser: async () => ({ authorized: true as const, userId: "admin_1" }),
}));

import { GET as checkoutGET, POST as checkoutPOST } from "../app/api/subscription/checkout/route";
import { POST as confirmPOST } from "../app/api/subscription/confirm/route";
import { POST as webhookPOST } from "../app/api/subscription/webhook/route";
import { GET as statusGET } from "../app/api/subscription/status/route";

describe("H2 — PAYMENTS_ENABLED Kill Switch on Legacy Subscription Routes", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.userId = "usr_valid_learner";
    process.env.PAYMENT_WEBHOOK_SECRET = "valid_secret_for_killswitch_test";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("defaults to OFF (503) when PAYMENTS_ENABLED is missing, blank, or false across checkout/confirm/webhook", async () => {
    for (const val of [undefined, "", "false", "0"]) {
      if (val === undefined) delete process.env.PAYMENTS_ENABLED;
      else process.env.PAYMENTS_ENABLED = val;

      const cGet = await checkoutGET(
        new NextRequest("http://localhost:3000/api/subscription/checkout")
      );
      expect(cGet.status).toBe(503);
      expect((await cGet.json()).code).toBe("PAYMENTS_DISABLED");

      const cPost = await checkoutPOST(
        new NextRequest("http://localhost:3000/api/subscription/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planKey: "yearly" }),
        })
      );
      expect(cPost.status).toBe(503);

      const cfPost = await confirmPOST(
        new NextRequest("http://localhost:3000/api/subscription/confirm", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-webhook-secret": "valid_secret_for_killswitch_test",
          },
          body: JSON.stringify({ planKey: "yearly", userId: "usr_target" }),
        })
      );
      expect(cfPost.status).toBe(503);

      const whPost = await webhookPOST(
        new NextRequest("http://localhost:3000/api/subscription/webhook", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-webhook-secret": "valid_secret_for_killswitch_test",
          },
          body: JSON.stringify({ content: "XP PRO TEST", amount: 828000 }),
        })
      );
      expect(whPost.status).toBe(503);
    }

    expect(mockPrisma.subscriptionOrder.create).not.toHaveBeenCalled();
    expect(mockPrisma.profile.update).not.toHaveBeenCalled();
  });

  it("allows route handlers to proceed past kill switch only when PAYMENTS_ENABLED is 'true' and receiver config is present", async () => {
    process.env.PAYMENTS_ENABLED = "true";
    process.env.VIETQR_BANK_ID = "TESTBANK";
    process.env.VIETQR_BANK_NAME = "Test Bank";
    process.env.VIETQR_ACCOUNT_NO = "9999000011";
    process.env.VIETQR_ACCOUNT_NAME = "XP TEST RECEIVER";
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      streakFreezes: 0,
    });
    mockPrisma.subscriptionOrder.findMany.mockResolvedValueOnce([]);

    const cGet = await checkoutGET(
      new NextRequest("http://localhost:3000/api/subscription/checkout")
    );
    expect(cGet.status).toBe(200);
  });

  it("returns 503 PAYMENTS_MISCONFIGURED with zero bank defaults when PAYMENTS_ENABLED is 'true' but receiver env vars are missing", async () => {
    process.env.PAYMENTS_ENABLED = "true";
    const fullReceiverEnv = {
      VIETQR_BANK_ID: "TESTBANK",
      VIETQR_BANK_NAME: "Test Bank",
      VIETQR_ACCOUNT_NO: "9999000011",
      VIETQR_ACCOUNT_NAME: "XP TEST RECEIVER",
    } as const;

    for (const omittedKey of Object.keys(fullReceiverEnv) as Array<keyof typeof fullReceiverEnv>) {
      for (const [key, val] of Object.entries(fullReceiverEnv)) {
        process.env[key] = val;
      }
      delete process.env[omittedKey];

      const postRes = await checkoutPOST(
        new NextRequest("http://localhost:3000/api/subscription/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planKey: "yearly" }),
        })
      );
      expect(postRes.status).toBe(503);
      const postJson = await postRes.json();
      expect(postJson.success).toBe(false);
      expect(postJson.code).toBe("PAYMENTS_MISCONFIGURED");
      expect(postJson.order).toBeUndefined();

      const serialized = JSON.stringify(postJson).toLowerCase();
      expect(serialized).not.toContain("0386766688");
      expect(serialized).not.toContain("mb bank");
      expect(serialized).not.toContain("xp english vip");

      const getRes = await checkoutGET(
        new NextRequest("http://localhost:3000/api/subscription/checkout")
      );
      expect(getRes.status).toBe(503);
      const getJson = await getRes.json();
      expect(getJson.code).toBe("PAYMENTS_MISCONFIGURED");
    }

    expect(mockPrisma.subscriptionOrder.create).not.toHaveBeenCalled();
  });

  it("preserves active Premium isPremium/premiumExpiresAt and keeps GET /api/subscription/status working when kill switch is OFF", async () => {
    const activeStartedAt = new Date("2026-06-01T00:00:00.000Z");
    const futureExpiry = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

    for (const val of [undefined, "", "false"]) {
      if (val === undefined) delete process.env.PAYMENTS_ENABLED;
      else process.env.PAYMENTS_ENABLED = val;

      mockAuthState.userId = "usr_active_vip";
      mockPrisma.profile.findUnique.mockResolvedValueOnce({
        id: "usr_active_vip",
        isPremium: true,
        premiumTier: "yearly",
        premiumStartedAt: activeStartedAt,
        premiumExpiresAt: futureExpiry,
        streakFreezes: 3,
      });

      const statusRes = await statusGET(
        new NextRequest("http://localhost:3000/api/subscription/status")
      );
      expect(statusRes.status).toBe(200);
      const statusJson = await statusRes.json();
      expect(statusJson.success).toBe(true);
      expect(statusJson.data.isPremium).toBe(true);
      expect(statusJson.data.premiumTier).toBe("yearly");
      expect(statusJson.data.premiumExpiresAt).toBe(futureExpiry.toISOString());
      expect(statusJson.data.daysRemaining).toBeGreaterThanOrEqual(89);

      // Even if the same user hits blocked payment routes while kill switch is OFF, profile is untouched
      const blockedCheckout = await checkoutPOST(
        new NextRequest("http://localhost:3000/api/subscription/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planKey: "monthly" }),
        })
      );
      expect(blockedCheckout.status).toBe(503);
    }

    // Also verifies active Lifetime user (premiumExpiresAt = null) remains unaffected
    delete process.env.PAYMENTS_ENABLED;
    mockAuthState.userId = "usr_lifetime_vip";
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "usr_lifetime_vip",
      isPremium: true,
      premiumTier: "lifetime",
      premiumStartedAt: activeStartedAt,
      premiumExpiresAt: null,
      streakFreezes: 99,
    });

    const lifetimeRes = await statusGET(
      new NextRequest("http://localhost:3000/api/subscription/status")
    );
    expect(lifetimeRes.status).toBe(200);
    const lifetimeJson = await lifetimeRes.json();
    expect(lifetimeJson.data.isPremium).toBe(true);
    expect(lifetimeJson.data.premiumTier).toBe("lifetime");
    expect(lifetimeJson.data.premiumExpiresAt).toBeNull();

    expect(mockPrisma.profile.update).not.toHaveBeenCalled();
  });
});
