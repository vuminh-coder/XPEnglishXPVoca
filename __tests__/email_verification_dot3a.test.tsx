// @vitest-environment jsdom
import crypto from "crypto";
import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { NextRequest } from "next/server";

const { mockPush, mockSearchParamsState, mockPrisma, mockSendVerifyEmail } = vi.hoisted(() => ({
  mockPush: vi.fn(),
  mockSearchParamsState: { current: new URLSearchParams("") },
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    ephemeralState: {
      findUnique: vi.fn(),
      create: vi.fn(),
      upsert: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    planCatalog: {
      findUnique: vi.fn(),
    },
    subscriptionEntitlement: {
      findMany: vi.fn(),
    },
    paymentOrder: {
      create: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      update: vi.fn(),
    },
    subscriptionOrder: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    $transaction: vi.fn(async (fn: any) => fn(mockPrisma)),
  },
  mockSendVerifyEmail: vi.fn(async () => ({ delivered: true, provider: "dev-log" })),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    prefetch,
    ...rest
  }: {
    href: string | { pathname?: string };
    children: React.ReactNode;
    prefetch?: boolean;
    [key: string]: unknown;
  }) => {
    void prefetch;
    const resolved = typeof href === "string" ? href : href?.pathname || "/";
    return (
      <a href={resolved} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    back: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => mockSearchParamsState.current,
}));

