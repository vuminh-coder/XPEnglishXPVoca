import { describe, it, expect, beforeEach, vi } from "vitest";

// Mock Prisma & auth
const { mockPrisma, mockAuth, mockState, mockInvalidateDashboardCache } = vi.hoisted(() => {
  const txMock = {
    roadmapProgress: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    ephemeralState: {
      create: vi.fn(),
    },
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  };
  return {
    mockPrisma: {
      ...txMock,
      $transaction: vi.fn(async (cb: (tx: typeof txMock) => Promise<unknown>) => cb(txMock)),
      $disconnect: vi.fn(),
    },
    mockAuth: {
      userId: null as string | null,
    },
    mockState: {
      rateLimited: false,
    },
    mockInvalidateDashboardCache: vi.fn(),
  };
});

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(async () => mockAuth.userId),
}));

vi.mock("@/infrastructure/security/rateLimit", () => ({
  isRateLimited: vi.fn(() => mockState.rateLimited),
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: mockInvalidateDashboardCache,
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T>(fn: () => Promise<T>) => await fn(),
  handlePrismaError: (e: { message: string }) => ({ error: e.message, status: 500 }),
}));

import { GET, POST } from "@/app/api/roadmap/progress/route";

describe("Roadmap Progress API Route (__tests__/roadmap_api.test.ts)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.userId = null;
    mockState.rateLimited = false;
    mockPrisma.$transaction.mockImplementation(
      async (cb: (tx: typeof mockPrisma) => Promise<unknown>) => cb(mockPrisma)
    );
    mockPrisma.ephemeralState.create.mockResolvedValue({ key: "ok" });
    mockPrisma.profile.findUnique.mockResolvedValue(null);
  });

  describe("GET /api/roadmap/progress", () => {
    it("1. Returns unpersisted empty payload for guest user (null / guest_user / local_user)", async () => {
      mockAuth.userId = null;
      const req = new Request("http://localhost:3000/api/roadmap/progress");
      const res = await GET(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.persisted).toBe(false);
      expect(json.data).toEqual({
        completedStepIds: [],
        stepSessions: {},
        checkpointScores: {},
      });
      expect(mockPrisma.roadmapProgress.findUnique).not.toHaveBeenCalled();
    });

    it("2. Returns persisted normalized progress data for authenticated user with database record", async () => {
      mockAuth.userId = "usr_roadmap_123";
      mockPrisma.roadmapProgress.findUnique.mockResolvedValueOnce({
        completedStepIds: ["step-1", "step-2", "invalid_id"],
        stepSessions: { "step-1": 2, "step-2": 5, invalid: 99 },
        checkpointScores: { "step-6": 85 },
        updatedAt: new Date(),
      });

      const req = new Request("http://localhost:3000/api/roadmap/progress");
      const res = await GET(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.persisted).toBe(true);
      expect(json.data.completedStepIds).toEqual(["step-1", "step-2"]);
      expect(json.data.stepSessions).toEqual({ "step-1": 2, "step-2": 5 });
      expect(json.data.checkpointScores).toEqual({ "step-6": 85 });
      expect(mockPrisma.roadmapProgress.findUnique).toHaveBeenCalledWith({
        where: { userId: "usr_roadmap_123" },
        select: {
          completedStepIds: true,
          stepSessions: true,
          checkpointScores: true,
          updatedAt: true,
        },
      });
    });

    it("3. Returns unpersisted empty progress for authenticated user without existing database record", async () => {
      mockAuth.userId = "usr_brand_new";
      mockPrisma.roadmapProgress.findUnique.mockResolvedValueOnce(null);

      const req = new Request("http://localhost:3000/api/roadmap/progress");
      const res = await GET(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.persisted).toBe(false);
      expect(json.data).toEqual({
        completedStepIds: [],
        stepSessions: {},
        checkpointScores: {},
      });
    });

    it("4. Returns 503 with private no-store header when database throws P1001 and 500 on unexpected failure", async () => {
      mockAuth.userId = "usr_error";
      mockPrisma.roadmapProgress.findUnique.mockRejectedValueOnce(
        Object.assign(new Error("Can't reach database server"), { code: "P1001" })
      );

      const req503 = new Request("http://localhost:3000/api/roadmap/progress");
      const res503 = await GET(req503);
      const json503 = await res503.json();

      expect(res503.status).toBe(503);
      expect(res503.headers.get("Cache-Control")).toBe("private, no-store");
      expect(json503.success).toBe(false);

      mockPrisma.roadmapProgress.findUnique.mockRejectedValueOnce(new Error("Unexpected query parse bug"));
      const req500 = new Request("http://localhost:3000/api/roadmap/progress");
      const res500 = await GET(req500);
      const json500 = await res500.json();

      expect(res500.status).toBe(500);
      expect(res500.headers.get("Cache-Control")).toBe("private, no-store");
      expect(json500.error).toBe("Failed to load roadmap progress");
    });
  });

  describe("POST /api/roadmap/progress", () => {
    it("5. Returns unpersisted success without writing to DB for unauthenticated guest user", async () => {
      mockAuth.userId = "guest_user";
      const req = new Request("http://localhost:3000/api/roadmap/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedStepIds: ["step-1"],
          stepSessions: { "step-1": 2 },
        }),
      });

      const res = await POST(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.persisted).toBe(false);
      expect(mockPrisma.roadmapProgress.upsert).not.toHaveBeenCalled();
    });

    it("6. Merges progress in 'merge' mode by taking union of step IDs and max of session counts", async () => {
      mockAuth.userId = "usr_roadmap_123";
      mockPrisma.roadmapProgress.findUnique.mockResolvedValueOnce({
        completedStepIds: ["step-1"],
        stepSessions: { "step-1": 2, "step-2": 1 },
        checkpointScores: { "step-6": 70 },
      });

      mockPrisma.roadmapProgress.upsert.mockImplementationOnce(async ({ update }) => ({
        completedStepIds: update.completedStepIds,
        stepSessions: update.stepSessions,
        checkpointScores: update.checkpointScores,
        updatedAt: new Date(),
      }));

      const req = new Request("http://localhost:3000/api/roadmap/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedStepIds: ["step-2", "step-3"],
          stepSessions: { "step-1": 1, "step-2": 3, "step-3": 2 },
          checkpointScores: { "step-6": 85 },
          mode: "merge",
        }),
      });

      const res = await POST(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.persisted).toBe(true);
      expect(json.data.completedStepIds).toEqual(["step-1", "step-2", "step-3"]);
      expect(json.data.stepSessions).toEqual({
        "step-1": 2,
        "step-2": 3,
        "step-3": 2,
      });
      expect(json.data.checkpointScores).toEqual({ "step-6": 85 });
    });

    it("7. Ignores destructive mode: 'replace' wipes and rejects non-sequential skip-ahead (step-144 -> 400)", async () => {
      mockAuth.userId = "usr_roadmap_123";
      mockPrisma.roadmapProgress.findUnique.mockResolvedValueOnce({
        completedStepIds: ["step-1", "step-2"],
        stepSessions: { "step-1": 2, "step-2": 2 },
        checkpointScores: { "step-6": 90 },
      });

      mockPrisma.roadmapProgress.upsert.mockImplementationOnce(async ({ update }) => ({
        completedStepIds: update.completedStepIds,
        stepSessions: update.stepSessions,
        checkpointScores: update.checkpointScores,
        updatedAt: new Date(),
      }));

      const replaceReq = new Request("http://localhost:3000/api/roadmap/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedStepIds: ["step-3"],
          stepSessions: { "step-3": 1 },
          mode: "replace",
        }),
      });

      const replaceRes = await POST(replaceReq);
      const replaceJson = await replaceRes.json();

      expect(replaceRes.status).toBe(200);
      expect(replaceJson.success).toBe(true);
      expect(replaceJson.persisted).toBe(true);
      // Monotonic merge: previous steps & sessions MUST NOT be wiped by mode: "replace"
      expect(replaceJson.data.completedStepIds).toEqual(["step-1", "step-2", "step-3"]);
      expect(replaceJson.data.stepSessions).toEqual({
        "step-1": 2,
        "step-2": 2,
        "step-3": 1,
      });

      // Anti-cheat: jumping directly to step-144 without prerequisites MUST return 400
      mockPrisma.roadmapProgress.findUnique.mockResolvedValueOnce({
        completedStepIds: ["step-1", "step-2"],
        stepSessions: { "step-1": 2, "step-2": 2 },
        checkpointScores: {},
      });
      const skipReq = new Request("http://localhost:3000/api/roadmap/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedStepIds: ["step-144"],
          mode: "merge",
        }),
      });
      const skipRes = await POST(skipReq);
      expect(skipRes.status).toBe(400);
      expect(mockPrisma.roadmapProgress.upsert).toHaveBeenCalledTimes(1);
    });

    it("8. Sanitizes invalid inputs, clamps numbers, and persists without un-passed milestone reward", async () => {
      mockAuth.userId = "usr_roadmap_123";
      mockPrisma.roadmapProgress.findUnique.mockResolvedValueOnce(null);

      mockPrisma.roadmapProgress.upsert.mockImplementationOnce(async ({ update }) => ({
        completedStepIds: update.completedStepIds,
        stepSessions: update.stepSessions,
        checkpointScores: update.checkpointScores,
        updatedAt: new Date(),
      }));

      const req = new Request("http://localhost:3000/api/roadmap/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedStepIds: ["step-1", "<script>alert(1)</script>", "invalid_step", 12345],
          stepSessions: { "step-1": 9999, "step-2": -10, "invalid-key": 5 },
          checkpointScores: { "step-6": 150, "step-12": -50 },
          mode: "replace",
        }),
      });

      const res = await POST(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.completedStepIds).toEqual(["step-1"]);
      expect(json.data.stepSessions).toEqual({ "step-1": 10, "step-2": 0 });
      expect(json.data.checkpointScores).toEqual({ "step-6": 100, "step-12": 0 });
      expect(json.milestoneReward).toBeNull();
      expect(mockPrisma.ephemeralState.create).not.toHaveBeenCalled();
      expect(mockPrisma.profile.update).not.toHaveBeenCalled();
    });

    it("9. RM-02: Awards +120 XP & +60 Coins server-side once on first Unit Checkpoint pass (>= 70%)", async () => {
      mockAuth.userId = "usr_roadmap_cp";
      mockPrisma.roadmapProgress.findUnique.mockResolvedValueOnce({
        completedStepIds: ["step-1", "step-2", "step-3", "step-4", "step-5"],
        stepSessions: { "step-1": 2, "step-2": 1, "step-3": 1, "step-4": 1, "step-5": 1 },
        checkpointScores: {},
      });
      mockPrisma.roadmapProgress.upsert.mockImplementationOnce(async ({ update }) => ({
        completedStepIds: update.completedStepIds,
        stepSessions: update.stepSessions,
        checkpointScores: update.checkpointScores,
        updatedAt: new Date(),
      }));
      mockPrisma.profile.findUnique.mockResolvedValueOnce({
        id: "usr_roadmap_cp",
        totalXp: 100,
        level: 1,
        coins: 200,
      });
      mockPrisma.profile.update.mockResolvedValueOnce({
        id: "usr_roadmap_cp",
        totalXp: 220,
        level: 2,
        title: "Khám Phá",
        coins: 260,
      });

      const req = new Request("http://localhost:3000/api/roadmap/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedStepIds: ["step-6"],
          stepSessions: { "step-6": 1 },
          checkpointScores: { "step-6": 85 },
        }),
      });

      const res = await POST(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.milestoneReward).toEqual({
        xpAwarded: 120,
        coinsAwarded: 60,
        checkpoints: [{ unitNumber: 1, stepId: "step-6" }],
      });
      expect(json.profile).toEqual({
        id: "usr_roadmap_cp",
        totalXp: 220,
        level: 2,
        title: "Khám Phá",
        coins: 260,
      });
      expect(mockPrisma.ephemeralState.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            key: "roadmap_cp_reward:usr_roadmap_cp:unit_1",
          }),
        })
      );
      expect(mockInvalidateDashboardCache).toHaveBeenCalledWith("usr_roadmap_cp");
    });

    it("10. RM-02: Awards 0 XP/Coins on Checkpoint < 70% or idempotent P2002 replay", async () => {
      mockAuth.userId = "usr_roadmap_cp";

      // Case A: Below passing score (< 70%)
      mockPrisma.roadmapProgress.findUnique.mockResolvedValueOnce({
        completedStepIds: ["step-1", "step-2", "step-3", "step-4", "step-5"],
        stepSessions: {},
        checkpointScores: {},
      });
      mockPrisma.roadmapProgress.upsert.mockImplementationOnce(async ({ update }) => ({
        completedStepIds: update.completedStepIds,
        stepSessions: update.stepSessions,
        checkpointScores: update.checkpointScores,
        updatedAt: new Date(),
      }));

      const failRes = await POST(
        new Request("http://localhost:3000/api/roadmap/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            completedStepIds: ["step-6"],
            checkpointScores: { "step-6": 65 },
          }),
        })
      );
      const failJson = await failRes.json();
      expect(failRes.status).toBe(200);
      expect(failJson.milestoneReward).toBeNull();
      expect(mockPrisma.ephemeralState.create).not.toHaveBeenCalled();
      expect(mockPrisma.profile.update).not.toHaveBeenCalled();

      // Case B: Already claimed (P2002 unique constraint)
      mockPrisma.roadmapProgress.findUnique.mockResolvedValueOnce({
        completedStepIds: ["step-1", "step-2", "step-3", "step-4", "step-5"],
        stepSessions: {},
        checkpointScores: {},
      });
      mockPrisma.roadmapProgress.upsert.mockImplementationOnce(async ({ update }) => ({
        completedStepIds: update.completedStepIds,
        stepSessions: update.stepSessions,
        checkpointScores: update.checkpointScores,
        updatedAt: new Date(),
      }));
      mockPrisma.ephemeralState.create.mockRejectedValueOnce(
        Object.assign(new Error("Unique violation"), { code: "P2002" })
      );

      const replayRes = await POST(
        new Request("http://localhost:3000/api/roadmap/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            completedStepIds: ["step-6"],
            checkpointScores: { "step-6": 90 },
          }),
        })
      );
      const replayJson = await replayRes.json();
      expect(replayRes.status).toBe(200);
      expect(replayJson.milestoneReward).toBeNull();
      expect(mockPrisma.profile.update).not.toHaveBeenCalled();
    });

    it("11. RM-01: Returns 429 Too Many Requests when rate limit is exceeded", async () => {
      mockAuth.userId = "usr_spammer";
      mockState.rateLimited = true;

      const res = await POST(
        new Request("http://localhost:3000/api/roadmap/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completedStepIds: ["step-1"] }),
        })
      );

      expect(res.status).toBe(429);
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
      expect(mockPrisma.roadmapProgress.findUnique).not.toHaveBeenCalled();
    });

    it("12. RM-01: POST fails closed with HTTP 503 and private no-store when DB throws P1001", async () => {
      mockAuth.userId = "usr_db_down";
      mockPrisma.$transaction.mockRejectedValueOnce(
        Object.assign(new Error("Can't reach database server"), { code: "P1001" })
      );

      const res = await POST(
        new Request("http://localhost:3000/api/roadmap/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completedStepIds: ["step-1"] }),
        })
      );

      expect(res.status).toBe(503);
      expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    });
  });
});
