import { describe, expect, it } from "vitest";
import { verifySameOriginCsrf } from "@/features/payments/server/security";

describe("CSRF verifySameOriginCsrf — Strict Origin, ALLOWED_ORIGINS & Vercel Preview Guard", () => {
  it("hỗ trợ nhiều origin hợp lệ qua ALLOWED_ORIGINS (www và non-www), chỉ chấp nhận https trừ loopback ở dev", () => {
    const prodEnv = {
      NODE_ENV: "production",
      NEXT_PUBLIC_APP_URL: "https://xpenglish.vn",
      ALLOWED_ORIGINS:
        "https://xpenglish.vn, https://www.xpenglish.vn, http://insecure.xpenglish.vn, http://localhost:3000",
    };

    // Non-www và www HTTPS đều hợp lệ
    expect(
      verifySameOriginCsrf(
        new Request("https://xpenglish.vn/api/payments/orders", {
          method: "POST",
          headers: { host: "xpenglish.vn", origin: "https://xpenglish.vn" },
        }),
        prodEnv
      )
    ).toBe(true);

    expect(
      verifySameOriginCsrf(
        new Request("https://www.xpenglish.vn/api/payments/orders", {
          method: "POST",
          headers: { host: "www.xpenglish.vn", origin: "https://www.xpenglish.vn" },
        }),
        prodEnv
      )
    ).toBe(true);

    // HTTP không phải https và cả HTTP loopback đặt trong ALLOWED_ORIGINS đều bị từ chối ở production
    expect(
      verifySameOriginCsrf(
        new Request("http://insecure.xpenglish.vn/api/payments/orders", {
          method: "POST",
          headers: { host: "insecure.xpenglish.vn", origin: "http://insecure.xpenglish.vn" },
        }),
        prodEnv
      )
    ).toBe(false);

    expect(
      verifySameOriginCsrf(
        new Request("http://localhost:3000/api/payments/orders", {
          method: "POST",
          headers: { host: "localhost:3000", origin: "http://localhost:3000" },
        }),
        prodEnv
      )
    ).toBe(false);

    // Origin lạ / subdomain không khai báo bị từ chối
    for (const badOrigin of [
      "https://api.xpenglish.vn",
      "https://evil.example",
      "https://www.xpenglish.vn.evil.com",
    ]) {
      expect(
        verifySameOriginCsrf(
          new Request("https://xpenglish.vn/api/payments/orders", {
            method: "POST",
            headers: { host: "xpenglish.vn", origin: badOrigin },
          }),
          prodEnv
        )
      ).toBe(false);
    }

    // Ở development: ALLOWED_ORIGINS chấp nhận http:// cho loopback, vẫn từ chối http:// domain thường
    const devEnv = {
      NODE_ENV: "development",
      ALLOWED_ORIGINS: "https://staging.xpenglish.vn, http://localhost:3001, http://insecure.xpenglish.vn",
    };
    expect(
      verifySameOriginCsrf(
        new Request("http://localhost:3001/api/payments/orders", {
          method: "POST",
          headers: { host: "localhost:3001", origin: "http://localhost:3001" },
        }),
        devEnv
      )
    ).toBe(true);
    expect(
      verifySameOriginCsrf(
        new Request("http://insecure.xpenglish.vn/api/payments/orders", {
          method: "POST",
          headers: { host: "insecure.xpenglish.vn", origin: "http://insecure.xpenglish.vn" },
        }),
        devEnv
      )
    ).toBe(false);
  });

  it("cho phép origin của VERCEL_URL khi chạy VERCEL_ENV=preview và chặn origin lạ", () => {
    const previewEnv = {
      NODE_ENV: "production",
      VERCEL_ENV: "preview",
      NEXT_PUBLIC_APP_URL: "https://xpenglishvoca.vercel.app",
      VERCEL_URL: "xp-voca-git-fix-auth-team.vercel.app",
    };

    // Preview URL khớp VERCEL_URL -> cho phép
    expect(
      verifySameOriginCsrf(
        new Request("https://xp-voca-git-fix-auth-team.vercel.app/api/auth/resend-verification", {
          method: "POST",
          headers: {
            host: "xp-voca-git-fix-auth-team.vercel.app",
            origin: "https://xp-voca-git-fix-auth-team.vercel.app",
          },
        }),
        previewEnv
      )
    ).toBe(true);

    // Production canonical URL cũng vẫn hợp lệ
    expect(
      verifySameOriginCsrf(
        new Request("https://xpenglishvoca.vercel.app/api/auth/resend-verification", {
          method: "POST",
          headers: {
            host: "xpenglishvoca.vercel.app",
            origin: "https://xpenglishvoca.vercel.app",
          },
        }),
        previewEnv
      )
    ).toBe(true);

    // Preview lạ hoặc origin lạ -> từ chối
    expect(
      verifySameOriginCsrf(
        new Request("https://xp-voca-git-fix-auth-team.vercel.app/api/auth/resend-verification", {
          method: "POST",
          headers: {
            host: "xp-voca-git-fix-auth-team.vercel.app",
            origin: "https://other-untrusted-preview.vercel.app",
          },
        }),
        previewEnv
      )
    ).toBe(false);
  });

  it("khi NEXT_PUBLIC_APP_URL đã đặt (không phải preview, không có ALLOWED_ORIGINS), chỉ cho phép đúng origin đó và từ chối cả loopback/VERCEL_URL/origin lạ", () => {
    const env = {
      NODE_ENV: "production",
      NEXT_PUBLIC_APP_URL: "https://xpenglishvoca.vercel.app",
      APP_BASE_URL: "https://backup.xpenglishvoca.vercel.app",
      VERCEL_URL: "preview-123.vercel.app",
      VERCEL_BRANCH_URL: "branch-123.vercel.app",
    };

    const exactOk = new Request("https://xpenglishvoca.vercel.app/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "xpenglishvoca.vercel.app",
        origin: "https://xpenglishvoca.vercel.app",
      },
    });
    expect(verifySameOriginCsrf(exactOk, env)).toBe(true);

    const loopbackBlocked = new Request("http://localhost:3000/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
    });
    expect(verifySameOriginCsrf(loopbackBlocked, env)).toBe(false);

    const vercelPreviewBlocked = new Request("https://preview-123.vercel.app/api/payments/orders", {
      method: "POST",
      headers: {
        host: "preview-123.vercel.app",
        origin: "https://preview-123.vercel.app",
      },
    });
    expect(verifySameOriginCsrf(vercelPreviewBlocked, env)).toBe(false);

    for (const badOrigin of [
      "https://evil.example",
      "https://xpenglishvoca.vercel.app.evil.com",
      "http://xpenglishvoca.vercel.app",
      "null",
    ]) {
      const req = new Request("https://xpenglishvoca.vercel.app/api/payments/orders", {
        method: "POST",
        headers: {
          host: "xpenglishvoca.vercel.app",
          origin: badOrigin,
        },
      });
      expect(verifySameOriginCsrf(req, env)).toBe(false);
    }

    const badReferer = new Request("https://xpenglishvoca.vercel.app/api/payments/orders", {
      method: "POST",
      headers: {
        host: "xpenglishvoca.vercel.app",
        referer: "https://evil.example/checkout",
      },
    });
    expect(verifySameOriginCsrf(badReferer, env)).toBe(false);
  });

  it("ở production không đặt NEXT_PUBLIC_APP_URL/ALLOWED_ORIGINS: chỉ cho phép loopback khi chính Host của request là loopback", () => {
    const env = {
      NODE_ENV: "production",
    };

    const validLocalhost = new Request("http://localhost:3000/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
    });
    expect(verifySameOriginCsrf(validLocalhost, env)).toBe(true);

    const validIpv4Loopback = new Request("http://127.0.0.1:3000/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "127.0.0.1:3000",
        origin: "http://127.0.0.1:3000",
      },
    });
    expect(verifySameOriginCsrf(validIpv4Loopback, env)).toBe(true);

    const nonLoopbackHost = new Request("http://localhost:3000/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "xpenglishvoca.vercel.app",
        origin: "http://localhost:3000",
      },
    });
    expect(verifySameOriginCsrf(nonLoopbackHost, env)).toBe(false);

    const forwardedNonLoopbackHost = new Request(
      "http://localhost:3000/api/auth/resend-verification",
      {
        method: "POST",
        headers: {
          host: "localhost:3000",
          "x-forwarded-host": "xpenglishvoca.vercel.app",
          origin: "http://localhost:3000",
        },
      }
    );
    expect(verifySameOriginCsrf(forwardedNonLoopbackHost, env)).toBe(false);

    const missingHostHeader = new Request("http://localhost:3000/api/auth/resend-verification", {
      method: "POST",
      headers: {
        origin: "http://localhost:3000",
      },
    });
    expect(verifySameOriginCsrf(missingHostHeader, env)).toBe(false);

    const foreignToLoopback = new Request("http://localhost:3000/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "https://evil.example",
      },
    });
    expect(verifySameOriginCsrf(foreignToLoopback, env)).toBe(false);

    const crossSiteSecFetch = new Request("http://localhost:3000/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "sec-fetch-site": "cross-site",
      },
    });
    expect(verifySameOriginCsrf(crossSiteSecFetch, env)).toBe(false);
  });
});
