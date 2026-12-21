import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

const mockAuthState = vi.hoisted(() => ({
  userId: null as string | null,
  throwUnavailable: false,
}));

const { mockPrisma, mockRateLimitState } = vi.hoisted(() => ({
  mockPrisma: {
    profile: { findUnique: vi.fn() },
    userVocabulary: { findMany: vi.fn() },
    examAttempt: { findMany: vi.fn() },
    grammarProgress: { findMany: vi.fn() },
    studyPlan: { findUnique: vi.fn() },
    matchHistory: { findMany: vi.fn() },
    listeningProgress: { findMany: vi.fn() },
    listeningNote: { findMany: vi.fn() },
    dailySkillPractice: { findMany: vi.fn() },
    aiPracticeSession: { findMany: vi.fn() },
    roadmapProgress: { findUnique: vi.fn() },
    readingProgress: { findMany: vi.fn() },
    userSavedVideo: { findMany: vi.fn() },
    lessonRequest: { findMany: vi.fn() },
    purchaseLog: { findMany: vi.fn() },
    seasonRewardClaim: { findMany: vi.fn() },
    post: { findMany: vi.fn() },
    comment: { findMany: vi.fn() },
    like: { findMany: vi.fn() },
    friendship: { findMany: vi.fn() },
    groupMember: { findMany: vi.fn() },
    studyRoomMember: { findMany: vi.fn() },
    roomMessage: { findMany: vi.fn() },
    paymentOrder: { findMany: vi.fn() },
    subscriptionOrder: { findMany: vi.fn() },
    subscriptionEntitlement: { findMany: vi.fn() },
    auditLog: { create: vi.fn() },
  },
  mockRateLimitState: { blocked: false },
}));

vi.mock("@/infrastructure/database/prisma", async () => {
  const dbErrors = await import("@/infrastructure/database/dbErrors");
  return {
    prisma: mockPrisma,
    ...dbErrors,
  };
});

vi.mock("@/infrastructure/auth/auth", async () => {
  const dbErrors = await import("@/infrastructure/database/dbErrors");
  return {
    getAuthenticatedUserId: async () => {
      if (mockAuthState.throwUnavailable) {
        throw new dbErrors.AuthServiceUnavailableError("DB offline");
      }
      return mockAuthState.userId;
    },
  };
});

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => mockRateLimitState.blocked),
}));

import { GET as exportUserDataGET } from "@/app/api/user/export/route";

