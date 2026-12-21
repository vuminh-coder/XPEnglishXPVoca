// @vitest-environment jsdom
import React from "react";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { SERVER_PLAN_CATALOG_SEED } from "../prisma/seedPlans";
import type { EntitlementRecord, PlanCatalogRecord } from "../features/payments/types";

const mockAuthState = vi.hoisted(() => ({
  userId: "usr_lifetime_v2" as string | null,
}));

const mockStore = vi.hoisted(() => {
  const plans = new Map<string, PlanCatalogRecord>();
  const profiles = new Map<string, any>();
  const entitlements: EntitlementRecord[] = [];
  const orders: any[] = [];

  const reset = (seedPlans: readonly PlanCatalogRecord[] = []) => {
    plans.clear();
    for (const p of seedPlans) {
      plans.set(p.id, { ...p });
    }
    entitlements.length = 0;
    orders.length = 0;
    profiles.clear();

    profiles.set("usr_lifetime_v2", {
      id: "usr_lifetime_v2",
      emailVerifiedAt: new Date("2025-01-01T00:00:00.000Z"),
      isPremium: true,
      premiumTier: "lifetime",
      premiumStartedAt: new Date("2025-06-01T00:00:00.000Z"),
      premiumExpiresAt: new Date("2099-12-31T23:59:59.999Z"),
      streakFreezes: 99,
    });
    entitlements.push({
      id: "ent_lifetime_1",
      userId: "usr_lifetime_v2",
      orderId: null,
      legacyOrderId: "sub_legacy_lifetime_1",
      planId: "lifetime",
      startsAt: new Date("2025-06-01T00:00:00.000Z"),
      endsAt: null,
      isLifetime: true,
      status: "ACTIVE",
      source: "LEGACY_BACKFILL",
      revokedAt: null,
      revokeReason: null,
      createdAt: new Date("2025-06-01T00:00:00.000Z"),
      updatedAt: new Date("2025-06-01T00:00:00.000Z"),
    });

    // Legacy Profile-only lifetime holder (prior to backfill)
    profiles.set("usr_lifetime_legacy_profile", {
      id: "usr_lifetime_legacy_profile",
      emailVerifiedAt: new Date("2025-01-01T00:00:00.000Z"),
      isPremium: true,
      premiumTier: "lifetime",
      premiumStartedAt: new Date("2025-05-01T00:00:00.000Z"),
      premiumExpiresAt: new Date("2099-12-31T23:59:59.999Z"),
      streakFreezes: 99,
    });
  };

  reset();

  const prismaMock: any = {
    planCatalog: {
      findMany: async ({ where }: any) => {
        const list = Array.from(plans.values());
        return where?.active !== undefined
          ? list.filter((p) => p.active === where.active).sort((a, b) => a.sortOrder - b.sortOrder)
          : list.sort((a, b) => a.sortOrder - b.sortOrder);
      },
      findUnique: async ({ where }: any) => plans.get(where.id) ?? null,
    },
    profile: {
      findUnique: async ({ where }: any) => profiles.get(where.id) ?? null,
    },
    paymentOrder: {
      findUnique: async () => null,
      findFirst: async () => null,
      count: async () => 0,
    },
    subscriptionEntitlement: {
      findMany: async ({ where }: any) =>
        entitlements.filter((e) => e.userId === where.userId),
    },
    $transaction: async (fn: (tx: any) => Promise<any>) => fn(prismaMock),
  };

  return { reset, prismaMock, profiles, entitlements, orders };
});

vi.mock("../infrastructure/database/prisma", () => ({
  prisma: mockStore.prismaMock,
  withPrismaRetry: async (fn: () => Promise<unknown>) => fn(),
}));

vi.mock("../infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuthState.userId,
}));

