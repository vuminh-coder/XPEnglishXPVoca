import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { signAuthToken, verifyAuthToken, getJwtSecret } from "@/infrastructure/auth/jwt";
import { verifyEdgeAuthToken } from "@/infrastructure/auth/edgeJwt";
import { getDevFallbackJwtSecret } from "@/infrastructure/auth/devSecret";
import { isSecureCookieRequest } from "@/infrastructure/auth/sessionHelpers";
import { POST as postLogout } from "@/app/api/auth/logout/route";
import {
  hashPassword,
  comparePassword,
  computePasswordSignature,
} from "@/infrastructure/auth/password";
import {
  sanitizeInput,
  sanitizeDisplayName,
  sanitizeRedirectPath,
  getTrustedClientIp,
  isValidEmail,
  validatePasswordPolicy,
  MAX_PASSWORD_LENGTH,
} from "@/infrastructure/security/validation";
import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";

describe("Tier 1: Auth Crypto, Dev Fallback Parity, Validation & Open-Redirect Hardening", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("JWT Secret Parity (Edge Proxy <-> Node API) & Production Fail-Closed", () => {
    it("matches Edge verifyEdgeAuthToken and Node signAuthToken when JWT_SECRET is unset in non-production", async () => {
      delete process.env.JWT_SECRET;
      vi.stubEnv("NODE_ENV", "development");

      const devSecret = getDevFallbackJwtSecret();
      expect(getJwtSecret()).toBe(devSecret);

      const token = signAuthToken(
        {
          userId: "usr_edge_parity_1",
          email: "parity@xpenglish.vn",
          username: "parity_user",
          role: "USER",
          pwdSig: "abcd1234ef567890",
        },
        7
      );

      const edgePayload = await verifyEdgeAuthToken(token);
      expect(edgePayload).not.toBeNull();
      expect(edgePayload?.userId).toBe("usr_edge_parity_1");
      expect(edgePayload?.role).toBe("USER");
      expect(edgePayload?.pwdSig).toBe("abcd1234ef567890");
    });

    it("fails closed in production when JWT_SECRET is missing across both Node and Edge verifiers", async () => {
      const devToken = signAuthToken({ userId: "usr_1" }, 1);

      delete process.env.JWT_SECRET;
      vi.stubEnv("NODE_ENV", "production");

      expect(() => getJwtSecret()).toThrow(/CRITICAL SECURITY ERROR/);
      expect(verifyAuthToken(devToken)).toBeNull();
      await expect(verifyEdgeAuthToken(devToken)).resolves.toBeNull();
    });
  });

  describe("Password Policy, Password Signature & DoS Guard", () => {
    it("rejects empty, whitespace-only, under-6, and over-128 character passwords", () => {
      expect(validatePasswordPolicy("").valid).toBe(false);
      expect(validatePasswordPolicy("      ").valid).toBe(false);
      expect(validatePasswordPolicy("12345").valid).toBe(false);
      expect(validatePasswordPolicy("a".repeat(MAX_PASSWORD_LENGTH + 1)).valid).toBe(false);
      expect(validatePasswordPolicy("a".repeat(MAX_PASSWORD_LENGTH)).valid).toBe(true);
      expect(validatePasswordPolicy("ValidPass123!").valid).toBe(true);
    });

    it("guards comparePassword immediately against >128 char DoS payloads", () => {
      const hash = hashPassword("Secret123!");
      const huge = "A".repeat(MAX_PASSWORD_LENGTH + 50);
      expect(comparePassword(huge, hash)).toBe(false);
      expect(comparePassword("Secret123!", hash)).toBe(true);
    });

    it("computes deterministic pwdSig that rotates whenever passwordHash changes", () => {
      expect(computePasswordSignature(null)).toBe("none");
      expect(computePasswordSignature(undefined)).toBe("none");

      const h1 = hashPassword("PasswordOne!");
      const h2 = hashPassword("PasswordTwo!");
      expect(computePasswordSignature(h1)).toHaveLength(16);
      expect(computePasswordSignature(h1)).not.toBe(computePasswordSignature(h2));
    });
  });

  describe("Display Name Sanitization & Redirect Path Hardening", () => {
    it("preserves apostrophes in display names while stripping XSS markup", () => {
      expect(sanitizeDisplayName("  D'Arcy   O'Connor <script>alert(1)</script> ")).toBe(
        "D'Arcy O'Connor scriptalert(1)/script"
      );
      expect(sanitizeInput('<img onerror="alert(1)">')).not.toContain("onerror=");
    });

    it("allows safe internal redirect paths and blocks external/backslash/control open redirects", () => {
      expect(sanitizeRedirectPath("/study/dictation?id=42#top")).toBe("/study/dictation?id=42#top");
      expect(sanitizeRedirectPath("/settings")).toBe("/settings");

      // Open redirect attack vectors -> fallback
      expect(sanitizeRedirectPath("https://evil.com")).toBe("/dashboard");
      expect(sanitizeRedirectPath("//evil.com/login")).toBe("/dashboard");
      expect(sanitizeRedirectPath("/\\evil.com")).toBe("/dashboard");
      expect(sanitizeRedirectPath("/%5cevil.com")).toBe("/dashboard");
      expect(sanitizeRedirectPath("/%5C/evil.com")).toBe("/dashboard");
      expect(sanitizeRedirectPath("/\nevil.com")).toBe("/dashboard");
      expect(sanitizeRedirectPath("javascript:alert(1)")).toBe("/dashboard");
      expect(sanitizeRedirectPath("", "/onboarding")).toBe("/onboarding");
    });

    it("gates x-forwarded-for / x-real-ip behind TRUST_PROXY in production", () => {
      const spoofedReq = new Request("https://xpenglish.com/api/auth/login", {
        headers: {
          "x-forwarded-for": "9.9.9.9",
          "x-real-ip": "8.8.8.8",
        },
      });

      vi.stubEnv("NODE_ENV", "production");
      delete process.env.TRUST_PROXY;
      expect(getTrustedClientIp(spoofedReq)).toBe("127.0.0.1");

      process.env.TRUST_PROXY = "true";
      expect(getTrustedClientIp(spoofedReq)).toBe("8.8.8.8");

      const vercelReq = new Request("https://xpenglish.com/api/auth/login", {
        headers: {
          "x-vercel-forwarded-for": "203.0.113.55",
          "x-forwarded-for": "9.9.9.9",
        },
      });
      delete process.env.TRUST_PROXY;
      expect(getTrustedClientIp(vercelReq)).toBe("203.0.113.55");
    });

    it("supports peek and reset on memoryRateLimiter cleanly", () => {
      const key = `test_peek_${Date.now()}`;
      expect(memoryRateLimiter.peek(key, 2).allowed).toBe(true);
      memoryRateLimiter.check(key, 2, 60_000);
      memoryRateLimiter.check(key, 2, 60_000);
      expect(memoryRateLimiter.peek(key, 2).allowed).toBe(false);
      memoryRateLimiter.reset(key);
      expect(memoryRateLimiter.peek(key, 2).allowed).toBe(true);
      expect(isValidEmail("learner@xpenglish.vn")).toBe(true);
    });

    it("prevents x-forwarded-proto: http from downgrading Secure cookies in production and sets full flags on logout local-user-id", async () => {
      vi.stubEnv("NODE_ENV", "production");
      const downgradeReq = new Request("https://xpenglishvoca.vercel.app/api/auth/login", {
        headers: {
          host: "xpenglishvoca.vercel.app",
          "x-forwarded-proto": "http",
        },
      });
      expect(isSecureCookieRequest(downgradeReq)).toBe(true);

      const localhostReq = new Request("http://localhost:3000/api/auth/login", {
        headers: { host: "localhost:3000" },
      });
      expect(isSecureCookieRequest(localhostReq)).toBe(false);

      const logoutRes = await postLogout(
        new Request("https://xpenglishvoca.vercel.app/api/auth/logout", {
          method: "POST",
          headers: {
            host: "xpenglishvoca.vercel.app",
            "x-forwarded-proto": "http",
          },
        }) as any
      );
      const localCookie = logoutRes.cookies.get("local-user-id");
      expect(localCookie?.httpOnly).toBe(true);
      expect(localCookie?.sameSite).toBe("lax");
      expect(localCookie?.secure).toBe(true);
    });
  });
});
