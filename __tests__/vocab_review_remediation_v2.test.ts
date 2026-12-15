import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET as getUserVocab } from "@/app/api/user/vocab/route";
import { POST as postReviewSubmit } from "@/app/api/user/vocab/review-submit/route";
import { prisma } from "@/infrastructure/database/prisma";
import * as authModule from "@/infrastructure/auth/auth";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";
import {
  hasVocabXpRewardClaimed,
  markVocabXpRewardClaimed,
  resetVocabXpRewardGuards,
} from "@/shared/utils/vocabXpGuards";
import { getLocalDateString } from "@/shared/utils/dateUtils";

describe("Vocabulary & Review Round-2 Security, Anti-Spam & Cleanup Tests (VR2-01, VR2-02, VR2-04, VR2-08)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    memoryCache.invalidatePattern("user_vocab");
    resetVocabXpRewardGuards();
    memoryRateLimiter.reset("rl:user_vocab_get_usr_vr2_rl");
    memoryRateLimiter.reset("rl:user_vocab_review_usr_vr2_sm2");
  });

  it("VR2-01: GET /api/user/vocab enforces distributed rate limiting (429 + no-store)", async () => {
    const userId = "usr_vr2_rl";
    vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(userId);
    vi.spyOn(prisma.userVocabulary, "findMany").mockResolvedValue([] as any);

    let lastStatus = 200;
    let lastCacheHeader: string | null = null;
    for (let i = 0; i < 61; i++) {
      const res = await getUserVocab(new Request("http://localhost/api/user/vocab"));
      lastStatus = res.status;
      lastCacheHeader = res.headers.get("Cache-Control");
    }

    expect(lastStatus).toBe(429);
    expect(lastCacheHeader).toBe("private, no-store");
  });

  it("VR2-01: POST /api/user/vocab/review-submit freezes same-day (+07:00) positive SM-2 progression while still allowing quality < 3 reset", async () => {
    const userId = "usr_vr2_sm2";
    const now = new Date();
    const existingNextReview = new Date(now.getTime() + 6 * 86_400_000);
    vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(userId);
    vi.spyOn(prisma.profile, "findUnique").mockResolvedValue({ id: userId } as any);
    vi.spyOn(prisma.vocabulary, "findUnique").mockResolvedValue({ id: "v_repeat_guard" } as any);

    vi.spyOn(prisma.userVocabulary, "findUnique").mockResolvedValue({
      interval: 6,
      easeFactor: 2.6,
      repetitions: 2,
      proficiency: 3,
      lastPracticed: now,
      nextReview: existingNextReview,
    } as any);

    let capturedUpdate: any = null;
    (vi.spyOn(prisma.userVocabulary, "upsert") as any).mockImplementation(async ({ update }: any) => {
      capturedUpdate = update;
      return {
        userId,
        vocabId: "v_repeat_guard",
        proficiency: update.proficiency,
        interval: update.interval,
        easeFactor: update.easeFactor,
        repetitions: update.repetitions,
        lastPracticed: update.lastPracticed,
        nextReview: update.nextReview,
      };
    });

    // Repeated positive quality=5 on the same (+07:00) day must NOT inflate SM-2 state
    const repeatRes = await postReviewSubmit(
      new Request("http://localhost/api/user/vocab/review-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vocabId: "v_repeat_guard", quality: 5 }),
      })
    );
    const repeatJson = await repeatRes.json();

    expect(repeatRes.status).toBe(200);
    expect(repeatJson.data.cooldownApplied).toBe(true);
    expect(repeatJson.data.interval).toBe(6);
    expect(repeatJson.data.repetitions).toBe(2);
    expect(repeatJson.data.proficiency).toBe(3);
    expect(new Date(repeatJson.data.nextReview).getTime()).toBe(existingNextReview.getTime());
    expect(capturedUpdate.lastPracticed).toBeInstanceOf(Date);

    // Selecting quality=1 ("Quên / Khó") on the same day MUST still reset repetitions/interval
    const resetRes = await postReviewSubmit(
      new Request("http://localhost/api/user/vocab/review-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vocabId: "v_repeat_guard", quality: 1 }),
      })
    );
    const resetJson = await resetRes.json();

    expect(resetRes.status).toBe(200);
    expect(resetJson.data.cooldownApplied).toBeUndefined();
    expect(resetJson.data.repetitions).toBe(0);
    expect(resetJson.data.interval).toBe(1);
    expect(resetJson.data.proficiency).toBe(2);
  });

  it("VR2-02: persisted vocab XP guards survive memory reset (F5 reload) and isolate by userId", () => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, "window", {
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => store.set(k, v),
          removeItem: (k: string) => store.delete(k),
        },
      },
      configurable: true,
    });

    const todayVn = getLocalDateString(new Date());
    expect(hasVocabXpRewardClaimed("user_alpha", "quiz:t1")).toBe(false);
    markVocabXpRewardClaimed("user_alpha", "quiz:t1");

    // Simulate full F5 page reload by clearing in-memory cache while preserving localStorage
    resetVocabXpRewardGuards();
    expect(hasVocabXpRewardClaimed("user_alpha", "quiz:t1")).toBe(true);
    expect(hasVocabXpRewardClaimed("user_beta", "quiz:t1")).toBe(false);
    expect(store.get(`xp_quick_vocab_reward_user_alpha_${todayVn}`)).toContain("quiz:t1");

    delete (globalThis as any).window;
  });

  it("VR2-04 & VR2-08: dead routes and VocabularyStatsBar are deleted and unexported", () => {
    expect(fs.existsSync(path.join(process.cwd(), "app/api/vocabulary/themes/route.ts"))).toBe(false);
    expect(fs.existsSync(path.join(process.cwd(), "app/api/vocabulary/[id]/route.ts"))).toBe(false);
    expect(
      fs.existsSync(
        path.join(process.cwd(), "features/vocabulary/components/shared/VocabularyStatsBar.tsx")
      )
    ).toBe(false);
    const vocabIndex = fs.readFileSync(
      path.join(process.cwd(), "features/vocabulary/index.ts"),
      "utf8"
    );
    expect(vocabIndex).not.toContain("VocabularyStatsBar");
  });
});
