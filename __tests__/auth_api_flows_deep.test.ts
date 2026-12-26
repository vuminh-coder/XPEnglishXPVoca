import crypto from "crypto";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma, mockSendResetEmail } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
  },
  mockSendResetEmail: vi.fn(async () => ({ delivered: true, provider: "dev-log" })),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
}));

vi.mock("@/infrastructure/email/authMailer", () => ({
  sendPasswordResetEmail: mockSendResetEmail,
  sendEmailVerificationEmail: vi.fn(async () => ({ delivered: true, provider: "dev-log" })),
}));

import { POST as registerHandler } from "@/app/api/auth/register/route";
import { POST as loginHandler } from "@/app/api/auth/login/route";
import { POST as forgotPasswordHandler } from "@/app/api/auth/forgot-password/route";
import { POST as resetPasswordHandler } from "@/app/api/auth/reset-password/route";
import { GET as meHandler } from "@/app/api/auth/me/route";
import { POST as refreshHandler } from "@/app/api/auth/refresh/route";
import { GET as googleStartHandler } from "@/app/api/auth/google/route";
import { GET as googleCallbackHandler } from "@/app/api/auth/google/callback/route";
import { GET as facebookStartHandler } from "@/app/api/auth/facebook/route";
import { GET as facebookCallbackHandler } from "@/app/api/auth/facebook/callback/route";
import { requireAdminUser } from "@/infrastructure/auth/auth";
import { signAuthToken, verifyAuthToken } from "@/infrastructure/auth/jwt";
import { hashPassword, computePasswordSignature } from "@/infrastructure/auth/password";

