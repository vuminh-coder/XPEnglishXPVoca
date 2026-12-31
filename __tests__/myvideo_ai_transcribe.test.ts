import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => "user_myvideo_test",
}));
import {
  generateAiSubtitlesForVideo,
  RawTranscriptRequiredError,
} from "@/features/myvideo/services/videoAiTranscribeService";
import { POST as aiTranscribePost } from "@/app/api/youtube/ai-transcribe/route";
import { NextRequest } from "next/server";

describe("MyVideo Transcript Alignment Engine (Anti-Hallucination Policy)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects requests without rawTranscript instead of fabricating fake subtitles from title", async () => {
    await expect(
      generateAiSubtitlesForVideo({
        videoId: "UF8uR6Z6KLc",
        videoTitle: "Steve Jobs' 2005 Stanford Commencement Address",
        authorName: "Stanford",
      })
    ).rejects.toBeInstanceOf(RawTranscriptRequiredError);
  });

  it("returns HTTP 422 RAW_TRANSCRIPT_REQUIRED when API POST omits rawTranscript", async () => {
    const req = new NextRequest("http://localhost:3000/api/youtube/ai-transcribe", {
      method: "POST",
      body: JSON.stringify({
        videoId: "UF8uR6Z6KLc",
        videoTitle: "Steve Jobs Stanford",
      }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await aiTranscribePost(req);
    const json = await res.json();

    expect(res.status).toBe(422);
    expect(json.success).toBe(false);
    expect(json.code).toBe("RAW_TRANSCRIPT_REQUIRED");
  });

  it("deterministically aligns authentic rawTranscript with non-overlapping timestamps", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Offline unit test translation mock"))
    );
    delete process.env.GEMINI_API_KEY;

    const rawTranscript =
      "Today I want to tell you three stories from my life. Just three stories. Stay hungry and keep learning every single day.";

    const subtitles = await generateAiSubtitlesForVideo({
      videoId: "UF8uR6Z6KLc",
      videoTitle: "Stanford Address",
      rawTranscript,
    });

    expect(subtitles.length).toBeGreaterThanOrEqual(2);
    expect(subtitles[0].english).toContain("Today I want to tell you three stories");
    expect(subtitles.every((s) => s.dictationWord.length > 0)).toBe(true);
    expect(subtitles.every((s) => s.isAiGenerated === true)).toBe(true);

    for (let i = 0; i < subtitles.length; i++) {
      const item = subtitles[i];
      expect(item.startSeconds).toBeLessThan(item.startSeconds + item.duration);
      expect(item.start).toMatch(/^\d{2}:\d{2}:\d{2}\.\d{3}$/);
      expect(item.end).toMatch(/^\d{2}:\d{2}:\d{2}\.\d{3}$/);
      if (i > 0) {
        const prev = subtitles[i - 1];
        expect(item.startSeconds).toBeGreaterThanOrEqual(prev.startSeconds + prev.duration);
      }
    }
  });

  it("preserves copy-pasted YouTube drawer timestamps and bracket timestamps instead of proportionally overwriting them", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Offline unit test translation mock"))
    );
    delete process.env.GEMINI_API_KEY;

    const drawerTranscript = [
      "0:05",
      "Welcome back to our engineering channel.",
      "0:18",
      "Today we inspect latency bottlenecks step by step.",
      "1:02",
      "Let us benchmark the hot path first.",
    ].join("\n");

    const drawerResult = await generateAiSubtitlesForVideo({
      videoId: "tsDrawer001",
      videoTitle: "Drawer Test",
      rawTranscript: drawerTranscript,
      durationSeconds: 90,
    });

    expect(drawerResult.length).toBe(3);
    expect(drawerResult[0].startSeconds).toBeCloseTo(5, 1);
    expect(drawerResult[1].startSeconds).toBeCloseTo(18, 1);
    expect(drawerResult[2].startSeconds).toBeCloseTo(62, 1);

    const bracketTranscript = [
      "[0:08] Clear pronunciation builds listener confidence.",
      "[0:25] Practice shadowing difficult phrases slowly.",
    ].join("\n");

    const bracketResult = await generateAiSubtitlesForVideo({
      videoId: "tsBrack0001",
      videoTitle: "Bracket Test",
      rawTranscript: bracketTranscript,
    });

    expect(bracketResult.length).toBe(2);
    expect(bracketResult[0].startSeconds).toBeCloseTo(8, 1);
    expect(bracketResult[1].startSeconds).toBeCloseTo(25, 1);
  });

  it("proportionally scales untimed raw transcripts across durationSeconds when provided", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("Offline unit test translation mock"))
    );
    delete process.env.GEMINI_API_KEY;

    const untimed = [
      "First sentence introduces the architecture goals clearly for every team member.",
      "Second sentence explains how distributed caches improve median request latency significantly.",
      "Third sentence compares sequential decoding against pipelined transcript alignment strategies.",
      "Fourth sentence demonstrates practical pronunciation drills for clear spoken communication.",
      "Fifth sentence highlights concrete examples from real engineering reviews across projects.",
      "Sixth sentence concludes with actionable study steps learners can practice every morning.",
    ].join(" ");

    const unscaled = await generateAiSubtitlesForVideo({
      videoId: "scaleDur000",
      videoTitle: "Baseline Untimed Test",
      rawTranscript: untimed,
    });

    const scaled = await generateAiSubtitlesForVideo({
      videoId: "scaleDur001",
      videoTitle: "Duration Scale Test",
      rawTranscript: untimed,
      durationSeconds: 60,
    });

    expect(unscaled.length).toBeGreaterThanOrEqual(4);
    expect(scaled.length).toBe(unscaled.length);
    const unscaledEnd =
      unscaled[unscaled.length - 1].startSeconds + unscaled[unscaled.length - 1].duration;
    const scaledEnd = scaled[scaled.length - 1].startSeconds + scaled[scaled.length - 1].duration;
    expect(scaledEnd).toBeGreaterThan(unscaledEnd * 1.4);
    expect(scaledEnd).toBeLessThanOrEqual(60);
  });
});
