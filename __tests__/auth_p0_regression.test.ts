import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const simState = vi.hoisted(() => ({
  profiles: new Map<
    string,
    {
      id: string;
      email: string;
      username: string;
      fullName: string;
      role: string;
      passwordHash: string | null;
      level: number;
      totalXp: number;
      currentStreak: number;
      longestStreak: number;
      minutesStudied: number;
      coins: number;
      streakFreezes: number;
      title: string;
      isPremium: boolean;
      premiumTier: string | null;
      premiumStartedAt: Date | null;
      premiumExpiresAt: Date | null;
      doubleXpUntil: Date | null;
      activeAvatarFrame: string | null;
      activeChatBubble: string | null;
      bio: string | null;
      avatarUrl: string | null;
      avatarEmoji: string | null;
      preferences: unknown;
      updatedAt: Date;
    }
  >(),
}));

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findUnique: vi.fn(async ({ where }: any) => {
        const p = where?.id ? simState.profiles.get(where.id) : null;
        return p ? { ...p, _count: { vocabularies: 0 } } : null;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const p = simState.profiles.get(where.id);
        if (!p) throw new Error("Profile not found");
        const next = { ...p, ...data, updatedAt: new Date() };
        simState.profiles.set(where.id, next);
        return next;
      }),
    },
  },
}));

vi.mock("@/infrastructure/database/prisma", async () => {
  const dbErrors = await import("@/infrastructure/database/dbErrors");
  return {
    prisma: mockPrisma,
    safeDbExecute: vi.fn(async (op: () => Promise<unknown>) => await op()),
    handlePrismaError: (error: unknown) => {
      if (dbErrors.isDatabaseUnavailableError(error)) {
        return { error: dbErrors.DB_UNAVAILABLE_MESSAGE, status: 503 };
      }
      return { error: "Database error", status: 500 };
    },
    ...dbErrors,
  };
});

import { getAuthenticatedUserId, requireAdminUser } from "@/infrastructure/auth/auth";
import { issueAuthSessionToken } from "@/infrastructure/auth/sessionHelpers";
import { hashPassword } from "@/infrastructure/auth/password";
import { signAuthToken } from "@/infrastructure/auth/jwt";
import { GET as getMe } from "@/app/api/auth/me/route";
import { POST as postRefresh } from "@/app/api/auth/refresh/route";
import { GET as getProfile } from "@/app/api/user/profile/route";

describe("PR1 Auth Regression — R8 + SEC-03 Global Session Revocation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    simState.profiles.clear();
  });

  it("revokes old pwdSig AND missing-pwdSig JWTs globally across getAuthenticatedUserId, /me, /refresh & requireAdminUser", async () => {
    const oldHash = hashPassword("OldSecret1!");
    const newHash = hashPassword("NewSecret2!");
    const uid = "u_r8_target";

    const oldToken = issueAuthSessionToken({
      id: uid,
      email: "r8@xp.vn",
      username: "r8user",
      role: "ADMIN",
      passwordHash: oldHash,
    });
    const noPwdSigToken = signAuthToken({ userId: uid, role: "ADMIN" });

    simState.profiles.set(uid, {
      id: uid,
      email: "r8@xp.vn",
      username: "r8user",
      fullName: "R8 Target",
      role: "ADMIN",
      passwordHash: newHash,
      level: 1,
      totalXp: 0,
      currentStreak: 0,
      longestStreak: 0,
      minutesStudied: 0,
      coins: 100,
      streakFreezes: 0,
      title: "Tân Binh",
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      doubleXpUntil: null,
      activeAvatarFrame: null,
      activeChatBubble: null,
      bio: null,
      avatarUrl: null,
      avatarEmoji: null,
      preferences: null,
      updatedAt: new Date(),
    });

    for (const token of [oldToken, noPwdSigToken]) {
      const cookie = `xp_voca_session=${token}`;
      expect(
        await getAuthenticatedUserId(new Request("http://localhost/api/user/profile", { headers: { cookie } }))
      ).toBeNull();
      expect(
        (await getProfile(new Request("http://localhost/api/user/profile", { headers: { cookie } }))).status
      ).toBe(401);
      expect(
        (await getMe(new NextRequest("http://localhost/api/auth/me", { headers: { cookie } }))).status
      ).toBe(401);
      expect(
        (await postRefresh(new NextRequest("http://localhost/api/auth/refresh", { method: "POST", headers: { cookie } }))).status
      ).toBe(401);
      expect(
        (await requireAdminUser(new Request("http://localhost/api/admin/overview", { headers: { cookie } }))).authorized
      ).toBe(false);
    }

    const freshToken = issueAuthSessionToken({
      id: uid,
      email: "r8@xp.vn",
      username: "r8user",
      role: "ADMIN",
      passwordHash: newHash,
    });
    const freshCookie = `xp_voca_session=${freshToken}`;
    expect(
      (await getProfile(new Request("http://localhost/api/user/profile", { headers: { cookie: freshCookie } }))).status
    ).toBe(200);
    expect(
      (await getMe(new NextRequest("http://localhost/api/auth/me", { headers: { cookie: freshCookie } }))).status
    ).toBe(200);
    expect(
      (await postRefresh(new NextRequest("http://localhost/api/auth/refresh", { method: "POST", headers: { cookie: freshCookie } }))).status
    ).toBe(200);
  });
});