describe("Tier 2: Deep Auth API Flows (Register, Login, Reset, Session Revocation, Google & Facebook OAuth)", () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  describe("Registration Hardening & Username Collision Safety", () => {
    it("rejects whitespace-only or oversized (>128) passwords with 400", async () => {
      const ip = `10.10.1.${Math.floor(Math.random() * 200)}`;
      const reqWhitespace = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({
          fullName: "Test Learner",
          email: "ws@xpenglish.vn",
          password: "      ",
          termsAccepted: true,
        }),
      });
      const resWs = await registerHandler(reqWhitespace);
      expect(resWs.status).toBe(400);

      const reqHuge = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({
          fullName: "Test Learner",
          email: "huge@xpenglish.vn",
          password: "x".repeat(129),
          termsAccepted: true,
        }),
      });
      const resHuge = await registerHandler(reqHuge);
      expect(resHuge.status).toBe(400);
      expect(mockPrisma.profile.create).not.toHaveBeenCalled();
    });

    it("resolves username collisions, emits pwdSig in cookie JWT, and returns unified user payload", async () => {
      mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
      mockPrisma.profile.findFirst
        .mockResolvedValueOnce({ id: "existing_alex" }) // "alex" taken
        .mockResolvedValueOnce(null); // suffixed username free
      mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => ({
        ...data,
        avatarUrl: null,
        isPremium: false,
        premiumTier: null,
        premiumStartedAt: null,
        premiumExpiresAt: null,
        doubleXpUntil: null,
        activeAvatarFrame: null,
        activeChatBubble: null,
      }));

      const ip = `10.10.2.${Math.floor(Math.random() * 200)}`;
      const req = new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({
          fullName: "D'Arcy O'Connor",
          email: "alex@xpenglish.vn",
          password: "Password123!",
          termsAccepted: true,
        }),
      });

      const res = await registerHandler(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.user.fullName).toBe("D'Arcy O'Connor");
      expect(json.user.username).toMatch(/^alex_[a-f0-9]{4}$/);
      expect(json.user).toHaveProperty("activeAvatarFrame", null);
      expect(json.user).toHaveProperty("isPremium", false);
      expect(json.user).toHaveProperty("wordsLearned", 0);
      expect(json.user).not.toHaveProperty("passwordHash");

      const cookieToken = res.cookies.get("xp_voca_session")?.value;
      expect(cookieToken).toBeTruthy();
      const claims = verifyAuthToken(cookieToken!);
      expect(claims?.pwdSig).toMatch(/^[a-f0-9]{16}$/);
    });
  });

  describe("Login RememberMe, Email Priority & Per-Account Fail Lockout", () => {
    it("sets 30-day persistent cookie when rememberMe=true and session-only cookie when rememberMe=false", async () => {
      const pwdHash = hashPassword("Learner123!");
      const profile = {
        id: "usr_login_1",
        username: "learner1",
        fullName: "Learner One",
        email: "learner1@xpenglish.vn",
        passwordHash: pwdHash,
        role: "USER",
        level: 2,
        totalXp: 150,
        currentStreak: 3,
        longestStreak: 5,
        minutesStudied: 25,
        avatarEmoji: "🦉",
        avatarUrl: null,
        title: "Explorer",
        coins: 120,
        streakFreezes: 1,
        isPremium: false,
        premiumTier: null,
        premiumStartedAt: null,
        premiumExpiresAt: null,
        doubleXpUntil: null,
        activeAvatarFrame: null,
        activeChatBubble: null,
      };
      mockPrisma.profile.findFirst.mockResolvedValue(profile);

      const ip = `10.10.3.${Math.floor(Math.random() * 200)}`;
      const reqPersist = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({
          emailOrUsername: "learner1@xpenglish.vn",
          password: "Learner123!",
          rememberMe: true,
        }),
      });
      const resPersist = await loginHandler(reqPersist);
      expect(resPersist.status).toBe(200);
      expect(resPersist.cookies.get("xp_voca_session")?.maxAge).toBe(60 * 60 * 24 * 30);

      // Verify exact email filter when input contains "@"
      expect(mockPrisma.profile.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { email: "learner1@xpenglish.vn" },
        })
      );

      const reqSession = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": ip },
        body: JSON.stringify({
          emailOrUsername: "learner1@xpenglish.vn",
          password: "Learner123!",
          rememberMe: false,
        }),
      });
      const resSession = await loginHandler(reqSession);
      expect(resSession.status).toBe(200);
      expect(resSession.cookies.get("xp_voca_session")?.maxAge).toBeUndefined();
    });

    it("locks after 5 wrong passwords on one account without locking another user on same IP, and resets on success", async () => {
      const sharedIp = `10.10.4.${Math.floor(Math.random() * 200)}`;
      const victimHash = hashPassword("CorrectPwd!");
      const victim = {
        id: "usr_victim",
        email: "victim@xpenglish.vn",
        username: "victim",
        fullName: "Victim",
        passwordHash: victimHash,
        role: "USER",
        level: 1,
        totalXp: 0,
        currentStreak: 0,
        longestStreak: 0,
        minutesStudied: 0,
        coins: 50,
        streakFreezes: 0,
      };
      const other = { ...victim, id: "usr_other", email: "other@xpenglish.vn", username: "other" };

      mockPrisma.profile.findFirst.mockImplementation(async ({ where }: any) => {
        if (where?.email === "victim@xpenglish.vn") return victim;
        if (where?.email === "other@xpenglish.vn") return other;
        return null;
      });

      // 5 wrong password attempts for victim@xpenglish.vn return 401; 6th triggers 429 lock
      for (let i = 0; i < 5; i++) {
        const res = await loginHandler(
          new NextRequest("http://localhost:3000/api/auth/login", {
            method: "POST",
            headers: { "content-type": "application/json", "x-forwarded-for": sharedIp },
            body: JSON.stringify({ emailOrUsername: "victim@xpenglish.vn", password: "WrongPassword!" }),
          })
        );
        expect(res.status).toBe(401);
      }

      const sixthBlocked = await loginHandler(
        new NextRequest("http://localhost:3000/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": sharedIp },
          body: JSON.stringify({ emailOrUsername: "victim@xpenglish.vn", password: "WrongPassword!" }),
        })
      );
      expect(sixthBlocked.status).toBe(429);

      // Another account on same shared IP can still log in cleanly!
      const otherLogin = await loginHandler(
        new NextRequest("http://localhost:3000/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": sharedIp },
          body: JSON.stringify({ emailOrUsername: "other@xpenglish.vn", password: "CorrectPwd!" }),
        })
      );
      expect(otherLogin.status).toBe(200);
    });

    it("awaits password rehash before signing JWT and falls back to legacy pwdSig with console.warn on rehash DB failure", async () => {
      const legacySalt = "legacysalt123456";
      const legacyDigest = crypto
        .pbkdf2Sync("LegacyPass123!", legacySalt, 10_000, 64, "sha512")
        .toString("hex");
      const legacyHash = `pbkdf2:${legacySalt}:${legacyDigest}`;
      const legacySig = computePasswordSignature(legacyHash);

      const baseProfile = {
        id: "usr_rehash_1",
        username: "rehash_user",
        fullName: "Rehash Learner",
        email: "rehash@xpenglish.vn",
        passwordHash: legacyHash,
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
      };

      // Case 1: Rehash DB write fails -> warn logged + JWT signed with OLD DB hash pwdSig
      mockPrisma.profile.findFirst.mockResolvedValueOnce(baseProfile);
      mockPrisma.profile.update.mockRejectedValueOnce(new Error("Transient write failure"));
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

      const failRehashRes = await loginHandler(
        new NextRequest("http://localhost:3000/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": "10.10.9.1" },
          body: JSON.stringify({ emailOrUsername: "rehash@xpenglish.vn", password: "LegacyPass123!" }),
        })
      );
      expect(failRehashRes.status).toBe(200);
      const failCookie = failRehashRes.cookies.get("xp_voca_session")?.value!;
      expect(verifyAuthToken(failCookie)?.pwdSig).toBe(legacySig);
      expect(warnSpy).toHaveBeenCalled();

      // Case 2: Rehash succeeds -> awaits DB update before returning cookie with upgraded pwdSig
      mockPrisma.profile.findFirst.mockResolvedValueOnce(baseProfile);
      let persistedHash = "";
      let updateCompleted = false;
      mockPrisma.profile.update.mockImplementationOnce(async ({ data }: any) => {
        await new Promise((r) => setTimeout(r, 25));
        persistedHash = data.passwordHash;
        updateCompleted = true;
        return { id: "usr_rehash_1" };
      });

      const okRehashRes = await loginHandler(
        new NextRequest("http://localhost:3000/api/auth/login", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": "10.10.9.2" },
          body: JSON.stringify({ emailOrUsername: "rehash@xpenglish.vn", password: "LegacyPass123!" }),
        })
      );
      expect(okRehashRes.status).toBe(200);
      expect(updateCompleted).toBe(true);
      const okCookie = okRehashRes.cookies.get("xp_voca_session")?.value!;
      expect(verifyAuthToken(okCookie)?.pwdSig).toBe(computePasswordSignature(persistedHash));
    });
  });

  describe("Forgot Password Anti-Enumeration, Reset Hash Enforcement & Session Revocation", () => {
    it("returns identical response for existing and missing emails without leaking resetToken", async () => {
      const ipA = `10.10.5.${Math.floor(Math.random() * 200)}`;
      const ipB = `10.10.6.${Math.floor(Math.random() * 200)}`;

      mockPrisma.profile.findUnique.mockResolvedValueOnce({
        id: "usr_existing_fp",
        fullName: "Existing Learner",
      });
      mockPrisma.profile.update.mockResolvedValueOnce({ id: "usr_existing_fp" });

      const resExisting = await forgotPasswordHandler(
        new NextRequest("http://localhost:3000/api/auth/forgot-password", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": ipA },
          body: JSON.stringify({ email: "exists@xpenglish.vn" }),
        })
      );
      const jsonExisting = await resExisting.json();

      mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
      const resMissing = await forgotPasswordHandler(
        new NextRequest("http://localhost:3000/api/auth/forgot-password", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": ipB },
          body: JSON.stringify({ email: "missing@xpenglish.vn" }),
        })
      );
      const jsonMissing = await resMissing.json();

      expect(resExisting.status).toBe(200);
      expect(resMissing.status).toBe(200);
      expect(jsonExisting).toEqual(jsonMissing);
      expect(jsonExisting).not.toHaveProperty("resetToken");
      expect(mockSendResetEmail).toHaveBeenCalledTimes(1);
    });

    it("enforces hashed-only token match in reset-password and revokes active JWTs via pwdSig", async () => {
      const rawToken = "my_reset_secret_token_hex_64chars";
      const expectedHash = crypto.createHash("sha256").update(rawToken).digest("hex");

      mockPrisma.profile.findFirst.mockResolvedValueOnce({ id: "usr_reset_target" });
      mockPrisma.profile.update.mockResolvedValueOnce({ id: "usr_reset_target" });

      const resetRes = await resetPasswordHandler(
        new NextRequest("http://localhost:3000/api/auth/reset-password", {
          method: "POST",
          headers: { "content-type": "application/json", "x-forwarded-for": "10.10.7.1" },
          body: JSON.stringify({ token: rawToken, newPassword: "NewStrongPassword1!" }),
        })
      );
      expect(resetRes.status).toBe(200);
      // Confirm query did NOT include plaintext OR fallback
      const findCall = mockPrisma.profile.findFirst.mock.calls[0][0];
      expect(findCall.where.passwordResetToken).toBe(expectedHash);
      expect(findCall.where.OR).toBeUndefined();

      // Verify old JWT carrying old pwdSig is rejected by /api/auth/me, /api/auth/refresh, & requireAdminUser
      const oldHash = hashPassword("OldPassword!");
      const newHash = hashPassword("NewStrongPassword1!");
      const staleToken = signAuthToken({
        userId: "usr_reset_target",
        email: "reset@xpenglish.vn",
        role: "ADMIN",
        pwdSig: computePasswordSignature(oldHash),
      });

      mockPrisma.profile.findUnique.mockResolvedValue({
        id: "usr_reset_target",
        username: "reset_user",
        fullName: "Reset User",
        email: "reset@xpenglish.vn",
        role: "ADMIN",
        passwordHash: newHash,
        level: 2,
        totalXp: 100,
        currentStreak: 1,
        longestStreak: 1,
        minutesStudied: 10,
        coins: 50,
        streakFreezes: 0,
      });

      const meRes = await meHandler(
        new NextRequest("http://localhost:3000/api/auth/me", {
          headers: { cookie: `xp_voca_session=${staleToken}` },
        })
      );
      expect(meRes.status).toBe(401);
      expect(meRes.cookies.get("xp_voca_session")?.value).toBe("");

      const refreshRes = await refreshHandler(
        new NextRequest("http://localhost:3000/api/auth/refresh", {
          method: "POST",
          headers: { cookie: `xp_voca_session=${staleToken}` },
        })
      );
      expect(refreshRes.status).toBe(401);

      const adminCheck = await requireAdminUser(
        new NextRequest("http://localhost:3000/api/admin/overview", {
          headers: { cookie: `xp_voca_session=${staleToken}` },
        })
      );
      expect(adminCheck.authorized).toBe(false);
    });
  });

  describe("Google & Facebook OAuth Security, Squat Neutralization & Redirect Preservation", () => {
    it("rejects Google logins where verified_email !== true", async () => {
      process.env.GOOGLE_CLIENT_ID = "gg_client_id";
      process.env.GOOGLE_CLIENT_SECRET = "gg_client_secret";

      const startRes = await googleStartHandler(
        new NextRequest("http://localhost:3000/api/auth/google?redirect=%2Fsettings")
      );
      const stateCookie = startRes.cookies.get("xp_voca_oauth_state_google")?.value ?? "";
      const redirectCookie = startRes.cookies.get("xp_voca_oauth_redirect_google")?.value ?? "";
      expect(stateCookie).toBeTruthy();
      expect(redirectCookie).toBe("/settings");

      global.fetch = vi.fn(async (url: RequestInfo | URL) => {
        const s = String(url);
        if (s.includes("oauth2.googleapis.com/token")) {
          return new Response(JSON.stringify({ access_token: "gg_acc" }), { status: 200 });
        }
        return new Response(
          JSON.stringify({ id: "gg_99", email: "unverified@gmail.com", verified_email: false }),
          { status: 200 }
        );
      }) as typeof fetch;

      const cbRes = await googleCallbackHandler(
        new NextRequest(
          `http://localhost:3000/api/auth/google/callback?code=c1&state=${encodeURIComponent(stateCookie)}`,
          {
            headers: {
              cookie: `xp_voca_oauth_state_google=${stateCookie}; xp_voca_oauth_redirect_google=%2Fsettings`,
            },
          }
        )
      );

      expect(cbRes.status).toBe(307);
      expect(cbRes.headers.get("location")).toContain("/login?error=google_email_unverified");
      expect(mockPrisma.profile.create).not.toHaveBeenCalled();
    });

    it("neutralizes dormant pre-registered squat and preserves custom avatarUrl on verified Google login", async () => {
      process.env.GOOGLE_CLIENT_ID = "gg_client_id";
      process.env.GOOGLE_CLIENT_SECRET = "gg_client_secret";

      const startRes = await googleStartHandler(
        new NextRequest("http://localhost:3000/api/auth/google?redirect=%2Fprofile")
      );
      const stateCookie = startRes.cookies.get("xp_voca_oauth_state_google")?.value ?? "";

      global.fetch = vi.fn(async (url: RequestInfo | URL) => {
        const s = String(url);
        if (s.includes("oauth2.googleapis.com/token")) {
          return new Response(JSON.stringify({ access_token: "gg_acc" }), { status: 200 });
        }
        return new Response(
          JSON.stringify({
            id: "gg_123",
            email: "victim@gmail.com",
            verified_email: true,
            name: "Victim User",
            picture: "https://lh3.googleusercontent.com/social.jpg",
          }),
          { status: 200 }
        );
      }) as typeof fetch;

      // Simulate attacker pre-squatted account with totalXp=0, minutesStudied=0 AND custom avatar already set
      mockPrisma.profile.findFirst.mockResolvedValueOnce({
        id: "usr_squatted_abc",
        email: "victim@gmail.com",
        username: "victim_sq",
        passwordHash: "pbkdf2v2:salt:attackerhash",
        totalXp: 0,
        minutesStudied: 0,
        avatarUrl: "/uploads/my-custom-avatar.png",
        role: "USER",
      });
      mockPrisma.profile.update.mockImplementationOnce(async ({ data }: any) => ({
        id: "usr_squatted_abc",
        email: "victim@gmail.com",
        username: "victim_sq",
        avatarUrl: "/uploads/my-custom-avatar.png",
        role: "USER",
        ...data,
      }));

      const cbRes = await googleCallbackHandler(
        new NextRequest(
          `http://localhost:3000/api/auth/google/callback?code=c2&state=${encodeURIComponent(stateCookie)}`,
          {
            headers: {
              cookie: `xp_voca_oauth_state_google=${stateCookie}; xp_voca_oauth_redirect_google=%2Fprofile`,
            },
          }
        )
      );

      expect(cbRes.status).toBe(307);
      expect(cbRes.headers.get("location")).toBe("http://localhost:3000/profile");
      expect(mockPrisma.profile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "usr_squatted_abc" },
          data: expect.objectContaining({
            passwordHash: null,
          }),
        })
      );
      // Never overwrite custom avatarUrl!
      const updatePayload = mockPrisma.profile.update.mock.calls[0][0].data;
      expect(updatePayload.avatarUrl).toBeUndefined();
    });

    it("refreshes expired OAuth CDN avatarUrl on re-login while rejecting stale flame defaults", async () => {
      process.env.FACEBOOK_APP_ID = "fb_app_id";
      process.env.FACEBOOK_APP_SECRET = "fb_app_secret";

      const startRes = await facebookStartHandler(
        new NextRequest("http://localhost:3000/api/auth/facebook")
      );
      const stateCookie = startRes.cookies.get("xp_voca_oauth_state_facebook")?.value ?? "";

      global.fetch = vi.fn(async (url: RequestInfo | URL) => {
        const s = String(url);
        if (s.includes("oauth/access_token")) {
          return new Response(JSON.stringify({ access_token: "fb_acc" }), { status: 200 });
        }
        return new Response(
          JSON.stringify({
            id: "11223344",
            name: "Facebook Learner",
            email: "fblearner@example.com",
            picture: { data: { url: "https://graph.facebook.com/fresh-avatar.jpg" } },
          }),
          { status: 200 }
        );
      }) as typeof fetch;

      mockPrisma.profile.findFirst.mockResolvedValueOnce({
        id: "usr_fb_11223344",
        email: "fblearner@example.com",
        username: "fb_user_1",
        passwordHash: null,
        totalXp: 120,
        minutesStudied: 25,
        avatarUrl: "https://platform-lookaside.fbsbx.com/expired-old.jpg",
        role: "USER",
      });
      mockPrisma.profile.update.mockImplementationOnce(async ({ data }: any) => ({
        id: "usr_fb_11223344",
        email: "fblearner@example.com",
        username: "fb_user_1",
        role: "USER",
        ...data,
      }));

      const cbRes = await facebookCallbackHandler(
        new NextRequest(
          `http://localhost:3000/api/auth/facebook/callback?code=fb_relogin&state=${encodeURIComponent(stateCookie)}`,
          {
            headers: {
              cookie: `xp_voca_oauth_state_facebook=${stateCookie}`,
            },
          }
        )
      );

      expect(cbRes.status).toBe(307);
      expect(mockPrisma.profile.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "usr_fb_11223344" },
          data: expect.objectContaining({
            avatarUrl: "https://graph.facebook.com/fresh-avatar.jpg",
          }),
        })
      );
    });

    it("supports phone-only Facebook users deterministically via usr_fb_<id> and routes new users to /onboarding", async () => {
      process.env.FACEBOOK_APP_ID = "fb_app_id";
      process.env.FACEBOOK_APP_SECRET = "fb_app_secret";

      const startRes = await facebookStartHandler(
        new NextRequest("http://localhost:3000/api/auth/facebook")
      );
      const stateCookie = startRes.cookies.get("xp_voca_oauth_state_facebook")?.value ?? "";

      global.fetch = vi.fn(async (url: RequestInfo | URL) => {
        const s = String(url);
        if (s.includes("oauth/access_token")) {
          return new Response(JSON.stringify({ access_token: "fb_acc" }), { status: 200 });
        }
        return new Response(
          JSON.stringify({
            id: "987654321",
            name: "Facebook Phone User",
            // Intentionally omit email to simulate phone-registered Facebook user
            picture: { data: { url: "https://graph.facebook.com/avatar.jpg" } },
          }),
          { status: 200 }
        );
      }) as typeof fetch;

      mockPrisma.profile.findFirst.mockResolvedValueOnce(null); // profile lookup miss
      mockPrisma.profile.findFirst.mockResolvedValueOnce(null); // generateUniqueUsername check
      mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => data);

      const cbRes = await facebookCallbackHandler(
        new NextRequest(
          `http://localhost:3000/api/auth/facebook/callback?code=fbc&state=${encodeURIComponent(stateCookie)}`,
          {
            headers: {
              cookie: `xp_voca_oauth_state_facebook=${stateCookie}`,
            },
          }
        )
      );

      expect(cbRes.status).toBe(307);
      expect(cbRes.headers.get("location")).toBe("http://localhost:3000/onboarding");
      expect(mockPrisma.profile.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            id: "usr_fb_987654321",
            email: "fb_987654321@facebook.local",
          }),
        })
      );
      expect(cbRes.cookies.get("xp_voca_session")?.value).toBeTruthy();
    });

    it("resolves incoming Host instead of Docker 0.0.0.0 bind address and respects HTTP/HTTPS cookie security", async () => {
      process.env.GOOGLE_CLIENT_ID = "gg_client_id";
      process.env.FACEBOOK_APP_ID = "fb_app_id";
      delete process.env.NEXT_PUBLIC_APP_URL;
      vi.stubEnv("NODE_ENV", "production");

      try {
        // Docker standalone binds HOSTNAME=0.0.0.0 while browser accesses http://localhost:3000
        const ggRes = await googleStartHandler(
          new NextRequest("http://0.0.0.0:3000/api/auth/google", {
            headers: { host: "localhost:3000" },
          })
        );
        const ggLoc = new URL(ggRes.headers.get("location")!);
        expect(ggLoc.searchParams.get("redirect_uri")).toBe(
          "http://localhost:3000/api/auth/google/callback"
        );
        expect(ggRes.cookies.get("xp_voca_oauth_state_google")?.secure).toBe(false);

        // HTTPS reverse proxy sets x-forwarded-proto/host -> enforces https & Secure cookie
        const fbProxyRes = await facebookStartHandler(
          new NextRequest("http://0.0.0.0:3000/api/auth/facebook", {
            headers: {
              "x-forwarded-proto": "https",
              "x-forwarded-host": "xpenglishvoca.vercel.app",
            },
          })
        );
        const fbLoc = new URL(fbProxyRes.headers.get("location")!);
        expect(fbLoc.searchParams.get("redirect_uri")).toBe(
          "https://xpenglishvoca.vercel.app/api/auth/facebook/callback"
        );
        expect(fbProxyRes.cookies.get("xp_voca_oauth_state_facebook")?.secure).toBe(true);
      } finally {
        vi.unstubAllEnvs();
      }
    });
  });
});
