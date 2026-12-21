import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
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
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
}));

import { POST as registerHandler } from "@/app/api/auth/register/route";
import { POST as loginHandler } from "@/app/api/auth/login/route";
import { GET as meHandler } from "@/app/api/auth/me/route";
import { POST as resendVerificationHandler } from "@/app/api/auth/resend-verification/route";
import {
  SESSION_COOKIE_NAME,
  serializeProfileToAuthUser,
} from "@/infrastructure/auth/sessionHelpers";
import { hashPassword } from "@/infrastructure/auth/password";

function makePrisma7MissingDot3ColumnError(column = "age_confirmed_at of relation profiles") {
  return Object.assign(
    new Error(`Invalid \`prisma.profile\` invocation:\n\nThe column \`${column}\` does not exist in the current database.`),
    {
      name: "PrismaClientKnownRequestError",
      code: "P2022",
      meta: {
        modelName: "Profile",
        driverAdapterError: {
          name: "DriverAdapterError",
          cause: {
            originalCode: "42703",
            originalMessage: `column "${column}" does not exist`,
            kind: "ColumnNotFound",
            column,
          },
        },
      },
    }
  );
}

describe("Tái hiện POST /api/auth/register và POST /api/auth/login theo 3 điều kiện (a, b, c)", () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    process.env.JWT_SECRET = "test_jwt_secret_for_repro_only_1234567890";
    mockPrisma.ephemeralState.findUnique.mockResolvedValue(null);
    mockPrisma.ephemeralState.create.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});
  });

  afterEach(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("(a) DB đã migrate đủ + có RESEND_API_KEY/NEXT_PUBLIC_APP_URL: register -> 200, login -> 200, me -> 200", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    process.env.RESEND_API_KEY = "re_test_valid_key";
    process.env.RESEND_FROM_EMAIL = "XP English <noreply@mail.xpenglish.example>";
    process.env.NEXT_PUBLIC_APP_URL = "https://xpenglishvoca.vercel.app";

    const resendFetchCalls: Array<{ url: string; body: unknown }> = [];
    global.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      resendFetchCalls.push({
        url: String(input),
        body: init?.body ? JSON.parse(String(init.body)) : null,
      });
      return new Response(JSON.stringify({ id: "email_ok_123" }), { status: 200 });
    }) as typeof fetch;

    let savedProfile: any = null;
    mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => {
      savedProfile = {
        ...data,
        avatarUrl: null,
        isPremium: false,
        premiumTier: null,
        premiumStartedAt: null,
        premiumExpiresAt: null,
        doubleXpUntil: null,
        activeAvatarFrame: null,
        activeChatBubble: null,
      };
      return savedProfile;
    });

    const regRes = await registerHandler(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.88.1.1" },
        body: JSON.stringify({
          fullName: "Migrated Learner",
          email: "case_a@xpenglish.vn",
          password: "Password123!",
          termsAccepted: true,
        }),
      })
    );
    const regJson = await regRes.json();
    console.log("[CASE A] REGISTER:", regRes.status, JSON.stringify({ success: regJson.success, message: regJson.message, verificationEmailSent: regJson.verificationEmailSent, canResendVerification: regJson.canResendVerification, userKeys: Object.keys(regJson.user || {}) }));

    expect(regRes.status).toBe(200);
    expect(regJson.success).toBe(true);
    expect(regJson.verificationEmailSent).toBe(true);
    expect(regJson.canResendVerification).toBe(true);
    expect(resendFetchCalls).toHaveLength(1);
    expect(resendFetchCalls[0].url).toBe("https://api.resend.com/emails");
    expect(String((resendFetchCalls[0].body as any).html)).toContain("https://xpenglishvoca.vercel.app/verify-email?token=");
    expect(regRes.cookies.get(SESSION_COOKIE_NAME)?.value).toBeTruthy();

    // Login against same migrated row
    mockPrisma.profile.findFirst.mockResolvedValueOnce(savedProfile);
    const loginRes = await loginHandler(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.88.1.1" },
        body: JSON.stringify({
          emailOrUsername: "case_a@xpenglish.vn",
          password: "Password123!",
        }),
      })
    );
    const loginJson = await loginRes.json();
    const sessionCookie = loginRes.cookies.get(SESSION_COOKIE_NAME)?.value;
    console.log("[CASE A] LOGIN:", loginRes.status, JSON.stringify({ success: loginJson.success, message: loginJson.message, hasCookie: Boolean(sessionCookie) }));

    expect(loginRes.status).toBe(200);
    expect(loginJson.success).toBe(true);
    expect(sessionCookie).toBeTruthy();

    mockPrisma.profile.findUnique.mockResolvedValueOnce({ ...savedProfile, _count: { vocabularies: 0 } });
    const meRes = await meHandler(
      new NextRequest("https://xpenglishvoca.vercel.app/api/auth/me", {
        headers: { cookie: `${SESSION_COOKIE_NAME}=${sessionCookie}` },
      })
    );
    const meJson = await meRes.json();
    expect(meRes.status).toBe(200);
    expect(meJson.success).toBe(true);
    expect(meJson.data.email).toBe("case_a@xpenglish.vn");
  });

  it("(b) DB CHƯA có các cột Đợt 3 (P2022 / DriverAdapterError 42703): register, login, me & serializer vẫn trả 200", async () => {
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    process.env.RESEND_API_KEY = "re_test_valid_key";
    process.env.RESEND_FROM_EMAIL = "XP English <noreply@mail.xpenglish.example>";
    process.env.NEXT_PUBLIC_APP_URL = "https://xpenglishvoca.vercel.app";

    let legacySavedRow: any = null;
    mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => {
      if ("ageConfirmedAt" in data || "emailVerifiedAt" in data) {
        throw makePrisma7MissingDot3ColumnError("age_confirmed_at of relation profiles");
      }
      return data;
    });
    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => {
      legacySavedRow = {
        ...data,
        avatarUrl: null,
        isPremium: false,
        premiumTier: null,
        premiumStartedAt: null,
        premiumExpiresAt: null,
        doubleXpUntil: null,
        activeAvatarFrame: null,
        activeChatBubble: null,
      };
      return legacySavedRow;
    });

    const regRes = await registerHandler(
      new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.88.2.1" },
        body: JSON.stringify({
          fullName: "Legacy DB Learner",
          email: "case_b@xpenglish.vn",
          password: "Password123!",
          termsAccepted: true,
        }),
      })
    );
    const regJson = await regRes.json();
    console.log("[CASE B] REGISTER:", regRes.status, JSON.stringify({ success: regJson.success, message: regJson.message, verificationEmailSent: regJson.verificationEmailSent, verificationEmailPendingReason: regJson.verificationEmailPendingReason, ageConfirmedAt: regJson.user?.ageConfirmedAt, emailVerifiedAt: regJson.user?.emailVerifiedAt }));

    expect(regRes.status).toBe(200);
    expect(regJson.success).toBe(true);
    expect(regJson.verificationEmailSent).toBe(false);
    expect(regJson.canResendVerification).toBe(false);
    expect(regJson.verificationEmailPendingReason).toBe("legacy_schema");
    expect(regJson.user.ageConfirmedAt).toBeNull();
    expect(regJson.user.emailVerifiedAt).toBeNull();

    // Login against unmigrated DB (primary select fails with P2022, fallback select succeeds)
    mockPrisma.profile.findFirst.mockImplementationOnce(async ({ select }: any) => {
      if (select?.ageConfirmedAt || select?.emailVerifiedAt) {
        throw makePrisma7MissingDot3ColumnError("profiles.age_confirmed_at");
      }
      return null;
    });
    mockPrisma.profile.findFirst.mockResolvedValueOnce(legacySavedRow);

    const loginRes = await loginHandler(
      new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.88.2.1" },
        body: JSON.stringify({
          emailOrUsername: "case_b@xpenglish.vn",
          password: "Password123!",
        }),
      })
    );
    const loginJson = await loginRes.json();
    const sessionCookie = loginRes.cookies.get(SESSION_COOKIE_NAME)?.value;
    console.log("[CASE B] LOGIN:", loginRes.status, JSON.stringify({ success: loginJson.success, message: loginJson.message, secureCookieAttr: loginRes.cookies.get(SESSION_COOKIE_NAME)?.secure }));

    expect(loginRes.status).toBe(200);
    expect(loginJson.success).toBe(true);
    expect(sessionCookie).toBeTruthy();
    // HTTP localhost even with NODE_ENV=production & NEXT_PUBLIC_APP_URL=https://... must NOT set Secure cookie
    expect(loginRes.cookies.get(SESSION_COOKIE_NAME)?.secure).toBe(false);

    // /api/auth/me also falls back cleanly
    mockPrisma.profile.findUnique.mockImplementationOnce(async ({ select }: any) => {
      if (select?.ageConfirmedAt || select?.emailVerifiedAt) {
        throw makePrisma7MissingDot3ColumnError("profiles.email_verified_at");
      }
      return null;
    });
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      ...legacySavedRow,
      _count: { vocabularies: 0 },
    });

    const meRes = await meHandler(
      new NextRequest("http://localhost:3000/api/auth/me", {
        headers: { cookie: `${SESSION_COOKIE_NAME}=${sessionCookie}` },
      })
    );
    const meJson = await meRes.json();
    expect(meRes.status).toBe(200);
    expect(meJson.success).toBe(true);
    expect(meJson.data.emailVerifiedAt).toBeNull();

    // Direct serializer check for legacy row without Dot 3 fields
    const serialized = serializeProfileToAuthUser({
      id: "usr_legacy",
      email: "legacy@xp.vn",
      passwordHash: hashPassword("Secret123!"),
    });
    expect(serialized.ageConfirmedAt).toBeNull();
    expect(serialized.emailVerifiedAt).toBeNull();
  });

  it("(c) Thiếu RESEND_API_KEY / NEXT_PUBLIC_APP_URL (và khi Resend trả lỗi 500/network): register vẫn tạo tài khoản thành công (200), login vẫn thành công (200) và cho phép gửi lại sau", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    // Case c1: production missing RESEND_API_KEY + RESEND_FROM_EMAIL + NEXT_PUBLIC_APP_URL
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";
    delete process.env.RESEND_API_KEY;
    delete process.env.RESEND_FROM_EMAIL;
    delete process.env.NEXT_PUBLIC_APP_URL;

    let createdUserC1: any = null;
    mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => {
      createdUserC1 = { ...data, avatarUrl: null, isPremium: false, role: "USER" };
      return createdUserC1;
    });

    const regC1 = await registerHandler(
      new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.88.3.1" },
        body: JSON.stringify({
          fullName: "No Mailer Learner",
          email: "case_c1@xpenglish.vn",
          password: "Password123!",
          termsAccepted: true,
        }),
      })
    );
    const regC1Json = await regC1.json();
    console.log("[CASE C1 missing env prod] REGISTER:", regC1.status, JSON.stringify({ success: regC1Json.success, message: regC1Json.message, verificationEmailSent: regC1Json.verificationEmailSent, canResendVerification: regC1Json.canResendVerification, verificationEmailPendingReason: regC1Json.verificationEmailPendingReason }));

    expect(regC1.status).toBe(200);
    expect(regC1Json.success).toBe(true);
    expect(regC1Json.verificationEmailSent).toBe(false);
    expect(regC1Json.canResendVerification).toBe(true);
    expect(regC1Json.verificationEmailPendingReason).toBe("mail_unconfigured");
    expect(regC1.cookies.get(SESSION_COOKIE_NAME)?.value).toBeTruthy();
    expect(warnSpy).toHaveBeenCalled();

    // Case c1b: development missing env -> dev-log preview still returns 200
    (process.env as Record<string, string | undefined>).NODE_ENV = "development";
    mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => ({
      ...data,
      avatarUrl: null,
      isPremium: false,
      role: "USER",
    }));
    const regC1Dev = await registerHandler(
      new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.88.3.9" },
        body: JSON.stringify({
          fullName: "Dev No Mailer Learner",
          email: "case_c1_dev@xpenglish.vn",
          password: "Password123!",
          termsAccepted: true,
        }),
      })
    );
    const regC1DevJson = await regC1Dev.json();
    console.log("[CASE C1 missing env dev] REGISTER:", regC1Dev.status, JSON.stringify({ success: regC1DevJson.success, verificationEmailSent: regC1DevJson.verificationEmailSent }));
    expect(regC1Dev.status).toBe(200);
    expect(regC1DevJson.verificationEmailSent).toBe(true);
    (process.env as Record<string, string | undefined>).NODE_ENV = "production";

    mockPrisma.profile.findFirst.mockResolvedValueOnce(createdUserC1);
    const loginC1 = await loginHandler(
      new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.88.3.1" },
        body: JSON.stringify({
          emailOrUsername: "case_c1@xpenglish.vn",
          password: "Password123!",
        }),
      })
    );
    const loginC1Json = await loginC1.json();
    console.log("[CASE C1 missing env] LOGIN:", loginC1.status, JSON.stringify({ success: loginC1Json.success, message: loginC1Json.message }));
    expect(loginC1.status).toBe(200);

    // Case c2: mailer configured in prod, Resend returns HTTP 500 -> register STILL creates account & returns 200; resend later works when Resend recovers!
    process.env.RESEND_API_KEY = "re_test_valid_key";
    process.env.RESEND_FROM_EMAIL = "XP English <noreply@mail.xpenglish.example>";
    let attempt = 0;
    global.fetch = vi.fn(async () => {
      attempt++;
      if (attempt === 1) {
        return new Response("Resend outage", { status: 500 });
      }
      return new Response(JSON.stringify({ id: "resend_recovered" }), { status: 200 });
    }) as typeof fetch;

    let createdUserC2: any = null;
    mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => {
      createdUserC2 = { ...data, avatarUrl: null, isPremium: false, role: "USER" };
      return createdUserC2;
    });

    const regC2 = await registerHandler(
      new NextRequest("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.88.3.2" },
        body: JSON.stringify({
          fullName: "Mailer Outage Learner",
          email: "case_c2@xpenglish.vn",
          password: "Password123!",
          termsAccepted: true,
        }),
      })
    );
    const regC2Json = await regC2.json();
    const regC2Cookie = regC2.cookies.get(SESSION_COOKIE_NAME)?.value;
    console.log("[CASE C2 Resend 500] REGISTER:", regC2.status, JSON.stringify({ success: regC2Json.success, message: regC2Json.message, verificationEmailSent: regC2Json.verificationEmailSent, verificationEmailPendingReason: regC2Json.verificationEmailPendingReason }));

    expect(regC2.status).toBe(200);
    expect(regC2Json.success).toBe(true);
    expect(regC2Json.verificationEmailSent).toBe(false);
    expect(regC2Json.canResendVerification).toBe(true);
    expect(regC2Json.verificationEmailPendingReason).toBe("delivery_failed");
    expect(regC2Cookie).toBeTruthy();

    // User can resend verification email later once Resend recovers
    mockPrisma.profile.findUnique
      .mockResolvedValueOnce({ id: createdUserC2.id, passwordHash: createdUserC2.passwordHash }) // auth middleware
      .mockResolvedValueOnce({ ...createdUserC2, emailVerifiedAt: null });
    mockPrisma.profile.update.mockResolvedValueOnce({ id: createdUserC2.id });

    const resendLater = await resendVerificationHandler(
      new NextRequest("http://localhost:3000/api/auth/resend-verification", {
        method: "POST",
        headers: {
          cookie: `${SESSION_COOKIE_NAME}=${regC2Cookie}`,
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "x-forwarded-for": "10.88.3.2",
        },
      })
    );
    const resendLaterJson = await resendLater.json();
    console.log("[CASE C2 Resend later] RESEND:", resendLater.status, JSON.stringify(resendLaterJson));
    expect(resendLater.status).toBe(200);
    expect(resendLaterJson.success).toBe(true);
  });
});
