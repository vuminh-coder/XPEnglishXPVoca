import { describe, it, expect } from "vitest";
import {
  CURATED_VIDEO_LESSONS,
  CURATED_VIDEO_CATEGORIES,
  findVideoLessonByKey,
} from "@/features/listening/data/curatedVideoCatalog";
import { tokenizeSentence } from "@/features/listening/components/DictationWorkspace";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { EXTENDED_SHADOWING_LESSONS } from "@/features/shadowing/data/extendedShadowingData";

const FORBIDDEN_STAGE_DIRECTIONS = [
  "[The Star Laser]",
  "senior Princeton professor approaches the table",
  "AUTO: On the Axiom, you will survive",
  "hearts finally connect",
  "step into the quiet marble lobby",
  "Flashbulbs erupt across",
  "sits quietly on the Notting Hill",
];

describe("Tier 1: Dictation & Shadowing Structural, Timeline & WordTiming Forensics", () => {
  it("enforces all 40 curated video lessons across 5 categories with unique 11-char YouTube IDs", () => {
    expect(CURATED_VIDEO_LESSONS.length).toBe(40);
    expect(CURATED_VIDEO_CATEGORIES.length).toBe(5);

    const seenIds = new Set<string>();
    const ytRegex = /^[A-Za-z0-9_-]{11}$/;

    for (const lesson of CURATED_VIDEO_LESSONS) {
      expect(seenIds.has(lesson.id)).toBe(false);
      seenIds.add(lesson.id);
      expect(lesson.externalId).toMatch(ytRegex);
      expect(lesson.segments.length).toBeGreaterThanOrEqual(10);
      expect(["DICTATION", "SHADOWING", "BOTH"]).toContain(lesson.supportedTypes);
      expect(findVideoLessonByKey(lesson.id)?.id).toBe(lesson.id);
      expect(findVideoLessonByKey(lesson.externalId)?.id).toBe(lesson.id);
    }
  });

  it("enforces zero overlaps, >=80ms non-bleeding gaps, >=0.50s segment durations, and 100% wordTimings across all 1,987 video segments", () => {
    let totalSegments = 0;
    let totalWordTimings = 0;

    for (const lesson of CURATED_VIDEO_LESSONS) {
      const segs = lesson.segments;
      totalSegments += segs.length;

      const isExcerpt = segs[0].startTime >= 45;
      if (!isExcerpt) {
        expect(segs[segs.length - 1].endTime).toBeLessThanOrEqual(lesson.durationSeconds + 0.01);
      }

      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        expect(seg.orderIndex).toBe(i + 1);
        expect(seg.text.trim().length).toBeGreaterThan(0);
        expect(seg.translationVi.trim().length).toBeGreaterThan(0);

        for (const forbidden of FORBIDDEN_STAGE_DIRECTIONS) {
          expect(seg.text).not.toContain(forbidden);
        }

        expect(seg.startTime).toBeGreaterThanOrEqual(0);
        expect(seg.endTime - seg.startTime).toBeGreaterThanOrEqual(0.49);

        if (i > 0) {
          const prev = segs[i - 1];
          const gap = Number((seg.startTime - prev.endTime).toFixed(3));
          expect(gap).toBeGreaterThanOrEqual(0.08);
        }

        // Token count parity with DictationWorkspace tokenizer
        const tokens = tokenizeSentence(seg.text, seg.properNouns || []);
        expect(tokens.length).toBeGreaterThan(0);
        expect(seg.tokenCount).toBe(tokens.length);

        // Word-level timings for Shadowing Karaoke & high-precision highlighting
        expect(Array.isArray(seg.wordTimings)).toBe(true);
        expect(seg.wordTimings!.length).toBeGreaterThan(0);
        totalWordTimings += seg.wordTimings!.length;

        let prevWtStart = -1;
        for (const wt of seg.wordTimings!) {
          expect(wt.word.trim().length).toBeGreaterThan(0);
          expect(wt.end).toBeGreaterThanOrEqual(wt.start);
          expect(wt.start).toBeGreaterThanOrEqual(seg.startTime - 0.05);
          expect(wt.end).toBeLessThanOrEqual(seg.endTime + 0.05);
          expect(wt.start).toBeGreaterThanOrEqual(prevWtStart - 0.001);
          prevWtStart = wt.start;
        }
      }

      // Quiz integrity check
      if (lesson.quiz) {
        expect(lesson.quiz.questions.length).toBeGreaterThan(0);
        for (const q of lesson.quiz.questions) {
          if (typeof q.referenceSegmentIndex === "number") {
            expect(q.referenceSegmentIndex).toBeGreaterThanOrEqual(1);
            expect(q.referenceSegmentIndex).toBeLessThanOrEqual(segs.length);
          }
        }
      }
    }

    expect(totalSegments).toBe(1987);
    expect(totalWordTimings).toBeGreaterThan(15000);
  });

  it("verifies all audio lessons in MOCK_LESSONS_DATA and EXTENDED_SHADOWING_LESSONS have valid monotonic non-overlapping transcripts", () => {
    expect(MOCK_LESSONS_DATA.length).toBeGreaterThanOrEqual(140);
    expect(EXTENDED_SHADOWING_LESSONS.length).toBeGreaterThanOrEqual(12);

    const allAudio = [...MOCK_LESSONS_DATA, ...EXTENDED_SHADOWING_LESSONS];
    for (const lesson of allAudio) {
      expect(lesson.id).toBeTruthy();
      const transcript = lesson.transcript ?? [];
      expect(Array.isArray(transcript)).toBe(true);
      expect(transcript.length).toBeGreaterThan(0);

      for (let i = 0; i < transcript.length; i++) {
        const s = transcript[i];
        expect(typeof s.text).toBe("string");
        expect(s.text.trim().length).toBeGreaterThan(0);
        expect(s.endTime).toBeGreaterThan(s.startTime);
        if (i > 0) {
          expect(s.startTime).toBeGreaterThanOrEqual(transcript[i - 1].endTime - 0.001);
        }
      }
    }
  });
});