import { GET as getPlansRoute } from "../app/api/payments/plans/route";
import { GET as getEntitlementRoute } from "../app/api/payments/entitlement/route";
import { POST as createOrderRoute } from "../app/api/payments/orders/route";
import { getEntitlement } from "../features/payments/services/entitlementService";
import { PremiumWorkspaceHeader } from "../features/premium/components/header/PremiumWorkspaceHeader";

describe("Đợt 3C Bổ sung 7 — Ngừng bán mới gói Lifetime nhưng giữ nguyên quyền lợi người đã mua", () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    mockStore.reset(SERVER_PLAN_CATALOG_SEED);
    process.env = { ...origEnv };
    process.env.PAYMENTS_ENABLED = "true";
    process.env.PAYMENT_PROVIDER_MODE = "mock";
  });

  afterEach(() => {
    cleanup();
    process.env = { ...origEnv };
  });

  it("1. Confirms SERVER_PLAN_CATALOG_SEED pre-retired 'lifetime' (active=false) and excludes it from GET /api/payments/plans", async () => {
    const lifetimeSeed = SERVER_PLAN_CATALOG_SEED.find((p) => p.id === "lifetime");
    expect(lifetimeSeed).toBeDefined();
    expect(lifetimeSeed?.active).toBe(false);
    expect(lifetimeSeed?.isLifetime).toBe(true);
    expect(lifetimeSeed?.badge).toBe("Ngừng bán mới");

    const plansRes = await getPlansRoute();
    const plansJson = await plansRes.json();
    expect(plansRes.status).toBe(200);
    expect(plansJson.plans.map((p: any) => p.id)).toEqual(["monthly", "yearly"]);
  });

  it("2. Retains lifetime entitlement (isPremium=true, isLifetime=true) for both V2-backfilled & legacy Profile holders and blocks duplicate purchases (409 ALREADY_LIFETIME)", async () => {
    // 1. V2 Entitlement holder evaluated even in 2099
    mockAuthState.userId = "usr_lifetime_v2";
    const entRes = await getEntitlementRoute(
      new NextRequest("http://localhost:3000/api/payments/entitlement")
    );
    const entJson = await entRes.json();
    expect(entRes.status).toBe(200);
    expect(entJson.entitlement).toMatchObject({
      isPremium: true,
      planId: "lifetime",
      isLifetime: true,
      endsAt: null,
    });

    const farFuture = await getEntitlement("usr_lifetime_v2", {
      now: new Date("2099-01-01T00:00:00.000Z"),
      db: mockStore.prismaMock,
    });
    expect(farFuture.isPremium).toBe(true);
    expect(farFuture.isLifetime).toBe(true);

    // Prevent accidental re-purchase of monthly/yearly
    const dupOrderRes = await createOrderRoute(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", origin: "http://localhost:3000" },
        body: JSON.stringify({
          planId: "yearly",
          idempotencyKey: "11111111-1111-4111-8111-111111111111",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    expect(dupOrderRes.status).toBe(409);
    expect((await dupOrderRes.json()).code).toBe("ALREADY_LIFETIME");

    // 2. Legacy Profile-only lifetime holder (no v2 row yet)
    mockAuthState.userId = "usr_lifetime_legacy_profile";
    const legacyRes = await getEntitlementRoute(
      new NextRequest("http://localhost:3000/api/payments/entitlement")
    );
    const legacyJson = await legacyRes.json();
    expect(legacyRes.status).toBe(200);
    expect(legacyJson.entitlement).toMatchObject({
      isPremium: true,
      planId: "lifetime",
      isLifetime: true,
      endsAt: null,
      source: "LEGACY_PROFILE",
    });

    // 3. UI Header renders active lifetime status cleanly
    render(
      <PremiumWorkspaceHeader
        showOrders={false}
        onToggleOrders={() => {}}
        isPremium={true}
        premiumTier="lifetime"
        premiumExpiresAt={null}
      />
    );
    expect(screen.getByText("Đang kích hoạt Premium")).toBeInTheDocument();
    expect(screen.getByText("Không giới hạn thời hạn sử dụng.")).toBeInTheDocument();
  });
});
