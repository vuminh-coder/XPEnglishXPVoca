// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockAuth, mockRateLimit, mockDistRateLimit } = vi.hoisted(() => ({
  mockAuth: { userId: "user_pron_1" as string | null },
  mockRateLimit: { blocked: false },
  mockDistRateLimit: { blocked: false },
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(async () => mockAuth.userId),
}));

vi.mock("@/infrastructure/security/rateLimit", () => ({
  isRateLimited: vi.fn(() => mockRateLimit.blocked),
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => mockDistRateLimit.blocked),
}));

import { POST } from "@/app/api/ai/pronunciation/route";

describe("POST /api/ai/pronunciation — DoS & Input Validation Hardening", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.userId = "user_pron_1";
    mockRateLimit.blocked = false;
    mockDistRateLimit.blocked = false;
  });

  it("rejects oversized spokenText / targetText (> limits) with 400 instead of quadratic Levenshtein DoS", async () => {
    const oversizedTarget = "a ".repeat(400); // 800 chars (> 600 limit & > 120 words)
    const oversizedSpoken = "b".repeat(1200); // 1200 chars (> 1000 limit)

    const res = await POST(
      new Request("http://localhost:3000/api/ai/pronunciation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetText: oversizedTarget,
          spokenText: oversizedSpoken,
        }),
      })
    );

    expect(res.status).toBe(400);
  });

  it("rejects excessive word count even when string length is under char limit with 400", async () => {
    const manyShortWords = Array(130).fill("a").join(" "); // 259 chars but 130 words > 120 cap
    const res = await POST(
      new Request("http://localhost:3000/api/ai/pronunciation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetText: manyShortWords,
          spokenText: manyShortWords,
        }),
      })
    );

    expect(res.status).toBe(400);
  });

  it("rejects non-string inputs with 400 (instead of throwing 500)", async () => {
    const res = await POST(
      new Request("http://localhost:3000/api/ai/pronunciation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetText: ["hello"],
          spokenText: { word: "hello" },
        }),
      })
    );

    expect(res.status).toBe(400);
  });

  it("evaluates normal pronunciation requests accurately with 200", async () => {
    const res = await POST(
      new Request("http://localhost:3000/api/ai/pronunciation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetText: "Practice makes perfect.",
          spokenText: "practice makes perfact",
        }),
      })
    );
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.score).toBe(100);
    expect(json.isCorrect).toBe(true);
  });
});
