import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

const mockLocalStore = new Map<string, string>();
const mockLocalStorage = {
  getItem: (key: string) => mockLocalStore.get(key) ?? null,
  setItem: (key: string, value: string) => {
    mockLocalStore.set(key, String(value));
  },
  removeItem: (key: string) => {
    mockLocalStore.delete(key);
  },
  clear: () => {
    mockLocalStore.clear();
  },
};

vi.stubGlobal("localStorage", mockLocalStorage);
vi.stubGlobal("window", { localStorage: mockLocalStorage });

const mockAuthState = vi.hoisted(() => ({
  userId: "usr_test_12345678",
  isAdmin: false,
}));

const mockPrisma = vi.hoisted(() => {
  const tx = {
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
      create: vi.fn(),
    },
    purchaseLog: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    dailySkillPractice: {
      upsert: vi.fn(),
    },
    matchHistory: {
      create: vi.fn(),
    },
    $queryRawUnsafe: vi.fn(),
    $executeRawUnsafe: vi.fn(),
  };

  return {
    tx,
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    subscriptionOrder: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      create: vi.fn(),
      updateMany: vi.fn(),
    },
    userVocabulary: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    $queryRawUnsafe: vi.fn(),
    $executeRawUnsafe: vi.fn(),
    $transaction: vi.fn(async (cb: any) => cb(tx)),
  };
});

const mockActivateSubscription = vi.hoisted(() => vi.fn());
const mockEnsureVocab = vi.hoisted(() => vi.fn());

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(async () => mockAuthState.userId),
  requireAdminUser: vi.fn(async () => ({
    authorized: mockAuthState.isAdmin,
    userId: mockAuthState.userId,
  })),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  withPrismaRetry: vi.fn(async (fn: any) => fn()),
  safeDbExecute: vi.fn(async (fn: any) => {
    try {
      await fn();
    } catch {
      // swallow in tests
    }
  }),
}));

vi.mock("@/infrastructure/cache/memoryCache", () => ({
  memoryCache: {
    get: vi.fn(() => null),
    set: vi.fn(),
    invalidatePattern: vi.fn(),
  },
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: vi.fn(),
}));

vi.mock("@/infrastructure/security/rateLimit", () => ({
  isRateLimited: vi.fn(() => false),
}));

vi.mock("@/features/premium/services/subscriptionActivation", () => ({
  activateVerifiedSubscription: mockActivateSubscription,
}));

vi.mock("@/infrastructure/database/vocabHelper", () => ({
  ensureVocabularyExists: mockEnsureVocab,
}));

import { POST as checkoutPOST } from "@/app/api/subscription/checkout/route";
import { POST as confirmPOST } from "@/app/api/subscription/confirm/route";
import { POST as reviewSubmitPOST } from "@/app/api/user/vocab/review-submit/route";
import { POST as aiSessionsPOST } from "@/app/api/ai/sessions/route";
import { POST as pvpMatchSubmitPOST } from "@/app/api/pvp/match-submit/route";
import { POST as shopPurchasePOST } from "@/app/api/shop/purchase/route";
import {
  ACTIVE_STORAGE_USER_KEY,
  resolveActiveStorageUserId,
  isAuthenticatedStorageUser,
  getScopedStorageKey,
  readScopedStorageItem,
  writeScopedStorageItem,
  removeScopedStorageItem,
} from "@/shared/utils/storageKeys";

