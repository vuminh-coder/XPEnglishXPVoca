import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { memoryRateLimiter } from "@/infrastructure/security/rateLimiter";
import {
  getTrustedClientIp,
  isPayloadTooLarge,
  isStreamPayloadTooLarge,
} from "@/infrastructure/security/validation";
import * as validationMod from "@/infrastructure/security/validation";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { consumeDailyTelemetryQuota } from "@/infrastructure/security/telemetryGuard";
import { sharedStore } from "@/infrastructure/cache/sharedStore";
import { proxy } from "@/proxy";

describe("Dot 4 Hardening — Commit 1: Atomic Redis/DB Rate Limit, TelemetryGuard & Validation", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    process.env = { ...originalEnv };
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.TRUST_PROXY;
    delete process.env.TRUST_CLOUDFLARE;
    delete process.env.CF_PAGES;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    process.env = { ...originalEnv };
  });

  it("caps MemoryRateLimiter store size so flooding random keys cannot OOM Node", () => {
    for (let i = 0; i < 10_500; i++) {
      memoryRateLimiter.check(`oom_flood_${Date.now()}_${i}`, 5, 60_000);
    }
    const sizeFn = (memoryRateLimiter as unknown as { size?: () => number }).size;
    expect(typeof sizeFn).toBe("function");
    expect(sizeFn!()).toBeLessThanOrEqual(10_000);
  });

  it("validates strict numeric Content-Length and rejects malformed chunked/spoofed headers in proxy", async () => {
    expect(isPayloadTooLarge("100abc", 50)).toBe(false);
    expect(isPayloadTooLarge("2048", 1024)).toBe(true);

    const hasStrictFn = (
      validationMod as unknown as { hasStrictContentLength?: (h: string | null) => boolean }
    ).hasStrictContentLength;
    expect(typeof hasStrictFn).toBe("function");
    expect(hasStrictFn!("100abc")).toBe(false);
    expect(hasStrictFn!("2048")).toBe(true);

    // Send malformed Content-Length with >1MB actual body to verify proxy falls back to stream cap
    const bigBody = "x".repeat(1_100_000);
    const req = new NextRequest("https://xpenglish.com/api/user/vocab", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "content-length": "100abc",
      },
      body: bigBody,
    });
    const res = await proxy(req);
    expect(res.status).toBe(413);
  });

  it("fails closed when reading request body stream throws unexpectedly", async () => {
    const brokenReq = {
      headers: new Headers(),
      body: {},
      clone: () => {
        throw new Error("Simulated stream read error");
      },
    } as unknown as Request;

    await expect(isStreamPayloadTooLarge(brokenReq, 1024)).resolves.toBe(true);
  });

  it("ignores unverified cf-connecting-ip unless Cloudflare/TRUST_PROXY is explicitly enabled", () => {
    vi.stubEnv("NODE_ENV", "production");
    const spoofedCfReq = new Request("https://xpenglish.com/api/auth/login", {
      headers: {
        "cf-connecting-ip": "1.2.3.4",
      },
    });
    expect(getTrustedClientIp(spoofedCfReq)).toBe("127.0.0.1");

    process.env.TRUST_PROXY = "true";
    expect(getTrustedClientIp(spoofedCfReq)).toBe("1.2.3.4");
  });

  it("passes AbortSignal timeout on sharedStore Upstash REST calls", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://mock-upstash.local";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";

    let capturedSignal: AbortSignal | null | undefined = null;
    const fetchMock = vi.fn(async (_url: string | URL, init?: RequestInit) => {
      capturedSignal = init?.signal;
      return new Response(JSON.stringify({ result: JSON.stringify({ hello: "world" }) }), { status: 200 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const val = await sharedStore.get<{ hello: string }>("dot4_timeout_check");
    expect(val).toEqual({ hello: "world" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(capturedSignal).toBeInstanceOf(AbortSignal);
  });

  it("uses atomic Upstash INCR+PEXPIRE pipeline (with signal) for distributedRateLimit & proxy auth shield", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://mock-upstash.local";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";

    let remoteCounter = 0;
    const fetchMock = vi.fn(async (url: string | URL, init?: RequestInit) => {
      const urlStr = String(url);
      if (urlStr.endsWith("/pipeline")) {
        expect(init?.signal).toBeInstanceOf(AbortSignal);
        const commands = JSON.parse(String(init?.body || "[]")) as unknown[][];
        expect(commands[0][0]).toBe("INCR");
        expect(commands[1][0]).toBe("PEXPIRE");
        remoteCounter += 1;
        return new Response(JSON.stringify([{ result: remoteCounter }, { result: 1 }]), {
          status: 200,
        });
      }
      throw new Error(`Unexpected non-pipeline Redis call: ${urlStr}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const key = `dot4_atomic_rl_${Date.now()}`;
    expect(await isDistributedRateLimited(key, 2, 60_000)).toBe(false); // 1 <= 2
    expect(await isDistributedRateLimited(key, 2, 60_000)).toBe(false); // 2 <= 2
    expect(await isDistributedRateLimited(key, 2, 60_000)).toBe(true); // 3 > 2
    expect(remoteCounter).toBe(3);

    // Proxy auth edge shield also uses Upstash atomic pipeline across isolates
    remoteCounter = 4; // Reset shared counter near forgot-password limit (5)
    const fpReq1 = new NextRequest("https://xpenglish.com/api/auth/forgot-password", {
      method: "POST",
      headers: { "x-vercel-forwarded-for": "198.51.100.77" },
    });
    const resAllow = await proxy(fpReq1);
    expect(resAllow.status).not.toBe(429);

    const fpReq2 = new NextRequest("https://xpenglish.com/api/auth/forgot-password", {
      method: "POST",
      headers: { "x-vercel-forwarded-for": "198.51.100.77" },
    });
    const resBlock = await proxy(fpReq2);
    expect(resBlock.status).toBe(429);
  });

  it("enforces telemetryGuard atomically via Upstash EVAL and never fails open to grant free XP on store error", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://mock-upstash.local";
    process.env.UPSTASH_REDIS_REST_TOKEN = "mock-token";

    let storedXp = 480;
    let storedMin = 175;
    const fetchMock = vi.fn(async (_url: string | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body || "[]")) as unknown[];
      if (body[0] === "EVAL") {
        expect(init?.signal).toBeInstanceOf(AbortSignal);
        const reqXp = Number(body[4]);
        const reqMin = Number(body[5]);
        const maxXp = Number(body[6]);
        const maxMin = Number(body[7]);
        const gx = Math.min(reqXp, Math.max(0, maxXp - storedXp));
        const gm = Math.min(reqMin, Math.max(0, maxMin - storedMin));
        storedXp += gx;
        storedMin += gm;
        return new Response(JSON.stringify({ result: [gx, gm] }), { status: 200 });
      }
      throw new Error("Simulated Upstash failure");
    });
    vi.stubGlobal("fetch", fetchMock);

    const q1 = await consumeDailyTelemetryQuota("u_atomic_tel", "2026-12-21", 50, 10);
    expect(q1).toEqual({ grantedXp: 20, grantedMinutes: 5, quotaExceeded: false });
    expect(storedXp).toBe(500);
    expect(storedMin).toBe(180);

    // Fail-closed check when BOTH Upstash & DB fail (do NOT grant requested 50 XP!)
    vi.spyOn(sharedStore, "get").mockRejectedValueOnce(new Error("Cache down"));
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;

    const failTxDb = {
      ephemeralState: {
        findUnique: vi.fn().mockRejectedValueOnce(new Error("DB timeout")),
        upsert: vi.fn(),
      },
    };
    const qErr = await consumeDailyTelemetryQuota("u_fail_closed", "2026-12-21", 50, 10, failTxDb as any).catch(
      () => ({ grantedXp: 0, grantedMinutes: 0, quotaExceeded: true })
    );
    expect(qErr.grantedXp).toBe(0);
    expect(qErr.grantedMinutes).toBe(0);
  });
});
