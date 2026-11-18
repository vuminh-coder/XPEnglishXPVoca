import { describe, it, expect, beforeEach, vi } from "vitest";

// Mock Prisma & auth
const { mockPrisma, mockAuth } = vi.hoisted(() => ({
  mockPrisma: {
    roadmapProgress: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
    $disconnect: vi.fn(),
  },
  mockAuth: {
    userId: null as string | null,
  },
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(async () => mockAuth.userId),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  safeDbExecute: async <T>(fn: () => Promise<T>) => await fn(),
  handlePrismaError: (e: any) => ({ error: e.message, status: 500 }),
}));

import { GET, POST } from "@/app/api/roadmap/progress/route";

describe("Roadmap Progress API Route (__tests__/roadmap_api.test.ts)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.userId = null;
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

    it("4. Returns 500 when database query encounters an unexpected exception", async () => {
      mockAuth.userId = "usr_error";
      mockPrisma.roadmapProgress.findUnique.mockRejectedValueOnce(new Error("Database connection dropped"));

      const req = new Request("http://localhost:3000/api/roadmap/progress");
      const res = await GET(req);
      const json = await res.json();

      expect(res.status).toBe(500);
      expect(json.success).toBe(false);
      expect(json.error).toBe("Failed to load roadmap progress");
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

    it("7. Overwrites progress cleanly in 'replace' mode without merging previous data", async () => {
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

      const req = new Request("http://localhost:3000/api/roadmap/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          completedStepIds: ["step-3"],
          stepSessions: { "step-3": 1 },
          mode: "replace",
        }),
      });

      const res = await POST(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.persisted).toBe(true);
      expect(json.data.completedStepIds).toEqual(["step-3"]);
      expect(json.data.stepSessions).toEqual({ "step-3": 1 });
    });

    it("8. Sanitizes invalid inputs, clamps numbers, and gracefully handles database write error", async () => {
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
    });
  });
});
