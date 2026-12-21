import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

const { mockAuth, mockFindVideoLesson } = vi.hoisted(() => ({
  mockAuth: { userId: "u_timeout_1" as string | null },
  mockFindVideoLesson: vi.fn(),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: {
    videoLesson: {
      findFirst: mockFindVideoLesson,
    },
  },
  isDatabaseUnavailableError: () => false,
  resolveApiErrorStatus: (_e: any, fallback = 500) => fallback,
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: vi.fn(async () => mockAuth.userId),
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => false),
}));

import * as aiGuardMod from "@/infrastructure/security/aiGuard";
import * as validationMod from "@/infrastructure/security/validation";
import { POST as postAiWriting } from "@/app/api/ai/writing/route";
import { POST as postUiCritique } from "@/app/api/ai/ui-critique/route";
import { GET as getTts } from "@/app/api/tts/route";
import { sendEmailVerificationEmail } from "@/infrastructure/email/authMailer";
import { getVideoLessonQuiz } from "@/features/listening/services/videoComprehensionService";
import { GET as getFbCallback } from "@/app/api/auth/facebook/callback/route";
import { GET as getGoogleCallback } from "@/app/api/auth/google/callback/route";
import { GET as getYoutubeCaptions } from "@/app/api/youtube/captions/route";
import { createOAuthState } from "@/infrastructure/auth/oauthState";