describe("Đợt 3B-1: GET /api/user/export", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState.userId = null;
    mockAuthState.throwUnavailable = false;
    mockRateLimitState.blocked = false;
    mockPrisma.auditLog.create.mockResolvedValue({});

    for (const key of Object.keys(mockPrisma) as Array<keyof typeof mockPrisma>) {
      const delegate = mockPrisma[key] as Record<string, any>;
      if (typeof delegate.findMany === "function") {
        delegate.findMany.mockResolvedValue([]);
      }
      if (typeof delegate.findUnique === "function" && key !== "profile") {
        delegate.findUnique.mockResolvedValue(null);
      }
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 401 when unauthenticated and 503 when database/auth is unavailable", async () => {
    const resUnauth = await exportUserDataGET(
      new NextRequest("http://localhost:3000/api/user/export")
    );
    expect(resUnauth.status).toBe(401);
    expect(resUnauth.headers.get("cache-control")).toContain("no-store");

    mockAuthState.throwUnavailable = true;
    const res503 = await exportUserDataGET(
      new NextRequest("http://localhost:3000/api/user/export")
    );
    expect(res503.status).toBe(503);
  });

  it("enforces rate limiting (429) on repeated export requests", async () => {
    mockAuthState.userId = "usr_export_rl";
    mockRateLimitState.blocked = true;

    const res = await exportUserDataGET(
      new NextRequest("http://localhost:3000/api/user/export")
    );
    const json = await res.json();

    expect(res.status).toBe(429);
    expect(json.success).toBe(false);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(mockPrisma.profile.findUnique).not.toHaveBeenCalled();
  });

  it("exports strictly authenticated user data with Cache-Control: no-store and strips all secrets/tokens", async () => {
    mockAuthState.userId = "usr_export_1";

    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "usr_export_1",
      email: "learner@xpenglish.vn",
      fullName: "Minh Nguyen",
      username: "minhnguyen",
      bio: "Learning English daily",
      preferences: { dailyGoal: 15 },
      avatarEmoji: null,
      avatarUrl: "https://cdn.example.com/avatar.png",
      level: 5,
      totalXp: 1200,
      currentStreak: 7,
      longestStreak: 14,
      minutesStudied: 240,
      title: "Scholar",
      coins: 350,
      streakFreezes: 2,
      role: "USER",
      isPremium: true,
      premiumTier: "yearly",
      premiumStartedAt: new Date("2026-01-01T00:00:00.000Z"),
      premiumExpiresAt: new Date("2027-04-01T00:00:00.000Z"),
      doubleXpUntil: null,
      activeAvatarFrame: "gold",
      activeChatBubble: null,
      ageConfirmedAt: new Date("2026-01-01T00:00:00.000Z"),
      emailVerifiedAt: new Date("2026-01-02T00:00:00.000Z"),
      updatedAt: new Date("2026-12-20T00:00:00.000Z"),
      // Deliberately inject fields if select wasn't honored in a broken mock to ensure serializer strips them too
      passwordHash: "SHOULD_NEVER_EXPORT_HASH",
      passwordResetToken: "SHOULD_NEVER_EXPORT_RESET_TOKEN",
      passwordResetExpires: new Date(),
      emailVerificationToken: "SHOULD_NEVER_EXPORT_VERIFY_TOKEN",
      emailVerificationExpires: new Date(),
    });

    mockPrisma.userVocabulary.findMany.mockResolvedValueOnce([
      { vocabId: "v1", proficiency: 4, isFavorite: true },
    ]);
    mockPrisma.aiPracticeSession.findMany.mockResolvedValueOnce([
      {
        id: "ai_1",
        mode: "conversation",
        messages: [{ role: "user", content: "Hello" }],
        overallScore: 8.5,
      },
    ]);
    mockPrisma.paymentOrder.findMany.mockResolvedValueOnce([
      {
        id: "pay_1",
        planId: "yearly",
        amountVnd: 828000,
        currency: "VND",
        status: "PAID",
        provider: "PAYOS",
        providerOrderCode: BigInt(123456),
        transferSyntax: "XP PAY123",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
        paidAt: new Date("2026-01-01T00:05:00.000Z"),
      },
    ]);
    mockPrisma.subscriptionOrder.findMany.mockResolvedValueOnce([
      {
        id: "sub_1",
        planKey: "yearly",
        amount: 828000,
        currency: "VND",
        status: "completed",
        transferSyntax: "XP PRO 123",
        createdAt: new Date("2026-01-01T00:00:00.000Z"),
      },
    ]);

    const res = await exportUserDataGET(
      new NextRequest("http://localhost:3000/api/user/export")
    );
    const text = await res.text();
    const json = JSON.parse(text);

    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    expect(res.headers.get("content-disposition")).toContain("attachment;");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");

    // Verify all queries scoped to usr_export_1
    expect(mockPrisma.profile.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "usr_export_1" },
      })
    );
    expect(mockPrisma.userVocabulary.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "usr_export_1" },
      })
    );
    expect(mockPrisma.aiPracticeSession.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "usr_export_1" },
      })
    );
    expect(mockPrisma.paymentOrder.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: "usr_export_1" },
      })
    );

    // Secrets must NEVER appear anywhere in exported JSON
    expect(text).not.toContain("SHOULD_NEVER_EXPORT");
    expect(json.data.profile).not.toHaveProperty("passwordHash");
    expect(json.data.profile).not.toHaveProperty("passwordResetToken");
    expect(json.data.profile).not.toHaveProperty("emailVerificationToken");

    // Verify BigInt providerOrderCode serialized cleanly + expected sections present
    expect(json.data.profile.email).toBe("learner@xpenglish.vn");
    expect(json.data.studyProgress.vocabularies).toHaveLength(1);
    expect(json.data.aiPracticeSessions).toHaveLength(1);
    expect(json.data.payments.paymentOrders[0].providerOrderCode).toBe("123456");
    expect(json.data.payments.subscriptionOrders).toHaveLength(1);
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          actorId: "usr_export_1",
          action: "AUTH_DATA_EXPORTED",
        }),
      })
    );
  });

  it("enforces payload size limits by trimming heavy transcript/history sections or returning 413 if still oversized", async () => {
    mockAuthState.userId = "usr_export_huge";
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "usr_export_huge",
      email: "huge@xpenglish.vn",
      username: "huge",
      fullName: "Huge User",
      role: "USER",
    });

    // Inject multi-megabyte AI session payload (> 4MB limit)
    const hugeTranscript = "A".repeat(4_300_000);
    mockPrisma.aiPracticeSession.findMany.mockResolvedValueOnce([
      { id: "ai_huge", mode: "tutor", messages: [{ content: hugeTranscript }] },
    ]);

    const res = await exportUserDataGET(
      new NextRequest("http://localhost:3000/api/user/export")
    );
    const json = await res.json();

    expect([200, 413]).toContain(res.status);
    if (res.status === 200) {
      expect(json.meta.truncated).toBe(true);
      expect(json.meta.truncatedSections).toContain("aiPracticeSessions");
      expect(typeof json.meta.notice).toBe("string");
      expect(json.meta.notice).toMatch(/\?section=/);
      expect(res.headers.get("x-export-truncated")).toBe("true");
      expect(res.headers.get("x-export-truncated-sections")).toContain("aiPracticeSessions");
    } else {
      expect(json.success).toBe(false);
    }
  });

  it("supports ?section= parameter for isolated group exports and rejects unknown sections with 400", async () => {
    mockAuthState.userId = "usr_export_sections";

    const badRes = await exportUserDataGET(
      new NextRequest("http://localhost:3000/api/user/export?section=secret_dump")
    );
    const badJson = await badRes.json();
    expect(badRes.status).toBe(400);
    expect(badJson.code).toBe("INVALID_EXPORT_SECTION");
    expect(mockPrisma.profile.findUnique).not.toHaveBeenCalled();

    // Isolated AI section export must NOT query vocabularies or payments
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "usr_export_sections",
      role: "USER",
    });
    mockPrisma.aiPracticeSession.findMany.mockResolvedValueOnce([
      { id: "ai_only_1", mode: "tutor", messages: [] },
    ]);

    const aiRes = await exportUserDataGET(
      new NextRequest("http://localhost:3000/api/user/export?section=ai")
    );
    const aiJson = await aiRes.json();
    expect(aiRes.status).toBe(200);
    expect(aiRes.headers.get("x-export-section")).toBe("ai");
    expect(aiRes.headers.get("content-disposition")).toContain("xp-english-data-export-ai.json");
    expect(aiJson.meta.section).toBe("ai");
    expect(aiJson.data.aiPracticeSessions).toHaveLength(1);
    expect(aiJson.data.payments).toBeUndefined();
    expect(mockPrisma.userVocabulary.findMany).not.toHaveBeenCalled();
    expect(mockPrisma.paymentOrder.findMany).not.toHaveBeenCalled();
  });

  it("never truncates rows silently when a collection exceeds its row limit cap", async () => {
    mockAuthState.userId = "usr_export_rowcap";
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "usr_export_rowcap",
      role: "USER",
    });

    // Return 1001 rows (> MAX_ROWS_LARGE = 1000 cap) -> must report truncated=true explicitly
    const manyVocabs = Array.from({ length: 1001 }, (_, i) => ({
      id: BigInt(i + 1),
      vocabId: `w_${i}`,
      proficiency: 2,
    }));
    mockPrisma.userVocabulary.findMany.mockResolvedValueOnce(manyVocabs);

    const res = await exportUserDataGET(
      new NextRequest("http://localhost:3000/api/user/export?section=study")
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.data.studyProgress.vocabularies).toHaveLength(1000);
    expect(json.meta.truncated).toBe(true);
    expect(json.meta.truncatedSections).toContain("studyProgress.vocabularies");
    expect(res.headers.get("x-export-truncated")).toBe("true");
    expect(res.headers.get("x-export-truncated-sections")).toContain("studyProgress.vocabularies");
    expect(json.meta.notice).toMatch(/\?section=/);
  });
});
