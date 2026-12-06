import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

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
  getAuthenticatedUserId: async () => "usr_valid_learner",
  requireAdminUser: async () => ({ authorized: true as const, userId: "admin_1" }),
}));

import { GET as checkoutGET, POST as checkoutPOST } from "../app/api/subscription/checkout/route";
import { POST as confirmPOST } from "../app/api/subscription/confirm/route";
import { POST as webhookPOST } from "../app/api/subscription/webhook/route";

describe("H2 — PAYMENTS_ENABLED Kill Switch on Legacy Subscription Routes", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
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

  it("allows route handlers to proceed past kill switch only when PAYMENTS_ENABLED is 'true'", async () => {
    process.env.PAYMENTS_ENABLED = "true";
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
});
