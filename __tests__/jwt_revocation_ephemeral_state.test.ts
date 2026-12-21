// @vitest-environment node
import crypto from "crypto";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma, ephemeralStore, mockSharedStoreGet, mockSharedStoreSet } = vi.hoisted(() => {
  const store = new Map<string, { valueJson: string; expiresAt: Date }>();
  return {
    ephemeralStore: store,
    mockSharedStoreGet: vi.fn(async () => null),
    mockSharedStoreSet: vi.fn(async () => undefined),
    mockPrisma: {
      profile: {
        findUnique: vi.fn(),
        findFirst: vi.fn(),
        update: vi.fn(),
      },
      ephemeralState: {
        findUnique: vi.fn(async ({ where }: { where: { key: string } }) => {
          const entry = store.get(where.key);
          if (!entry) return null;
          return { key: where.key, ...entry };
        }),
        upsert: vi.fn(
          async ({
            where,
            create,
            update,
          }: {
            where: { key: string };
            create: { key: string; valueJson: string; expiresAt: Date };
            update: { valueJson: string; expiresAt: Date };
          }) => {
            const next = store.has(where.key) ? { ...update } : { valueJson: create.valueJson, expiresAt: create.expiresAt };
            store.set(where.key, next);
            return { key: where.key, ...next };
          }
        ),
        create: vi.fn(async ({ data }: { data: { key: string; valueJson: string; expiresAt: Date } }) => {
          store.set(data.key, { valueJson: data.valueJson, expiresAt: data.expiresAt });
          return data;
        }),
      },
      auditLog: {
        create: vi.fn(),
      },
    },
  };
});

vi.mock("@/infrastructure/database/prisma", async () => {
  const dbErrors = await import("@/infrastructure/database/dbErrors");
  return {
    prisma: mockPrisma,
    withPrismaRetry: vi.fn(async (op: () => Promise<unknown>) => op()),
    handlePrismaError: (error: unknown) => {
      if (dbErrors.isDatabaseUnavailableError(error)) {
        return { error: dbErrors.DB_UNAVAILABLE_MESSAGE, status: 503 };
      }
      return { error: "Database error", status: 500 };
    },
    ...dbErrors,
  };
});

vi.mock("@/infrastructure/cache/sharedStore", () => ({
  sharedStore: {
    get: mockSharedStoreGet,
    set: mockSharedStoreSet,
    del: vi.fn(async () => undefined),
  },
}));

import {
  AuthServiceUnavailableError,
  getAuthenticatedUserId,
  requireAdminUser,
} from "@/infrastructure/auth/auth";
import { getJwtSecret, signAuthToken, verifyAuthToken } from "@/infrastructure/auth/jwt";
import { verifyEdgeAuthToken } from "@/infrastructure/auth/edgeJwt";
import { computePasswordSignature, hashPassword } from "@/infrastructure/auth/password";
import { POST as postLogout } from "@/app/api/auth/logout/route";
import { GET as getMe } from "@/app/api/auth/me/route";
import { POST as postRefresh } from "@/app/api/auth/refresh/route";
import { POST as postResetPassword } from "@/app/api/auth/reset-password/route";
import { GET as getPaymentEntitlement } from "@/app/api/payments/entitlement/route";

function base64UrlEncodeJson(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj), "utf-8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function signCustomRawJwt(headerObj: Record<string, unknown>, payloadObj: Record<string, unknown>): string {
  const header = base64UrlEncodeJson(headerObj);
  const payload = base64UrlEncodeJson(payloadObj);
  const signingInput = `${header}.${payload}`;
  const signature = crypto
    .createHmac("sha256", getJwtSecret())
    .update(signingInput)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `${signingInput}.${signature}`;
}