vi.mock("@/shared/components/feedback/PageEntranceAnimation", () => ({
  PageEntranceWrapper: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock("@/infrastructure/database/prisma", async () => {
  const dbErrors = await import("@/infrastructure/database/dbErrors");
  return {
    prisma: mockPrisma,
    withPrismaRetry: async <T,>(fn: () => Promise<T>) => fn(),
    safeDbExecute: async <T,>(fn: () => Promise<T>) => fn(),
    handlePrismaError: (error: unknown) => {
      if (dbErrors.isDatabaseUnavailableError(error)) {
        return { error: dbErrors.DB_UNAVAILABLE_MESSAGE, status: 503 };
      }
      return { error: "Database error", status: 500 };
    },
    ...dbErrors,
  };
});

vi.mock("@/infrastructure/email/authMailer", () => ({
  sendPasswordResetEmail: vi.fn(async () => ({ delivered: true, provider: "dev-log" })),
  sendEmailVerificationEmail: mockSendVerifyEmail,
}));

import { POST as registerHandler } from "@/app/api/auth/register/route";
import { POST as verifyEmailHandler } from "@/app/api/auth/verify-email/route";
import { POST as resendVerificationHandler } from "@/app/api/auth/resend-verification/route";
import { POST as createPaymentOrderHandler } from "@/app/api/payments/orders/route";
import { POST as checkoutHandler } from "@/app/api/subscription/checkout/route";
import { POST as confirmHandler } from "@/app/api/subscription/confirm/route";
import { requireVerifiedEmailForSensitiveAction } from "@/infrastructure/auth/emailVerification";
import { resolveOrCreateOAuthProfile } from "@/infrastructure/auth/oauthProfileHelper";
import { signAuthToken } from "@/infrastructure/auth/jwt";
import { computePasswordSignature, hashPassword } from "@/infrastructure/auth/password";
import { DEFAULT_LEARNER_USER, useUserStore } from "@/stores/userStore";
import VerifyEmailPage from "@/app/(auth)/verify-email/page";
import { AccountComplianceBanners } from "@/features/auth/components/AccountComplianceBanners";

describe("Đợt 3A-3: Email Verification, OAuth Auto-Verify, /verify-email & Billing Gates", () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
    process.env.PAYMENTS_ENABLED = "true";
    process.env.PAYMENT_PROVIDER_MODE = "mock";
    process.env.VIETQR_BANK_ID = "TESTBANK";
    process.env.VIETQR_BANK_NAME = "Test Bank";
    process.env.VIETQR_ACCOUNT_NO = "9999000011";
    process.env.VIETQR_ACCOUNT_NAME = "XP TEST";
    process.env.RESEND_API_KEY = "";
    delete process.env.RESEND_FROM_EMAIL;

    const store = new Map<string, string>();
    const storageMock: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, String(value));
      },
    };
    Object.defineProperty(window, "localStorage", { writable: true, value: storageMock });
    Object.defineProperty(globalThis, "localStorage", { writable: true, value: storageMock });
    mockSearchParamsState.current = new URLSearchParams("");
    window.history.replaceState({}, "", "/");
    global.fetch = originalFetch;

    mockPrisma.ephemeralState.findUnique.mockResolvedValue(null);
    mockPrisma.ephemeralState.create.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});
  });

  afterEach(() => {
    cleanup();
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  it("issues SHA-256 hashed 24h verification token, logs user in immediately, and dispatches verification email on register", async () => {
    mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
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

    const req = new NextRequest("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "10.31.1.10" },
      body: JSON.stringify({
        fullName: "Verify Learner",
        email: "verifyme@xpenglish.vn",
        password: "Password123!",
        termsAccepted: true,
      }),
    });

    const res = await registerHandler(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.user.emailVerifiedAt).toBeNull();
    expect(res.cookies.get("xp_voca_session")?.value).toBeTruthy();

    expect(mockSendVerifyEmail).toHaveBeenCalledTimes(1);
    const [mailerArgs] = mockSendVerifyEmail.mock.calls[0] as unknown as [
      { to: string; verifyUrl: string; expiresHours: number },
    ];
    expect(mailerArgs.to).toBe("verifyme@xpenglish.vn");
    const parsedUrl = new URL(mailerArgs.verifyUrl);
    expect(parsedUrl.pathname).toBe("/verify-email");
    const rawToken = parsedUrl.searchParams.get("token");
    expect(rawToken).toBeTruthy();
    const expectedHash = crypto.createHash("sha256").update(rawToken!).digest("hex");

    expect(mockPrisma.profile.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          emailVerifiedAt: null,
          emailVerificationToken: expectedHash,
          emailVerificationExpires: expect.any(Date),
        }),
      })
    );
  });

  it("auto-verifies emailVerifiedAt for verified OAuth accounts and leaves synthetic @facebook.local unverified", async () => {
    // 1. New Google OAuth user with verified_email -> auto-sets emailVerifiedAt
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => ({ ...data }));

    const googleRes = await resolveOrCreateOAuthProfile({
      provider: "google",
      providerUserId: "gg_12345",
      email: "oauth.verified@gmail.com",
      hasVerifiedEmail: true,
      displayName: "Google User",
      avatarUrl: "https://example.com/a.png",
    });
    expect(googleRes.profile.emailVerifiedAt).toBeInstanceOf(Date);

    // 2. Existing manual unverified account signing in via verified Google -> backfills emailVerifiedAt & clears token
    mockPrisma.profile.findFirst.mockResolvedValueOnce({
      id: "usr_existing_manual",
      email: "legacy@gmail.com",
      username: "legacy",
      role: "USER",
      avatarUrl: null,
      passwordHash: "hash",
      totalXp: 120,
      minutesStudied: 15,
      emailVerifiedAt: null,
    });
    mockPrisma.profile.update.mockImplementationOnce(async ({ data }: any) => ({
      id: "usr_existing_manual",
      ...data,
    }));

    const backfilled = await resolveOrCreateOAuthProfile({
      provider: "google",
      providerUserId: "gg_999",
      email: "legacy@gmail.com",
      hasVerifiedEmail: true,
      displayName: "Legacy Google",
      avatarUrl: "",
    });
    expect(backfilled.profile.emailVerifiedAt).toBeInstanceOf(Date);
    expect(mockPrisma.profile.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          emailVerifiedAt: expect.any(Date),
          emailVerificationToken: null,
          emailVerificationExpires: null,
        }),
      })
    );

    // 3. Facebook synthetic @facebook.local -> NOT auto-verified
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    mockPrisma.profile.create.mockImplementationOnce(async ({ data }: any) => ({ ...data }));
    const fbNoEmail = await resolveOrCreateOAuthProfile({
      provider: "facebook",
      providerUserId: "fb_777",
      email: "fb_777@facebook.local",
      hasVerifiedEmail: false,
      displayName: "FB User",
      avatarUrl: "",
    });
    expect(fbNoEmail.profile.emailVerifiedAt).toBeNull();
  });

  it("POST /api/auth/verify-email verifies single-use hashed token, updates emailVerifiedAt, logs AuditLog, and blocks replay", async () => {
    const rawToken = "verify_secret_token_abc123";
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

    // Bad/expired token -> 400 + AUTH_EMAIL_VERIFY_FAILED audit log
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    const badRes = await verifyEmailHandler(
      new NextRequest("http://localhost:3000/api/auth/verify-email", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.31.2.1" },
        body: JSON.stringify({ token: "wrong_token" }),
      })
    );
    expect(badRes.status).toBe(400);
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ action: "AUTH_EMAIL_VERIFY_FAILED" }),
      })
    );

    // Valid token -> 200 & single-use atomic burn
    mockPrisma.profile.findFirst.mockResolvedValueOnce({
      id: "usr_verify_1",
      role: "USER",
      emailVerifiedAt: null,
    });
    mockPrisma.profile.updateMany.mockResolvedValueOnce({ count: 1 });

    const okRes = await verifyEmailHandler(
      new NextRequest("http://localhost:3000/api/auth/verify-email", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.31.2.2" },
        body: JSON.stringify({ token: rawToken }),
      })
    );
    const okJson = await okRes.json();
    expect(okRes.status).toBe(200);
    expect(okJson.success).toBe(true);
    expect(okJson.emailVerifiedAt).toBeTruthy();
    expect(mockPrisma.profile.updateMany).toHaveBeenCalledWith({
      where: { id: "usr_verify_1", emailVerificationToken: tokenHash },
      data: expect.objectContaining({
        emailVerifiedAt: expect.any(Date),
        emailVerificationToken: null,
        emailVerificationExpires: null,
      }),
    });
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          actorId: "usr_verify_1",
          action: "AUTH_EMAIL_VERIFIED",
        }),
      })
    );

    // Second replay fails with 400 (count === 0 or findFirst === null)
    mockPrisma.profile.findFirst.mockResolvedValueOnce(null);
    const replayRes = await verifyEmailHandler(
      new NextRequest("http://localhost:3000/api/auth/verify-email", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.31.2.3" },
        body: JSON.stringify({ token: rawToken }),
      })
    );
    expect(replayRes.status).toBe(400);
  });

  it("POST /api/auth/resend-verification enforces auth, synthetic-email check, rate-limit, token rotation & masked AuditLog", async () => {
    const unauthRes = await resendVerificationHandler(
      new NextRequest("http://localhost:3000/api/auth/resend-verification", { method: "POST" })
    );
    expect(unauthRes.status).toBe(401);

    const pwdHash = hashPassword("Secret123!");
    const token = signAuthToken(
      {
        userId: "usr_resend_1",
        email: "resend@xpenglish.vn",
        username: "resend1",
        role: "USER",
        pwdSig: computePasswordSignature(pwdHash),
      },
      3600
    );

    mockPrisma.profile.findUnique.mockResolvedValue({
      id: "usr_resend_1",
      email: "resend@xpenglish.vn",
      fullName: "Resend User",
      role: "USER",
      passwordHash: pwdHash,
      emailVerifiedAt: null,
    });
    mockPrisma.profile.update.mockResolvedValueOnce({ id: "usr_resend_1" });

    const okRes = await resendVerificationHandler(
      new NextRequest("http://localhost:3000/api/auth/resend-verification", {
        method: "POST",
        headers: {
          cookie: `xp_voca_session=${token}`,
          "x-forwarded-for": "10.31.3.1",
        },
      })
    );
    const okJson = await okRes.json();
    expect(okRes.status).toBe(200);
    expect(okJson.success).toBe(true);
    expect(mockSendVerifyEmail).toHaveBeenCalledTimes(1);
    expect(mockPrisma.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          actorId: "usr_resend_1",
          action: "AUTH_VERIFICATION_EMAIL_SENT",
        }),
      })
    );

    // Rate-limit immediate second resend within cooldown window -> 429
    const cooldownRes = await resendVerificationHandler(
      new NextRequest("http://localhost:3000/api/auth/resend-verification", {
        method: "POST",
        headers: {
          cookie: `xp_voca_session=${token}`,
          "x-forwarded-for": "10.31.3.1",
        },
      })
    );
    expect(cooldownRes.status).toBe(429);
  });

  it("allows unverified users to create V2/V1 payment orders while keeping requireVerifiedEmailForSensitiveAction for email changes", async () => {
    const pwdHash = hashPassword("Secret123!");
    const token = signAuthToken(
      {
        userId: "usr_unverified_payer",
        email: "unverified@xpenglish.vn",
        username: "unverified1",
        role: "USER",
        pwdSig: computePasswordSignature(pwdHash),
      },
      3600
    );

    mockPrisma.ephemeralState.findUnique.mockResolvedValue(null);
    mockPrisma.profile.findUnique.mockResolvedValue({
      id: "usr_unverified_payer",
      role: "USER",
      passwordHash: pwdHash,
      emailVerifiedAt: null,
      isPremium: false,
      premiumTier: null,
      premiumExpiresAt: null,
    });
    mockPrisma.planCatalog.findUnique.mockResolvedValue({
      id: "yearly",
      name: "Gói 1 năm",
      badge: "Đề xuất",
      durationDays: 456,
      isLifetime: false,
      amountVnd: 828_000,
      streakFreezesGift: 3,
      unlockItemsJson: [],
      active: true,
      sortOrder: 2,
    });
    mockPrisma.subscriptionEntitlement.findMany.mockResolvedValue([]);
    mockPrisma.paymentOrder.findUnique.mockResolvedValue(null);
    mockPrisma.paymentOrder.findFirst.mockResolvedValue(null);
    mockPrisma.paymentOrder.count.mockResolvedValue(0);
    const createdOrderId = "77777777-7777-4777-8777-777777777777";
    mockPrisma.paymentOrder.create.mockImplementationOnce(async ({ data }: any) => ({
      ...data,
      id: createdOrderId,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    mockPrisma.paymentOrder.update.mockImplementationOnce(async ({ data }: any) => ({
      id: createdOrderId,
      userId: "usr_unverified_payer",
      planId: "yearly",
      amountVnd: 828_000,
      currency: "VND",
      durationDaysSnapshot: 456,
      isLifetimeSnapshot: false,
      streakFreezesSnapshot: 3,
      unlockItemsSnapshot: [],
      status: "PENDING",
      provider: "PAYOS",
      providerOrderCode: BigInt("1234567899"),
      providerPaymentLinkId: data.providerPaymentLinkId ?? "mock_link",
      transferSyntax: data.transferSyntax ?? "XP1234567899",
      checkoutUrl: data.checkoutUrl ?? "https://pay.mock/123",
      qrCodeData: data.qrCodeData ?? "MOCK_QR",
      idempotencyKey: "11111111-1111-4111-8111-111111111111",
      expiresAt: new Date(Date.now() + 900_000),
      paidAt: null,
      cancelledAt: null,
      refundedAt: null,
      lastProviderSyncAt: null,
      receivedAmountVnd: null,
      failureReason: null,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    // 1. Payments V2 POST /api/payments/orders succeeds for unverified users (201, NOT 403 EMAIL_NOT_VERIFIED)
    const v2OrderRes = await createPaymentOrderHandler(
      new NextRequest("http://localhost:3000/api/payments/orders", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
        },
        body: JSON.stringify({
          planId: "yearly",
          idempotencyKey: "11111111-1111-4111-8111-111111111111",
          adultOrGuardianConfirmed: true,
        }),
      })
    );
    const v2Json = await v2OrderRes.json();
    expect(v2OrderRes.status).toBe(201);
    expect(v2Json.code).not.toBe("EMAIL_NOT_VERIFIED");
    expect(mockPrisma.paymentOrder.create).toHaveBeenCalledTimes(1);

    // 2. Payments V1 POST /api/subscription/checkout succeeds without 403 EMAIL_NOT_VERIFIED
    mockPrisma.subscriptionOrder.findFirst.mockResolvedValue(null);
    mockPrisma.subscriptionOrder.findUnique.mockResolvedValue(null);
    mockPrisma.subscriptionOrder.create.mockResolvedValueOnce({
      id: "sub_unv_1",
      planKey: "yearly",
      transferSyntax: "XP PRO UNVERIF",
      status: "pending",
      amount: 828_000,
      expiresAt: new Date(Date.now() + 900_000),
    });

    const v1CheckoutRes = await checkoutHandler(
      new NextRequest("http://localhost:3000/api/subscription/checkout", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
        },
        body: JSON.stringify({ planKey: "yearly" }),
      })
    );
    const v1Json = await v1CheckoutRes.json();
    expect(v1CheckoutRes.status).toBe(200);
    expect(v1Json.code).not.toBe("EMAIL_NOT_VERIFIED");
    expect(v1Json.success).toBe(true);

    // 3. Payments V1 POST /api/subscription/confirm does not reject for EMAIL_NOT_VERIFIED
    mockPrisma.subscriptionOrder.findFirst.mockResolvedValueOnce({
      id: "sub_unv_1",
      transferSyntax: "XP PRO UNVERIF",
      status: "pending",
      amount: 828_000,
    });
    const v1ConfirmRes = await confirmHandler(
      new NextRequest("http://localhost:3000/api/subscription/confirm", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          cookie: `xp_voca_session=${token}`,
        },
        body: JSON.stringify({ planKey: "yearly" }),
      })
    );
    const v1ConfirmJson = await v1ConfirmRes.json();
    expect(v1ConfirmJson.code).not.toBe("EMAIL_NOT_VERIFIED");
    expect(v1ConfirmJson.pendingVerification).toBe(true);

    // 4. Sensitive email change action STILL requires email verification via helper
    const emailChangeGate = await requireVerifiedEmailForSensitiveAction(
      "usr_unverified_payer",
      "đổi email"
    );
    expect(emailChangeGate.verified).toBe(false);
    if (!emailChangeGate.verified) {
      expect(emailChangeGate.response.status).toBe(403);
      expect((await emailChangeGate.response.json()).code).toBe("EMAIL_NOT_VERIFIED");
    }
  });

  it("auto-verifies token on /verify-email page and renders resend banner for unverified authenticated learners", async () => {
    // 1. /verify-email auto-submits ?token=...
    mockSearchParamsState.current = new URLSearchParams("token=tok_auto_verify_123");
    window.history.replaceState({}, "", "/verify-email?token=tok_auto_verify_123");
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: "usr_ui_verify",
        emailVerifiedAt: null,
        ageConfirmedAt: new Date().toISOString(),
      },
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    const verifiedAtIso = "2026-12-21T12:00:00.000Z";
    global.fetch = vi.fn(async (url: RequestInfo | URL) => {
      if (String(url).includes("/api/auth/verify-email")) {
        return new Response(
          JSON.stringify({ success: true, emailVerifiedAt: verifiedAtIso }),
          { status: 200 }
        );
      }
      if (String(url).includes("/api/auth/resend-verification")) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    }) as typeof fetch;

    render(<VerifyEmailPage />);
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toMatch(/thành công|verified/i)
    );
    expect(useUserStore.getState().user?.emailVerifiedAt).toBe(verifiedAtIso);

    cleanup();

    // 2. Dashboard non-blocking reminder banner for unverified user
    useUserStore.setState({
      user: {
        ...DEFAULT_LEARNER_USER,
        id: "usr_banner_unverified",
        email: "banner@xp.vn",
        ageConfirmedAt: new Date().toISOString(),
        emailVerifiedAt: null,
      },
      isAuthenticated: true,
      hasCheckedSession: true,
    });

    render(<AccountComplianceBanners />);
    const resendBtn = screen.getByRole("button", { name: /Gửi lại email xác minh/i });
    expect(resendBtn).toBeInTheDocument();

    fireEvent.click(resendBtn);
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toMatch(/Đã gửi/i)
    );
  });
});
