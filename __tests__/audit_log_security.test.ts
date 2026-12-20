// @vitest-environment node
import crypto from "crypto";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma, mockEphemeralKeys } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    vocabulary: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    vocabularyTheme: {
      upsert: vi.fn(),
    },
    ephemeralState: {
      findUnique: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
  },
  mockEphemeralKeys: new Set<string>(),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  handlePrismaError: () => null,
}));

import { POST as loginHandler } from "@/app/api/auth/login/route";
import { POST as resetPasswordHandler } from "@/app/api/auth/reset-password/route";
import { POST as adminVocabPost } from "@/app/api/admin/vocab/route";
import { hashPassword, computePasswordSignature } from "@/infrastructure/auth/password";
import { signAuthToken } from "@/infrastructure/auth/jwt";
import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";

describe("Security AuditLog Hardening & Throttling (Mục 5)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEphemeralKeys.clear();
    mockPrisma.ephemeralState.findUnique.mockResolvedValue(null);
    mockPrisma.ephemeralState.create.mockImplementation(async ({ data }: any) => {
      if (mockEphemeralKeys.has(data.key)) {
        const err: any = new Error("Unique constraint failed");
        err.code = "P2002";
        throw err;
      }
      mockEphemeralKeys.add(data.key);
      return { ...data };
    });
    mockPrisma.ephemeralState.upsert.mockResolvedValue({ key: "ok" });
    mockPrisma.auditLog.create.mockImplementation(async ({ data }: any) => ({
      id: `audit_${Math.random()}`,
      ...data,
    }));
  });

  it("logs failed logins with masked/hashed email, zero password/token leakage, and throttles to max 1 row/minute per IP+email", async () => {
    const validHash = hashPassword("CorrectPass123!");
    mockPrisma.profile.findFirst.mockResolvedValue({
      id: "usr_audit_1",
      username: "learner_audit",
      fullName: "Audit Learner",
      email: "learner.secret@gmail.com",
      passwordHash: validHash,
      role: "USER",
      level: 1,
      totalXp: 0,
      currentStreak: 0,
      longestStreak: 0,
      minutesStudied: 0,
      avatarEmoji: "🦊",
      avatarUrl: null,
      title: "Newbie",
      coins: 0,
      streakFreezes: 0,
      isPremium: false,
      premiumTier: null,
      premiumStartedAt: null,
      premiumExpiresAt: null,
      doubleXpUntil: null,
      activeAvatarFrame: null,
      activeChatBubble: null,
    });

    const ip = `203.0.113.${Math.floor(Math.random() * 200) + 10}`;
    const secretWrongPw = "SuperSecretWrongPass999!";

    // Fire 4 consecutive wrong login attempts from the same IP + email within 1 minute
    for (let i = 0; i < 4; i++) {
      const res = await loginHandler(
        new NextRequest("https://xpenglishvoca.vercel.app/api/auth/login", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-vercel-forwarded-for": ip,
          },
          body: JSON.stringify({
            emailOrUsername: "learner.secret@gmail.com",
            password: secretWrongPw,
          }),
        })
      );
      expect(res.status).toBe(401);
    }

    // Throttled: at most 1 audit log row written for the same IP + email inside 1 minute
    expect(mockPrisma.auditLog.create).toHaveBeenCalledTimes(1);
    const logged = mockPrisma.auditLog.create.mock.calls[0][0].data;
    const serialized = JSON.stringify(logged);

    expect(logged.action).toBe("AUTH_LOGIN_FAILED");
    expect(serialized).not.toContain("learner.secret@gmail.com");
    expect(serialized).not.toContain(secretWrongPw);
    expect(serialized).not.toContain(ip);
    expect(logged.ipHash).toBeTruthy();

    memoryRateLimiter.reset(`auth_login_fail_${ip}_learner.secret@gmail.com`);
  });

  it("logs reset-password events without token/password leakage and logs admin mutations + 403 denials", async () => {
    const rawToken = "secret_reset_token_abc123";
    const newSecretPw = "BrandNewSecretPass456!";
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    mockPrisma.profile.findFirst.mockResolvedValueOnce({ id: "usr_reset_1" });
    mockPrisma.profile.update.mockResolvedValueOnce({ id: "usr_reset_1" });

    const resetRes = await resetPasswordHandler(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/reset-password", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-vercel-forwarded-for": "198.51.100.25",
        },
        body: JSON.stringify({ token: rawToken, newPassword: newSecretPw }),
      })
    );
    expect(resetRes.status).toBe(200);
    expect(mockPrisma.auditLog.create).toHaveBeenCalled();

    const resetSerialized = JSON.stringify(
      mockPrisma.auditLog.create.mock.calls[0][0].data
    );
    expect(resetSerialized).not.toContain(rawToken);
    expect(resetSerialized).not.toContain(tokenHash);
    expect(resetSerialized).not.toContain(newSecretPw);

    // Non-admin user accessing admin endpoint -> 403 logged
    vi.clearAllMocks();
    const userHash = hashPassword("UserPass123!");
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "usr_regular_99",
      role: "USER",
      passwordHash: userHash,
    });
    const nonAdminJwt = signAuthToken({
      userId: "usr_regular_99",
      role: "USER",
      pwdSig: computePasswordSignature(userHash),
    });

    const forbiddenRes = await adminVocabPost(
      new NextRequest("https://xpenglishvoca.vercel.app/api/admin/vocab", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${nonAdminJwt}`,
        },
        body: JSON.stringify({ word: "test" }),
      })
    );
    expect(forbiddenRes.status).toBe(403);
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          actorId: "usr_regular_99",
          action: "AUTH_ADMIN_FORBIDDEN",
        }),
      })
    );
  });
});