describe("Remediation Standards Verification Suite (T02, T03, T04, T09)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockAuthState.userId = "usr_test_12345678";
    mockAuthState.isAdmin = false;
    process.env.PAYMENTS_ENABLED = "true";
  });

  describe("T02: VietQR Checkout & Confirmation Guard", () => {
    const prevPaymentsEnabled = process.env.PAYMENTS_ENABLED;
    const prevBankId = process.env.VIETQR_BANK_ID;
    const prevBankName = process.env.VIETQR_BANK_NAME;
    const prevBankCopy = process.env.VIETQR_BANK_COPY;
    const prevAccountNo = process.env.VIETQR_ACCOUNT_NO;
    const prevAccountName = process.env.VIETQR_ACCOUNT_NAME;

    beforeEach(() => {
      process.env.PAYMENTS_ENABLED = "true";
      process.env.VIETQR_BANK_ID = "TESTBANK";
      process.env.VIETQR_BANK_NAME = "Test Bank";
      process.env.VIETQR_BANK_COPY = "Test Bank";
      process.env.VIETQR_ACCOUNT_NO = "9999000011";
      process.env.VIETQR_ACCOUNT_NAME = "XP TEST RECEIVER";
    });

    afterEach(() => {
      if (prevPaymentsEnabled === undefined) delete process.env.PAYMENTS_ENABLED;
      else process.env.PAYMENTS_ENABLED = prevPaymentsEnabled;
      if (prevBankId === undefined) delete process.env.VIETQR_BANK_ID;
      else process.env.VIETQR_BANK_ID = prevBankId;
      if (prevBankName === undefined) delete process.env.VIETQR_BANK_NAME;
      else process.env.VIETQR_BANK_NAME = prevBankName;
      if (prevBankCopy === undefined) delete process.env.VIETQR_BANK_COPY;
      else process.env.VIETQR_BANK_COPY = prevBankCopy;
      if (prevAccountNo === undefined) delete process.env.VIETQR_ACCOUNT_NO;
      else process.env.VIETQR_ACCOUNT_NO = prevAccountNo;
      if (prevAccountName === undefined) delete process.env.VIETQR_ACCOUNT_NAME;
      else process.env.VIETQR_ACCOUNT_NAME = prevAccountName;
    });

    it("creates pending order with transferSyntax and VietQR URL on checkout POST", async () => {
      mockPrisma.profile.findUnique.mockResolvedValueOnce({
        id: "usr_test_12345678",
        emailVerifiedAt: new Date("2026-01-01T00:00:00.000Z"),
      });
      mockPrisma.subscriptionOrder.findFirst.mockResolvedValue(null);
      mockPrisma.subscriptionOrder.findUnique.mockResolvedValue(null);
      mockPrisma.subscriptionOrder.create.mockImplementation(async ({ data }: any) => ({
        id: "ord_vietqr_01",
        ...data,
      }));

      const req = new NextRequest("http://localhost/api/subscription/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planKey: "yearly" }),
      });

      const res = await checkoutPOST(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.order.transferSyntax).toBe("XP PRO 12345678");
      expect(json.order.vietQrUrl).toContain(encodeURIComponent("XP PRO 12345678"));
      expect(json.order.durationMonths).toBe(15);
      expect(json.order.accountNo).toBe("9999000011");
      expect(json.order.bankName).toBe("Test Bank");
      expect(json.order.accountName).toBe("XP TEST RECEIVER");
      expect(JSON.stringify(json)).not.toContain("0386766688");
      expect(JSON.stringify(json).toLowerCase()).not.toContain("mb bank");
      expect(JSON.stringify(json).toLowerCase()).not.toContain("xp english vip");
    });

    it("propagates pending order transferSyntax & blocks non-admin self-activation with 403", async () => {
      mockPrisma.profile.findUnique.mockResolvedValueOnce({
        id: "usr_test_12345678",
        emailVerifiedAt: new Date("2026-01-01T00:00:00.000Z"),
      });
      mockPrisma.subscriptionOrder.findFirst.mockResolvedValue({
        id: "ord_pending_01",
        transferSyntax: "XP PRO 12345678",
        status: "pending",
        amount: 499000,
      });

      const req = new NextRequest("http://localhost/api/subscription/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planKey: "yearly" }),
      });

      const res = await confirmPOST(req);
      const json = await res.json();

      expect(res.status).toBe(403);
      expect(json.pendingVerification).toBe(true);
      expect(json.order.transferSyntax).toBe("XP PRO 12345678");
      expect(mockActivateSubscription).not.toHaveBeenCalled();
    });

    it("activates VIP when an authenticated admin approves the order", async () => {
      mockAuthState.isAdmin = true;
      mockActivateSubscription.mockResolvedValue({
        profile: {
          isPremium: true,
          premiumTier: "yearly",
          premiumExpiresAt: new Date("2028-01-01T00:00:00Z"),
          streakFreezes: 5,
        },
        order: { id: "ord_pending_01" },
        giftsAwarded: ["Khiên Kim Cương Streak"],
      });

      const req = new NextRequest("http://localhost/api/subscription/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planKey: "yearly", orderId: "ord_pending_01", userId: "usr_target_99" }),
      });

      const res = await confirmPOST(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.isPremium).toBe(true);
      expect(mockActivateSubscription).toHaveBeenCalledWith(
        expect.objectContaining({
          orderId: "ord_pending_01",
          userId: "usr_target_99",
          planKey: "yearly",
        })
      );
    });
  });

  describe("T03: SRS 0..5 Scale Clamping & Normalization", () => {
    it("clamps quality ratings into 0..5 and converts legacy 0..100 proficiency into 0..5", async () => {
      mockPrisma.profile.findUnique.mockResolvedValue({ id: "usr_test_12345678" });
      mockEnsureVocab.mockResolvedValue({ id: "vocab_01" });
      mockPrisma.userVocabulary.findUnique.mockResolvedValue({
        interval: 6,
        easeFactor: 2.5,
        repetitions: 2,
        proficiency: 60, // legacy 0..100 scale -> normalizes to 3 -> +1 = 4 on good quality
      });
      mockPrisma.userVocabulary.upsert.mockImplementation(async ({ update }: any) => ({
        userId: "usr_test_12345678",
        vocabId: "vocab_01",
        proficiency: update.proficiency,
        interval: update.interval,
        easeFactor: update.easeFactor,
        repetitions: update.repetitions,
        lastPracticed: update.lastPracticed,
        nextReview: update.nextReview,
      }));

      const highReq = new Request("http://localhost/api/user/vocab/review-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vocabId: "vocab_01", quality: 99 }),
      });

      const highRes = await reviewSubmitPOST(highReq);
      const highJson = await highRes.json();

      expect(highRes.status).toBe(200);
      expect(highJson.data.proficiency).toBe(4);
      expect(highJson.data.proficiency).toBeLessThanOrEqual(5);

      mockPrisma.userVocabulary.findUnique.mockResolvedValue({
        interval: 6,
        easeFactor: 2.5,
        repetitions: 2,
        proficiency: 1,
      });

      const lowReq = new Request("http://localhost/api/user/vocab/review-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vocabId: "vocab_01", quality: -5 }),
      });

      const lowRes = await reviewSubmitPOST(lowReq);
      const lowJson = await lowRes.json();

      expect(lowRes.status).toBe(200);
      expect(lowJson.data.proficiency).toBe(0);
      expect(lowJson.data.proficiency).toBeGreaterThanOrEqual(0);
    });
  });

  describe("T04: Server-Authoritative XP, Duration Guards & Shop Anti-Duplicate", () => {
    it("caps AI session XP to 45 and syncs profile level progression once on first COMPLETED save", async () => {
      mockPrisma.$executeRawUnsafe.mockResolvedValue(1);
      mockPrisma.$queryRawUnsafe.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
      mockPrisma.tx.$executeRawUnsafe.mockResolvedValue(1);
      mockPrisma.tx.$queryRawUnsafe.mockResolvedValueOnce([{ id: "ai_conv_t04_01" }]);
      mockPrisma.tx.dailySkillPractice.upsert.mockResolvedValue({});
      mockPrisma.tx.profile.findUnique.mockResolvedValue({
        totalXp: 120,
        level: 1,
        title: "Tân Binh",
      });
      mockPrisma.tx.profile.update.mockResolvedValue({
        totalXp: 200,
        level: 2,
        title: "Học Viên",
      });

      const { recordConversationFirstGenuineTurn } = await import("@/infrastructure/security/aiSessionTimer");
      await recordConversationFirstGenuineTurn(mockAuthState.userId, "ai_conv_t04_01", Date.now() - 180_000);

      const req = new Request("http://localhost/api/ai/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: "ai_conv_t04_01",
          mode: "conversation",
          topicId: "free_talk",
          personaId: "alex",
          messages: [
            { id: "m1", role: "user", text: "Hello Alex, my favorite hobby is reading science books every evening." },
            { id: "m2", role: "user", text: "I also enjoy running around the lake because it boosts my energy." },
            { id: "m3", role: "user", text: "On weekends I usually visit local museums with my college friends." },
            { id: "m4", role: "user", text: "What outdoor hobbies do you usually recommend for improving English fluency?" },
            { id: "m5", role: "user", text: "That sounds wonderful, thank you for sharing practical learning advice today!" },
          ],
          timeSpentSeconds: 99999,
          xpEarned: 5000,
          status: "COMPLETED",
        }),
      });

      const res = await aiSessionsPOST(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.xpAwarded).toBe(45);
      expect(json.profile).toEqual({
        totalXp: 200,
        level: 2,
        title: "Học Viên",
      });
      expect(mockPrisma.tx.profile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            totalXp: { increment: 45 },
          }),
        })
      );
    });

    it("rejects suspiciously fast PvP WIN submissions with durationSeconds < 8", async () => {
      const req = new Request("http://localhost/api/pvp/match-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opponent: "Bot Nova",
          userScore: 10,
          oppScore: 3,
          result: "WIN",
          durationSeconds: 3,
        }),
      });

      const res = await pvpMatchSubmitPOST(req);
      const json = await res.json();

      expect(res.status).toBe(400);
      expect(json.error).toContain("Thời lượng trận đấu không hợp lệ");
      expect(mockPrisma.$transaction).not.toHaveBeenCalled();
    });

    it("returns 409 Conflict when purchasing an already owned permanent cosmetic item", async () => {
      mockPrisma.tx.purchaseLog.findFirst.mockResolvedValue({ id: "owned_cosmetic_1" });

      const req = new Request("http://localhost/api/shop/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: "premium_owl" }),
      });

      const res = await shopPurchasePOST(req);
      const json = await res.json();

      expect(res.status).toBe(409);
      expect(json.error).toContain("đã sở hữu");
      expect(mockPrisma.tx.profile.updateMany).not.toHaveBeenCalled();
    });
  });

  describe("T09: Scoped Multi-Account LocalStorage Isolation", () => {
    it("isolates storage keys per authenticated user and prevents legacy guest leakage into accounts", () => {
      expect(resolveActiveStorageUserId()).toBe("local_user");
      expect(isAuthenticatedStorageUser("local_user")).toBe(false);
      expect(isAuthenticatedStorageUser("usr_alice")).toBe(true);

      localStorage.setItem(ACTIVE_STORAGE_USER_KEY, "usr_alice");
      expect(resolveActiveStorageUserId()).toBe("usr_alice");

      expect(getScopedStorageKey("xp_voca_learned", "usr_alice")).not.toBe(
        getScopedStorageKey("xp_voca_learned", "usr_bob")
      );

      writeScopedStorageItem("xp_voca_learned", JSON.stringify(["word_1"]), "usr_alice");
      expect(readScopedStorageItem("xp_voca_learned", "usr_alice")).toBe('["word_1"]');
      expect(readScopedStorageItem("xp_voca_learned", "usr_bob")).toBeNull();

      // Legacy unscoped key stays readable in guest mode ONLY when allowLegacyFallback=true, not leaked into usr_bob
      localStorage.setItem("xp_voca_custom_notebook", '{"word":"guest"}');
      expect(readScopedStorageItem("xp_voca_custom_notebook", "local_user", "local", true)).toBe(
        '{"word":"guest"}'
      );
      expect(readScopedStorageItem("xp_voca_custom_notebook", "usr_bob", "local", true)).toBeNull();

      removeScopedStorageItem("xp_voca_learned", "usr_alice");
      expect(readScopedStorageItem("xp_voca_learned", "usr_alice")).toBeNull();
    });
  });
});
