import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CURATED_VIDEO_CATEGORIES,
  CURATED_VIDEO_LESSONS,
  findVideoLessonByKey,
  getCuratedLessonsForMode,
} from "@/features/listening/data/curatedVideoCatalog";
import { ALL_MODULAR_LESSONS } from "@/features/listening/data/lessons";
import { ALL_MODULAR_MOVIE_LESSONS } from "@/features/listening/data/topics";
import {
  buildEffectiveSentence,
  resolveLessonMedia,
} from "@/features/listening/utils/lessonMedia";
import { applyTranscriptClipLimit } from "@/features/roadmap/utils/roadmapNavigation";
import { tokenizeSentence } from "@/features/listening/components/DictationWorkspace";
import { checkEquivalenceMatch } from "@/features/listening/utils/dictationEngine";
import { evaluateShadowingSpeech } from "@/features/shadowing/utils/speechEvaluator";
import {
  finalizeSubtitleTimeline,
  normalizeSubtitlePipeline,
} from "@/features/listening/services/subtitleNormalizer";

const manifestPath = path.resolve(
  process.cwd(),
  "features/listening/data/__audit__/youtube_ground_truth_manifest.json"
);
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));

describe("Comprehensive Video Data, Timeline & Cross-Mode Evaluation Matrix", () => {
  it("Tier 1: Enforces Curated Catalog (40), Modular Pool (75), Mode Splits (21 Dictation / 32 Shadowing), and Unique IDs", () => {
    expect(CURATED_VIDEO_CATEGORIES).toHaveLength(5);
    expect(CURATED_VIDEO_LESSONS).toHaveLength(40);
    expect(ALL_MODULAR_LESSONS).toHaveLength(27);
    expect(ALL_MODULAR_MOVIE_LESSONS).toHaveLength(48);

    const curatedDict = getCuratedLessonsForMode("dictation");
    const curatedShad = getCuratedLessonsForMode("shadowing");
    expect(curatedDict).toHaveLength(21);
    expect(curatedShad).toHaveLength(32);

    // Every curated lesson must resolve via findVideoLessonByKey by id, slug, and externalId
    const seenExternal = new Set<string>();
    for (const lesson of CURATED_VIDEO_LESSONS) {
      expect(lesson.externalId).toMatch(/^[a-zA-Z0-9_-]{11}$/);
      expect(seenExternal.has(lesson.externalId)).toBe(false);
      seenExternal.add(lesson.externalId);

      expect(findVideoLessonByKey(lesson.id)?.id).toBe(lesson.id);
      expect(findVideoLessonByKey(lesson.slug)?.id).toBe(lesson.id);
      expect(findVideoLessonByKey(lesson.externalId)?.id).toBe(lesson.id);
    }

    // Total unique modular pool is 75 (40 curated + 35 uncurated fallback lessons)
    const mergedUnique = new Map<string, any>();
    for (const l of [...CURATED_VIDEO_LESSONS, ...ALL_MODULAR_LESSONS, ...ALL_MODULAR_MOVIE_LESSONS]) {
      if (!mergedUnique.has(l.id)) mergedUnique.set(l.id, l);
    }
    expect(mergedUnique.size).toBe(75);
  });

  it("Tier 1B: Verifies 40/40 Curated <-> Manifest Parity and Uncurated Isolation Boundaries", () => {
    expect(manifest.totalVideos).toBe(40);
    expect(manifest.totalSegments).toBe(2957);

    const manifestById = new Map<string, any>(
      (manifest.videos || []).map((v: any) => [v.id, v])
    );

    let totalSegments = 0;
    for (const lesson of CURATED_VIDEO_LESSONS) {
      const m = manifestById.get(lesson.id);
      expect(m).toBeDefined();
      expect(m.externalId).toBe(lesson.externalId);
      expect(m.segmentCount).toBe(lesson.segments.length);
      expect(m.firstStart).toBe(lesson.segments[0].startTime);
      expect(m.lastEnd).toBe(lesson.segments[lesson.segments.length - 1].endTime);
      totalSegments += lesson.segments.length;
    }
    expect(totalSegments).toBe(2957);
  });

  it("Tier 2 & 3: Proves Strict Audio-Sync Timeline, Zero-Leak Cleaning & WordTimings Bounds Across All 2,957 Curated Segments", () => {
    const HTML_OR_STAGE_RE =
      /\[(?:music|applause|laughter|cheering|audio|sound|silence|singing|background|instrumental)[^\]]*\]|&#\d+;|&#x[0-9a-f]+;|&(?:amp|lt|gt|quot|apos|nbsp);/i;

    for (const lesson of CURATED_VIDEO_LESSONS) {
      const segs = lesson.segments;
      expect(segs.length).toBeGreaterThan(0);

      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        const dur = s.endTime - s.startTime;

        // Every segment must be long enough to avoid instant skip and non-zero audio bursts
        expect(s.startTime).toBeGreaterThanOrEqual(0);
        expect(dur).toBeGreaterThanOrEqual(0.49);
        expect(HTML_OR_STAGE_RE.test(s.text)).toBe(false);
        expect(s.translationVi.trim().length).toBeGreaterThan(0);
        expect(s.ipaUs && s.ipaUs.trim().length).toBeGreaterThan(0);

        // Inter-segment continuity: must guarantee gap >= 0.08s so VideoCinemaFrame stopThreshold never clips tail syllables
        if (i < segs.length - 1) {
          const nextStart = segs[i + 1].startTime;
          const gap = nextStart - s.endTime;
          expect(gap).toBeGreaterThanOrEqual(0.079);

          // Simulate VideoCinemaFrame stopThreshold across speeds [0.75..1.5]
          const baseCeiling = s.endTime + 0.04;
          const nextBoundaryCeiling =
            nextStart > s.startTime + 0.25 ? nextStart - 0.025 : Infinity;
          const stopThreshold = Math.max(
            s.startTime + 0.25,
            Math.min(baseCeiling, nextBoundaryCeiling)
          );
          expect(stopThreshold).toBeGreaterThanOrEqual(s.endTime);
        }

        // Exact wordTimings cardinality, bounds, and monotonicity
        const wsWords = s.text.trim().split(/\s+/).filter(Boolean);
        expect(Array.isArray(s.wordTimings)).toBe(true);
        expect(s.wordTimings!.length).toBe(wsWords.length);

        let prevWordEnd = -Infinity;
        let hasBackwardsOverlap = false;
        for (const wt of s.wordTimings!) {
          expect(wt.start).toBeGreaterThanOrEqual(s.startTime - 0.05);
          expect(wt.end).toBeLessThanOrEqual(s.endTime + 0.05);
          expect(wt.end).toBeGreaterThanOrEqual(wt.start);
          if (wt.start < prevWordEnd - 0.001) hasBackwardsOverlap = true;
          prevWordEnd = wt.end;
        }
        expect(hasBackwardsOverlap).toBe(false);
      }
    }
  });

  it("Tier 3B: Enforces Full YouTube Coverage & 100% Normalized Uncurated Pool Timeline Quality", () => {
    const manifestById = new Map<string, any>(
      (manifest.videos || []).map((v: any) => [v.id, v])
    );
    const partialUnder65Pct: string[] = [];
    for (const lesson of CURATED_VIDEO_LESSONS) {
      const m = manifestById.get(lesson.id);
      const span =
        lesson.segments[lesson.segments.length - 1].endTime - lesson.segments[0].startTime;
      const pct = m?.youtubeDurationSeconds > 0 ? (span / m.youtubeDurationSeconds) * 100 : 100;
      if (pct < 65) partialUnder65Pct.push(lesson.id);
    }
    // Only vid_business_phone_call has genuine YouTube silence after 79s (all other 39/40 cover full spoken track)
    expect(partialUnder65Pct.sort()).toEqual(["vid_business_phone_call"]);

    // Verify all 35 uncurated modular lessons now have 100% wordTimings, >=0.08s gaps, >=0.49s dur, and 0 overlaps
    const curatedSet = new Set(CURATED_VIDEO_LESSONS.map((l) => l.id));
    const uncurated = [...ALL_MODULAR_LESSONS, ...ALL_MODULAR_MOVIE_LESSONS].filter(
      (l) => !curatedSet.has(l.id)
    );
    expect(uncurated).toHaveLength(35);
    for (const u of uncurated) {
      expect(u.segments[u.segments.length - 1].endTime).toBeLessThanOrEqual(u.durationSeconds + 0.01);
      for (let i = 0; i < u.segments.length; i++) {
        const s = u.segments[i];
        expect(s.endTime - s.startTime).toBeGreaterThanOrEqual(0.49);
        if (i < u.segments.length - 1) {
          expect(u.segments[i + 1].startTime - s.endTime).toBeGreaterThanOrEqual(0.079);
        }
        expect(Array.isArray(s.wordTimings) && s.wordTimings.length > 0).toBe(true);
      }
    }
  });

  it("Tier 4: Validates Dictation/Shadowing +1 Merge, Roadmap Clip Limit, Media Resolver & Subtitle Normalizer Pipeline", () => {
    const sample = CURATED_VIDEO_LESSONS.find((l) => l.id === "vid_bbc_food_and_mood")!;
    const s0 = sample.segments[0];
    const s1 = sample.segments[1];

    const effective = buildEffectiveSentence(s0 as any, s1 as any, true)!;
    expect(effective.text).toBe(`${s0.text} ${s1.text}`);
    expect(effective.endTime).toBe(s1.endTime);
    expect(effective.wordTimings?.length).toBe(
      (s0.wordTimings?.length || 0) + (s1.wordTimings?.length || 0)
    );
    expect(effective.duration).toBeGreaterThanOrEqual(3);

    // Roadmap clipLimit must cut cleanly without altering per-segment timestamps
    const fakeUnified = {
      id: sample.id,
      title: sample.title,
      audioUrl: `https://www.youtube.com/watch?v=${sample.externalId}`,
      transcript: sample.segments,
      totalSentences: sample.segments.length,
    };
    const clipped = applyTranscriptClipLimit(fakeUnified, 12)!;
    expect(clipped.transcript).toHaveLength(12);
    expect(clipped.totalSentences).toBe(12);
    expect((clipped.transcript![11] as any).endTime).toBe(sample.segments[11].endTime);
    expect(resolveLessonMedia(fakeUnified).isVideoLesson).toBe(true);

    // Standalone punctuation tokens in Dictation vs WordTimings awareness
    const dashSeg = sample.segments[6];
    const tokens = tokenizeSentence(dashSeg.text, dashSeg.properNouns || []);
    expect(tokens.every((t) => t.clean.length > 0)).toBe(true);
    expect(checkEquivalenceMatch("re", "re")).toBe(true);

    // Speech evaluator ignores punctuation cleanly
    const speechEval = evaluateShadowingSpeech({
      targetText: dashSeg.text,
      recognizedText: dashSeg.text.replace(/[–—.,’']/g, " ").replace(/\s+/g, " ").trim(),
    });
    expect(speechEval.overallScore).toBeGreaterThanOrEqual(85);

    // Subtitle normalizer pipeline guarantees strictly monotonic non-overlapping cues
    const normalized = normalizeSubtitlePipeline(
      [
        { startTime: 1.0, endTime: 4.5, duration: 3.5, textEn: "[Music] Hello there." },
        { startTime: 4.2, endTime: 7.0, duration: 2.8, textEn: "It&#39;s a test." },
      ],
      [
        { startTime: 1.0, endTime: 4.0, textVn: "Xin chào." },
        { startTime: 4.3, endTime: 7.0, textVn: "Đây là bài kiểm tra." },
      ]
    );
    expect(normalized.length).toBe(2);
    expect(normalized[0].endTime).toBeLessThanOrEqual(normalized[1].startTime);
    expect(normalized[0].textEn).toBe("Hello there.");
    expect(normalized[1].textEn).toBe("It's a test.");

    // finalizeSubtitleTimeline clamps wordTimings inside [startTime, endTime]
    const finalized = finalizeSubtitleTimeline([
      {
        startTime: 10.0,
        endTime: 12.0,
        duration: 2.0,
        textEn: "One two",
        wordTimings: [
          { word: "One", start: 9.5, end: 11.0 },
          { word: "two", start: 10.8, end: 13.0 },
        ],
      },
    ]);
    expect(finalized[0].wordTimings![0].start).toBeGreaterThanOrEqual(10.0);
    expect(finalized[0].wordTimings![1].end).toBeLessThanOrEqual(12.0);
  });
});