describe("Mục 8 — JWT Revocation via EphemeralState, iat/alg/exp enforcement, and Fail-Closed 503", () => {
  const pwdHash = hashPassword("StrongPass123!");
  const mockProfile = {
    id: "usr_rev_1",
    username: "rev_learner",
    fullName: "Rev Learner",
    email: "rev@xpenglish.vn",
    role: "ADMIN",
    passwordHash: pwdHash,
    level: 3,
    totalXp: 500,
    currentStreak: 4,
    longestStreak: 8,
    minutesStudied: 60,
    avatarEmoji: "🦉",
    avatarUrl: null,
    title: "Scholar",
    coins: 300,
    streakFreezes: 1,
    isPremium: false,
    premiumTier: null,
    premiumStartedAt: null,
    premiumExpiresAt: null,
    doubleXpUntil: null,
    activeAvatarFrame: null,
    activeChatBubble: null,
    _count: { vocabularies: 12 },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    ephemeralStore.clear();
    // Restore default in-memory EphemeralState behavior in case an earlier test mocked rejection
    mockPrisma.ephemeralState.findUnique.mockImplementation(async ({ where }: { where: { key: string } }) => {
      const entry = ephemeralStore.get(where.key);
      if (!entry) return null;
      return { key: where.key, ...entry };
    });
    mockPrisma.ephemeralState.upsert.mockImplementation(
      async ({
        where,
        create,
        update,
      }: {
        where: { key: string };
        create: { key: string; valueJson: string; expiresAt: Date };
        update: { valueJson: string; expiresAt: Date };
      }) => {
        const next = ephemeralStore.has(where.key)
          ? { ...update }
          : { valueJson: create.valueJson, expiresAt: create.expiresAt };
        ephemeralStore.set(where.key, next);
        return { key: where.key, ...next };
      }
    );
    mockPrisma.profile.findUnique.mockResolvedValue(mockProfile);
  });

  it("1. Rejects JWTs missing iat, missing exp, with exp <= iat, or non-HS256 alg in both Node & Edge verifiers", async () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const futureExp = nowSec + 3600;

    // Valid token minted by signAuthToken has iat, iatMs, exp
    const minted = signAuthToken({
      userId: "usr_rev_1",
      role: "ADMIN",
      pwdSig: computePasswordSignature(pwdHash),
    });
    const decodedNode = verifyAuthToken(minted);
    const decodedEdge = await verifyEdgeAuthToken(minted);
    expect(decodedNode?.iat).toBeTypeOf("number");
    expect(decodedNode?.iat).toBeGreaterThan(0);
    expect(decodedNode?.exp).toBeGreaterThan(decodedNode!.iat!);
    expect(decodedEdge?.iat).toBe(decodedNode?.iat);

    // Token missing iat
    const missingIat = signCustomRawJwt({ alg: "HS256", typ: "JWT" }, { userId: "usr_rev_1", exp: futureExp });
    expect(verifyAuthToken(missingIat)).toBeNull();
    await expect(verifyEdgeAuthToken(missingIat)).resolves.toBeNull();

    // Token with iat <= 0
    const zeroIat = signCustomRawJwt({ alg: "HS256", typ: "JWT" }, { userId: "usr_rev_1", iat: 0, exp: futureExp });
    expect(verifyAuthToken(zeroIat)).toBeNull();
    await expect(verifyEdgeAuthToken(zeroIat)).resolves.toBeNull();

    // Token missing exp
    const missingExp = signCustomRawJwt({ alg: "HS256", typ: "JWT" }, { userId: "usr_rev_1", iat: nowSec });
    expect(verifyAuthToken(missingExp)).toBeNull();
    await expect(verifyEdgeAuthToken(missingExp)).resolves.toBeNull();

    // Token with exp <= iat
    const badRange = signCustomRawJwt(
      { alg: "HS256", typ: "JWT" },
      { userId: "usr_rev_1", iat: nowSec, exp: nowSec - 10 }
    );
    expect(verifyAuthToken(badRange)).toBeNull();
    await expect(verifyEdgeAuthToken(badRange)).resolves.toBeNull();

    // Token with disallowed alg
    const algNone = signCustomRawJwt(
      { alg: "none", typ: "JWT" },
      { userId: "usr_rev_1", iat: nowSec, exp: futureExp }
    );
    expect(verifyAuthToken(algNone)).toBeNull();
    await expect(verifyEdgeAuthToken(algNone)).resolves.toBeNull();
  });

  it("2. Logout writes user revocation cutoff to EphemeralState (never sharedStore), revokes old tokens (even same-second), and allows post-logout tokens", async () => {
    const tokenBeforeLogout = signAuthToken({
      userId: "usr_rev_1",
      email: mockProfile.email,
      username: mockProfile.username,
      role: "ADMIN",
      pwdSig: computePasswordSignature(pwdHash),
    });

    // Ensure token1 works initially
    const initialUser = await getAuthenticatedUserId(
      new Request("https://xpenglishvoca.vercel.app/api/user/profile", {
        headers: { cookie: `xp_voca_session=${tokenBeforeLogout}` },
      })
    );
    expect(initialUser).toBe("usr_rev_1");

    // Advance clock by 2ms so revocation timestamp is strictly newer even within same wall-clock second
    const baseMs = Date.now();
    const nowSpy = vi.spyOn(Date, "now");
    nowSpy.mockReturnValue(baseMs + 5);

    const logoutRes = await postLogout(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/logout", {
        method: "POST",
        headers: { cookie: `xp_voca_session=${tokenBeforeLogout}` },
      })
    );
    expect(logoutRes.status).toBe(200);
    expect(mockPrisma.ephemeralState.upsert).toHaveBeenCalledTimes(1);
    const savedCutoff = ephemeralStore.get("jwt_revoked_before:usr_rev_1");
    expect(savedCutoff).toBeDefined();
    expect(savedCutoff!.expiresAt.getTime()).toBeGreaterThan(baseMs + 29 * 24 * 60 * 60 * 1000);

    // Must NOT use sharedStore (which can fall back to instance memory on Vercel serverless)
    expect(mockSharedStoreGet).not.toHaveBeenCalled();
    expect(mockSharedStoreSet).not.toHaveBeenCalled();

    // Old tokenBeforeLogout MUST now be rejected everywhere
    await expect(
      getAuthenticatedUserId(
        new Request("https://xpenglishvoca.vercel.app/api/user/profile", {
          headers: { cookie: `xp_voca_session=${tokenBeforeLogout}` },
        })
      )
    ).resolves.toBeNull();

    const adminCheck = await requireAdminUser(
      new Request("https://xpenglishvoca.vercel.app/api/admin/overview", {
        headers: { cookie: `xp_voca_session=${tokenBeforeLogout}` },
      })
    );
    expect(adminCheck.authorized).toBe(false);
    if (!adminCheck.authorized) {
      expect(adminCheck.response.status).toBe(401);
    }

    const meResRevoked = await getMe(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/me", {
        headers: { cookie: `xp_voca_session=${tokenBeforeLogout}` },
      })
    );
    expect(meResRevoked.status).toBe(401);
    expect(meResRevoked.cookies.get("xp_voca_session")?.value).toBe("");

    const refreshResRevoked = await postRefresh(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/refresh", {
        method: "POST",
        headers: { cookie: `xp_voca_session=${tokenBeforeLogout}` },
      })
    );
    expect(refreshResRevoked.status).toBe(401);
    expect(refreshResRevoked.cookies.get("xp_voca_session")?.value).toBe("");

    // Mint a new token 10ms later (same wall-clock second) — must be accepted!
    nowSpy.mockReturnValue(baseMs + 15);
    const tokenAfterLogin = signAuthToken({
      userId: "usr_rev_1",
      email: mockProfile.email,
      username: mockProfile.username,
      role: "ADMIN",
      pwdSig: computePasswordSignature(pwdHash),
    });

    await expect(
      getAuthenticatedUserId(
        new Request("https://xpenglishvoca.vercel.app/api/user/profile", {
          headers: { cookie: `xp_voca_session=${tokenAfterLogin}` },
        })
      )
    ).resolves.toBe("usr_rev_1");

    const meResFresh = await getMe(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/me", {
        headers: { cookie: `xp_voca_session=${tokenAfterLogin}` },
      })
    );
    expect(meResFresh.status).toBe(200);

    expect(mockSharedStoreGet).not.toHaveBeenCalled();
    expect(mockSharedStoreSet).not.toHaveBeenCalled();
    nowSpy.mockRestore();
  });

  it("3. Password reset also updates EphemeralState JWT revocation timestamp", async () => {
    const rawToken = "reset_token_secret_for_jwt_revocation_check";
    const tokenBeforeReset = signAuthToken({
      userId: "usr_rev_1",
      role: "ADMIN",
      pwdSig: computePasswordSignature(pwdHash),
    });

    const baseMs = Date.now();
    const nowSpy = vi.spyOn(Date, "now");
    nowSpy.mockReturnValue(baseMs + 10);

    mockPrisma.profile.findFirst.mockResolvedValueOnce({ id: "usr_rev_1" });
    mockPrisma.profile.update.mockResolvedValueOnce({ id: "usr_rev_1" });

    const resetRes = await postResetPassword(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.5" },
        body: JSON.stringify({ token: rawToken, newPassword: "NewStrongPassword999!" }),
      })
    );
    expect(resetRes.status).toBe(200);
    expect(ephemeralStore.get("jwt_revoked_before:usr_rev_1")).toBeDefined();

    // Even if profile lookup returned legacy pwdHash somehow, cutoff blocks tokenBeforeReset
    await expect(
      getAuthenticatedUserId(
        new Request("https://xpenglishvoca.vercel.app/api/user/profile", {
          headers: { cookie: `xp_voca_session=${tokenBeforeReset}` },
        })
      )
    ).resolves.toBeNull();

    nowSpy.mockRestore();
  });

  it("4. Fails closed with HTTP 503 across all authenticated routes (including /api/payments/*) when EphemeralState DB lookup fails", async () => {
    const validToken = signAuthToken({
      userId: "usr_rev_1",
      email: mockProfile.email,
      username: mockProfile.username,
      role: "ADMIN",
      pwdSig: computePasswordSignature(pwdHash),
    });
    const reqInit = { headers: { cookie: `xp_voca_session=${validToken}` } };

    // EphemeralState fails while Profile DB could still look fine — MUST STILL FAIL CLOSED 503!
    const dbDownErr = Object.assign(new Error("Can't reach database server"), { code: "P1001" });
    mockPrisma.ephemeralState.findUnique.mockRejectedValue(dbDownErr);

    await expect(
      getAuthenticatedUserId(new Request("https://xpenglishvoca.vercel.app/api/user/profile", reqInit))
    ).rejects.toBeInstanceOf(AuthServiceUnavailableError);

    const adminAuth = await requireAdminUser(
      new Request("https://xpenglishvoca.vercel.app/api/admin/overview", reqInit)
    );
    expect(adminAuth.authorized).toBe(false);
    if (!adminAuth.authorized) {
      expect(adminAuth.response.status).toBe(503);
    }

    const meRes = await getMe(new NextRequest("https://xpenglishvoca.vercel.app/api/auth/me", reqInit));
    expect(meRes.status).toBe(503);
    expect(meRes.headers.get("set-cookie")).toBeNull();

    const refreshRes = await postRefresh(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/refresh", { method: "POST", ...reqInit })
    );
    expect(refreshRes.status).toBe(503);
    expect(refreshRes.headers.get("set-cookie")).toBeNull();

    const paymentRes = await getPaymentEntitlement(
      new NextRequest("https://xpenglishvoca.vercel.app/api/payments/entitlement", reqInit)
    );
    expect(paymentRes.status).toBe(503);
  });

  it("5. Logout returns 503 (while still clearing browser cookies) if EphemeralState DB write fails", async () => {
    const validToken = signAuthToken({
      userId: "usr_rev_1",
      role: "USER",
      pwdSig: computePasswordSignature(pwdHash),
    });

    mockPrisma.ephemeralState.upsert.mockRejectedValueOnce(
      Object.assign(new Error("Can't reach database server"), { code: "P1001" })
    );

    const res = await postLogout(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/logout", {
        method: "POST",
        headers: { cookie: `xp_voca_session=${validToken}` },
      })
    );
    expect(res.status).toBe(503);
    expect(res.cookies.get("xp_voca_session")?.value).toBe("");
  });

  it("6. Historical pre-Mục-8 JWT format (has integer-second iat and exp, omits iatMs) stays valid until expiry or logout revocation", async () => {
    const issuedAtSec = Math.floor(Date.now() / 1000) - 60;
    const legacyPreEd4Token = signCustomRawJwt(
      { alg: "HS256", typ: "JWT" },
      {
        userId: "usr_rev_1",
        email: mockProfile.email,
        username: mockProfile.username,
        role: "ADMIN",
        pwdSig: computePasswordSignature(pwdHash),
        iat: issuedAtSec,
        exp: issuedAtSec + 30 * 24 * 60 * 60,
      }
    );

    // Accepted by Node & Edge JWT verifiers
    const nodeDecoded = verifyAuthToken(legacyPreEd4Token);
    const edgeDecoded = await verifyEdgeAuthToken(legacyPreEd4Token);
    expect(nodeDecoded?.iat).toBe(issuedAtSec);
    expect(nodeDecoded?.iatMs).toBeUndefined();
    expect(edgeDecoded?.userId).toBe("usr_rev_1");

    // Accepted by auth resolver, /api/auth/me, and /api/auth/refresh when not revoked
    const reqInit = { headers: { cookie: `xp_voca_session=${legacyPreEd4Token}` } };
    await expect(
      getAuthenticatedUserId(new Request("https://xpenglishvoca.vercel.app/api/user/profile", reqInit))
    ).resolves.toBe("usr_rev_1");

    const meOk = await getMe(new NextRequest("https://xpenglishvoca.vercel.app/api/auth/me", reqInit));
    expect(meOk.status).toBe(200);

    const refreshOk = await postRefresh(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/refresh", { method: "POST", ...reqInit })
    );
    expect(refreshOk.status).toBe(200);

    // Logout writes millisecond cutoff -> revokes the historical iat-only token via (iat * 1000 <= revokedBeforeMs)
    const logoutRes = await postLogout(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/logout", { method: "POST", ...reqInit })
    );
    expect(logoutRes.status).toBe(200);

    await expect(
      getAuthenticatedUserId(new Request("https://xpenglishvoca.vercel.app/api/user/profile", reqInit))
    ).resolves.toBeNull();
    const meRevoked = await getMe(new NextRequest("https://xpenglishvoca.vercel.app/api/auth/me", reqInit));
    expect(meRevoked.status).toBe(401);
  });
});
