import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    profile: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
}));

import {
  getPublicPrivacyEmail,
  getPublicSupportEmail,
  getResendFromEmail,
} from "@/infrastructure/config/contactConfig";
import {
  getAuthMailAlertSnapshot,
  getAuthMailFailureCount,
  maskEmailForLog,
  resetAuthMailMetrics,
} from "@/infrastructure/email/authMailMetrics";
import { sendPasswordResetEmail } from "@/infrastructure/email/authMailer";
import { POST as forgotPasswordPOST } from "@/app/api/auth/forgot-password/route";
import TermsPage from "@/app/terms/page";
import PrivacyPolicyPage from "@/app/privacy/page";

describe("Items 7 & 8 — Contact Config, Resend Fail-Closed & Password Reset Alerting", () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
    resetAuthMailMetrics();
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env = originalEnv;
    global.fetch = originalFetch;
  });

  it("8. contactConfig reads env strictly and has zero blind fallbacks to xpenglish.com / xpenglish.app", () => {
    delete process.env.SUPPORT_EMAIL;
    delete process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
    delete process.env.PRIVACY_EMAIL;
    delete process.env.NEXT_PUBLIC_PRIVACY_EMAIL;
    delete process.env.RESEND_FROM_EMAIL;

    expect(getPublicSupportEmail()).toBeNull();
    expect(getPublicPrivacyEmail()).toBeNull();
    expect(getResendFromEmail()).toBeNull();

    process.env.NEXT_PUBLIC_SUPPORT_EMAIL = "  help@verified.example  ";
    process.env.PRIVACY_EMAIL = "  privacy@verified.example ";
    process.env.RESEND_FROM_EMAIL = "XP English <noreply@mail.verified.example>";

    expect(getPublicSupportEmail()).toBe("help@verified.example");
    expect(getPublicPrivacyEmail()).toBe("privacy@verified.example");
    expect(getResendFromEmail()).toBe("XP English <noreply@mail.verified.example>");
  });

  it("7c. production forgot-password returns 503 whenever RESEND_API_KEY or RESEND_FROM_EMAIL is missing (never falls back to @xpenglish.app)", async () => {
    vi.stubEnv("NODE_ENV", "production");

    // Case 1: missing RESEND_API_KEY
    delete process.env.RESEND_API_KEY;
    process.env.RESEND_FROM_EMAIL = "XP English <noreply@mail.example.com>";
    const resMissingKey = await forgotPasswordPOST(
      new NextRequest("http://localhost/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.20.1.1" },
        body: JSON.stringify({ email: "user@example.com" }),
      })
    );
    expect(resMissingKey.status).toBe(503);

    // Case 2: RESEND_API_KEY present, missing RESEND_FROM_EMAIL
    process.env.RESEND_API_KEY = "re_test_key_valid";
    delete process.env.RESEND_FROM_EMAIL;
    const resMissingFrom = await forgotPasswordPOST(
      new NextRequest("http://localhost/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.20.1.2" },
        body: JSON.stringify({ email: "user@example.com" }),
      })
    );
    expect(resMissingFrom.status).toBe(503);
    expect(mockPrisma.profile.findUnique).not.toHaveBeenCalled();

    // Direct call to authMailer without RESEND_FROM_EMAIL must NOT dispatch or use @xpenglish.app
    const fetchSpy = vi.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;
    const directRes = await sendPasswordResetEmail({
      to: "user@example.com",
      resetUrl: "https://example.com/forgot-password?token=abc",
      expiresMinutes: 60,
    });
    expect(directRes.delivered).toBe(false);
    expect(directRes.provider).toBe("unconfigured");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("7a & 7b. keeps uniform 200 payload for existing/missing emails and logs masked alert + increments counter on Resend failure", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.RESEND_API_KEY = "re_test_key_valid";
    process.env.RESEND_FROM_EMAIL = "XP English <noreply@mail.example.com>";

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchSpy = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "Domain not verified" }), { status: 403 })
    );
    global.fetch = fetchSpy as unknown as typeof fetch;

    // 7a. Non-existent email -> 200 uniform response, no failure metric
    mockPrisma.profile.findUnique.mockResolvedValueOnce(null);
    const missingRes = await forgotPasswordPOST(
      new NextRequest("http://localhost/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.20.2.1" },
        body: JSON.stringify({ email: "nobody@example.com" }),
      })
    );
    const missingJson = await missingRes.json();
    expect(missingRes.status).toBe(200);
    expect(getAuthMailFailureCount()).toBe(0);

    // 7b. Existing email where Resend rejects with 403 -> still 200 identical payload, masked log + alert counter++
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "usr_alice",
      fullName: "Alice",
    });
    mockPrisma.profile.update.mockResolvedValueOnce({ id: "usr_alice" });

    const secretRecipient = "alice.secret@example.com";
    const failedDeliveryRes = await forgotPasswordPOST(
      new NextRequest("http://localhost/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.20.2.2" },
        body: JSON.stringify({ email: secretRecipient }),
      })
    );
    const failedJson = await failedDeliveryRes.json();

    expect(failedDeliveryRes.status).toBe(200);
    expect(failedJson).toEqual(missingJson);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const sentBody = JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body));
    expect(sentBody.from).toBe("XP English <noreply@mail.example.com>");

    expect(getAuthMailFailureCount()).toBe(1);
    expect(getAuthMailAlertSnapshot().lastReason).toBe("resend_http_error");

    const allErrorLogs = errorSpy.mock.calls.flatMap((c) => c.map((part) => JSON.stringify(part))).join(" ");
    expect(allErrorLogs).toContain("[AuthMailer Alert]");
    expect(allErrorLogs).toContain("a***@example.com");
    expect(allErrorLogs).not.toContain(secretRecipient);

    // Also test network throw path increments alert counter cleanly
    fetchSpy.mockRejectedValueOnce(new Error("ECONNRESET"));
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "usr_bob",
      fullName: "Bob",
    });
    mockPrisma.profile.update.mockResolvedValueOnce({ id: "usr_bob" });

    const netErrRes = await forgotPasswordPOST(
      new NextRequest("http://localhost/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "10.20.2.3" },
        body: JSON.stringify({ email: "bob.private@example.com" }),
      })
    );
    expect(netErrRes.status).toBe(200);
    expect(getAuthMailFailureCount()).toBe(2);
    expect(maskEmailForLog("z@domain.vn")).toBe("***@domain.vn");
  });

  it("8. /terms and /privacy render configured env emails and avoid unowned defaults when unset", () => {
    delete process.env.SUPPORT_EMAIL;
    delete process.env.NEXT_PUBLIC_SUPPORT_EMAIL;
    delete process.env.PRIVACY_EMAIL;
    delete process.env.NEXT_PUBLIC_PRIVACY_EMAIL;

    const termsHtmlUnset = renderToStaticMarkup(React.createElement(TermsPage));
    const privacyHtmlUnset = renderToStaticMarkup(React.createElement(PrivacyPolicyPage));
    expect(termsHtmlUnset).not.toContain("xpenglish.com");
    expect(privacyHtmlUnset).not.toContain("xpenglish.com");

    process.env.SUPPORT_EMAIL = "support@custom-domain.example";
    process.env.PRIVACY_EMAIL = "privacy@custom-domain.example";

    const termsHtmlSet = renderToStaticMarkup(React.createElement(TermsPage));
    const privacyHtmlSet = renderToStaticMarkup(React.createElement(PrivacyPolicyPage));
    expect(termsHtmlSet).toContain("mailto:support@custom-domain.example");
    expect(privacyHtmlSet).toContain("mailto:privacy@custom-domain.example");
  });
});
