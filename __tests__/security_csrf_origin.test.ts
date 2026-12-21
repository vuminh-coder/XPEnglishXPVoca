import { describe, expect, it } from "vitest";
import { verifySameOriginCsrf } from "@/features/payments/server/security";

describe("CSRF verifySameOriginCsrf — Strict Production Origin & Loopback Host Guard", () => {
  it("khi NEXT_PUBLIC_APP_URL đã đặt, chỉ cho phép đúng origin đó và từ chối cả loopback/VERCEL_URL/origin lạ", () => {
    const env = {
      NODE_ENV: "production",
      NEXT_PUBLIC_APP_URL: "https://xpenglishvoca.vercel.app",
      APP_BASE_URL: "https://backup.xpenglishvoca.vercel.app",
      VERCEL_URL: "preview-123.vercel.app",
      VERCEL_BRANCH_URL: "branch-123.vercel.app",
    };

    // 1. Đúng NEXT_PUBLIC_APP_URL -> cho phép
    const exactOk = new Request("https://xpenglishvoca.vercel.app/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "xpenglishvoca.vercel.app",
        origin: "https://xpenglishvoca.vercel.app",
      },
    });
    expect(verifySameOriginCsrf(exactOk, env)).toBe(true);

    // 2. Origin là localhost dù Host là localhost vẫn bị TỪ CHỐI khi NEXT_PUBLIC_APP_URL đã đặt
    const loopbackBlocked = new Request("http://localhost:3000/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
      },
    });
    expect(verifySameOriginCsrf(loopbackBlocked, env)).toBe(false);

    // 3. Origin từ VERCEL_URL / APP_BASE_URL khác cũng bị TỪ CHỐI khi NEXT_PUBLIC_APP_URL đã đặt
    const vercelPreviewBlocked = new Request("https://preview-123.vercel.app/api/payments/orders", {
      method: "POST",
      headers: {
        host: "preview-123.vercel.app",
        origin: "https://preview-123.vercel.app",
      },
    });
    expect(verifySameOriginCsrf(vercelPreviewBlocked, env)).toBe(false);

    // 4. Origin lạ hoặc lookalike subdomain bị từ chối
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

    // 5. Referer từ origin lạ bị từ chối
    const badReferer = new Request("https://xpenglishvoca.vercel.app/api/payments/orders", {
      method: "POST",
      headers: {
        host: "xpenglishvoca.vercel.app",
        referer: "https://evil.example/checkout",
      },
    });
    expect(verifySameOriginCsrf(badReferer, env)).toBe(false);
  });

  it("ở production không đặt NEXT_PUBLIC_APP_URL: chỉ cho phép loopback khi chính Host của request là loopback", () => {
    const env = {
      NODE_ENV: "production",
    };

    // 1. Chính Host và Origin đều là loopback giống nhau -> cho phép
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

    // 2. Host không phải loopback (ví dụ domain production) hoặc thiếu Host -> TỪ CHỐI origin loopback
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

    // 3. Origin lạ tấn công vào server loopback -> từ chối
    const foreignToLoopback = new Request("http://localhost:3000/api/auth/resend-verification", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "https://evil.example",
      },
    });
    expect(verifySameOriginCsrf(foreignToLoopback, env)).toBe(false);

    // 4. Sec-Fetch-Site: cross-site luôn bị từ chối kể cả origin trùng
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