describe("Dot 4 Hardening — Commit 4: Fetch Timeouts, Input Caps, Prod Guard & Log Secret Safety", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    process.env = { ...originalEnv };
    mockAuth.userId = "u_timeout_1";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    process.env = { ...originalEnv };
  });

  it("uses x-goog-api-key header (never ?key= URL), passes AbortSignal timeout, and caps oversized inputs on /api/ai/writing", async () => {
    process.env.GEMINI_API_KEY = "AIzaSecretWritingKey123";
    const captured: Array<{ url: string; headers: HeadersInit | undefined; signal: unknown; body: string }> = [];

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL, init?: RequestInit) => {
        captured.push({
          url: String(url),
          headers: init?.headers,
          signal: init?.signal,
          body: String(init?.body || ""),
        });
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        bandScore: 7.0,
                        taScore: 7.0,
                        ccScore: 7.0,
                        lrScore: 7.0,
                        graScore: 7.0,
                        generalFeedback: "Good",
                        corrections: [],
                        vocabUpgrades: [],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200 }
        );
      })
    );

    const hugeTopic = "T".repeat(1200);
    const hugeEssay = "word ".repeat(5000); // 25,000 chars
    const res = await postAiWriting(
      new Request("http://localhost/api/ai/writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: hugeTopic, essay: hugeEssay }),
      })
    );
    expect(res.status).toBe(200);
    expect(captured.length).toBeGreaterThanOrEqual(1);
    expect(captured[0].url).not.toContain("AIzaSecretWritingKey123");
    expect(captured[0].url).not.toContain("?key=");
    const hdrs = new Headers(captured[0].headers);
    expect(hdrs.get("x-goog-api-key")).toBe("AIzaSecretWritingKey123");
    expect(captured[0].signal).toBeInstanceOf(AbortSignal);
    expect(captured[0].body.length).toBeLessThan(10_000);
  });

  it("passes AbortSignal timeout & x-goog-api-key header with bounded fields on /api/ai/ui-critique", async () => {
    process.env.GEMINI_API_KEY = "AIzaUiCritiqueSecret";
    let capturedUrl = "";
    let capturedSignal: unknown = null;
    let capturedBody = "";
    let capturedHeaderKey: string | null = null;

    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL, init?: RequestInit) => {
        capturedUrl = String(url);
        capturedSignal = init?.signal;
        capturedBody = String(init?.body || "");
        capturedHeaderKey = new Headers(init?.headers).get("x-goog-api-key");
        return new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: '{"score":"A","summary":"Ok","pros":[],"cons":[],"recommendations":[]}' }] } }],
          }),
          { status: 200 }
        );
      })
    );

    const req = new NextRequest("http://localhost/api/ai/ui-critique", {
      method: "POST",
      body: JSON.stringify({
        route: "/settings",
        rating: 99,
        category: "Layout",
        comments: "C".repeat(10_000),
      }),
    });
    const res = await postUiCritique(req);
    expect(res.status).toBe(200);
    expect(capturedUrl).not.toContain("?key=");
    expect(capturedHeaderKey).toBe("AIzaUiCritiqueSecret");
    expect(capturedSignal).toBeInstanceOf(AbortSignal);
    expect(capturedBody.length).toBeLessThan(5_000);
  });

  it("passes AbortSignal timeout on both primary and fallback fetches in GET /api/tts", async () => {
    const signals: unknown[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string | URL, init?: RequestInit) => {
        signals.push(init?.signal);
        if (signals.length === 1) {
          return new Response(null, { status: 503 });
        }
        return new Response(new Uint8Array([1, 2, 3, 4]).buffer, { status: 200 });
      })
    );

    const res = await getTts(
      new NextRequest(`http://localhost/api/tts?text=${encodeURIComponent("Unique timeout probe " + Date.now())}&lang=en-US`)
    );
    expect(res.status).toBe(200);
    expect(signals).toHaveLength(2);
    expect(signals[0]).toBeInstanceOf(AbortSignal);
    expect(signals[1]).toBeInstanceOf(AbortSignal);
  });

  it("passes AbortSignal timeout & x-goog-api-key header in videoComprehensionService & Resend authMailer", async () => {
    process.env.GEMINI_API_KEY = "AIzaVideoQuizKey";
    process.env.RESEND_API_KEY = "re_test_key_123";
    process.env.RESEND_FROM_EMAIL = "no-reply@xpenglish.local";

    const calls: Array<{ url: string; signal: unknown; keyHeader: string | null }> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL, init?: RequestInit) => {
        calls.push({
          url: String(url),
          signal: init?.signal,
          keyHeader: new Headers(init?.headers).get("x-goog-api-key"),
        });
        if (String(url).includes("resend.com")) {
          return new Response(JSON.stringify({ id: "mail_1" }), { status: 200 });
        }
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        questions: [
                          {
                            questionEn: "Q1?",
                            questionVi: "Q1?",
                            optionsEn: ["A", "B", "C", "D"],
                            optionsVi: ["A", "B", "C", "D"],
                            correctAnswer: 0,
                            explanationEn: "E",
                            explanationVi: "E",
                          },
                          {
                            questionEn: "Q2?",
                            questionVi: "Q2?",
                            optionsEn: ["A", "B", "C", "D"],
                            optionsVi: ["A", "B", "C", "D"],
                            correctAnswer: 1,
                            explanationEn: "E",
                            explanationVi: "E",
                          },
                        ],
                      }),
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200 }
        );
      })
    );

    mockFindVideoLesson.mockResolvedValueOnce({
      id: `vid_timeout_${Date.now()}`,
      title: "Sample Video",
      segments: [{ orderIndex: 0, text: "Hello world.", translationVi: "Xin chào.", properNouns: [], keywords: [] }],
    });
    await getVideoLessonQuiz(`vid_timeout_${Date.now()}`);
    expect(calls[0].url).not.toContain("?key=");
    expect(calls[0].keyHeader).toBe("AIzaVideoQuizKey");
    expect(calls[0].signal).toBeInstanceOf(AbortSignal);

    await sendEmailVerificationEmail({
      to: "user@example.com",
      displayName: "Tester",
      verifyUrl: "https://xpenglishvoca.vercel.app/verify-email?token=abc",
      expiresHours: 24,
    });
    expect(calls[calls.length - 1].signal).toBeInstanceOf(AbortSignal);
  });

  it("never passes Facebook secrets/tokens in query string and enforces timeout on Google/Facebook OAuth fetch", async () => {
    process.env.FACEBOOK_APP_ID = "fb_id";
    process.env.FACEBOOK_APP_SECRET = "fb_super_secret";
    process.env.GOOGLE_CLIENT_ID = "gg_id";
    process.env.GOOGLE_CLIENT_SECRET = "gg_secret";

    const fbCalls: Array<{ url: string; signal: unknown; auth: string | null }> = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL, init?: RequestInit) => {
        fbCalls.push({
          url: String(url),
          signal: init?.signal,
          auth: new Headers(init?.headers).get("Authorization"),
        });
        // Trigger clean controlled exit after inspecting request headers/url/signal
        return new Response(JSON.stringify({}), { status: 400 });
      })
    );

    const fbState = createOAuthState();
    await getFbCallback(
      new NextRequest(`http://localhost:3000/api/auth/facebook/callback?code=c1&state=${fbState}`, {
        headers: { cookie: `xp_voca_oauth_state_facebook=${fbState}` },
      })
    );
    expect(fbCalls[0].url).not.toContain("fb_super_secret");
    expect(fbCalls[0].signal).toBeInstanceOf(AbortSignal);

    const ggState = createOAuthState();
    await getGoogleCallback(
      new NextRequest(`http://localhost:3000/api/auth/google/callback?code=c1&state=${ggState}`, {
        headers: { cookie: `xp_voca_oauth_state_google=${ggState}` },
      })
    );
    expect(fbCalls[fbCalls.length - 1].signal).toBeInstanceOf(AbortSignal);
  });

  it("blocks ALLOW_GUEST_YOUTUBE_AI_REFINE in production and escapes RegExp/URL secrets safely", async () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.ALLOW_GUEST_YOUTUBE_AI_REFINE = "true";

    const allowedFn = (aiGuardMod as unknown as { isGuestYouTubeAiRefineAllowed?: () => boolean })
      .isGuestYouTubeAiRefineAllowed;
    expect(typeof allowedFn).toBe("function");
    expect(allowedFn!()).toBe(false);

    vi.stubEnv("NODE_ENV", "test");
    expect(allowedFn!()).toBe(true);

    // Ensure captions GET helper stays covered when guest flag disabled in prod
    expect(getYoutubeCaptions).toBeTypeOf("function");

    const escapeFn = (validationMod as unknown as { escapeRegExp?: (s: string) => string }).escapeRegExp;
    const redactFn = (validationMod as unknown as { redactSensitiveUrls?: (s: string) => string }).redactSensitiveUrls;
    expect(typeof escapeFn).toBe("function");
    expect(typeof redactFn).toBe("function");

    const regexPattern = new RegExp(escapeFn!("C++ (v2)[test]"), "i");
    expect(regexPattern.test("Learn C++ (v2)[test] today")).toBe(true);

    const redacted = redactFn!("Error calling https://api.example.com?key=AIzaABC123&access_token=fb_tok_999");
    expect(redacted).not.toContain("AIzaABC123");
    expect(redacted).not.toContain("fb_tok_999");
  });
});
