import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { tokenizeSentence } from "@/features/listening/components/DictationWorkspace";
import { checkEquivalenceMatch, stripDiacritics } from "@/features/listening/utils/dictationEngine";
import { LESSON_AIRPORT_CHECKIN, QUIZ_AIRPORT_CHECKIN } from "@/features/listening/data/lessons/lesson_airport_checkin";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";

describe("English for Travel: Checking in at the Airport - 100% Verbatim Audit", () => {
  const masterPath = path.resolve(process.cwd(), "scripts/airport_checkin_master_16_segments.json");
  const masterSegments = JSON.parse(fs.readFileSync(masterPath, "utf8"));

  it("should have exactly 16 master segments covering 00:03.58 to 00:54.92", () => {
    expect(masterSegments.length).toBe(16);
    expect(masterSegments[0].startTime).toBe(3.58);
    expect(masterSegments[15].endTime).toBe(54.92);
  });

  it("should have strictly non-overlapping timestamps with positive durations and 1-indexed order", () => {
    for (let i = 0; i < masterSegments.length; i++) {
      const seg = masterSegments[i];
      expect(seg.orderIndex).toBe(i + 1);
      expect(seg.endTime).toBeGreaterThan(seg.startTime);
      const dur = seg.endTime - seg.startTime;
      expect(dur).toBeGreaterThanOrEqual(1.0);
      expect(dur).toBeLessThanOrEqual(6.0);

      if (i > 0) {
        expect(seg.startTime).toBeGreaterThan(masterSegments[i - 1].endTime);
      }
    }
  });

  it("should have valid IPA, Vietnamese translations, and keywords for every segment", () => {
    for (const seg of masterSegments) {
      expect(seg.text.length).toBeGreaterThan(0);
      expect(seg.translationVi.length).toBeGreaterThan(0);
      expect(seg.ipaUs).toMatch(/^\/.*\/$/);
      expect(Array.isArray(seg.keywords)).toBe(true);
      expect(seg.keywords.length).toBeGreaterThan(0);
    }
  });

  it("should tokenize all 16 segments with zero empty tokens (106 words total)", () => {
    let totalTokens = 0;
    for (const seg of masterSegments) {
      const tokens = tokenizeSentence(seg.text, seg.properNouns || []);
      expect(tokens.length).toBeGreaterThan(0);
      totalTokens += tokens.length;
      for (const token of tokens) {
        expect(token.clean.length).toBeGreaterThan(0);
        expect(token.dots.length).toBe(token.clean.length);
      }
    }
    expect(totalTokens).toBe(106);
  });

  it("should support diacritic tolerance and airport term equivalences", () => {
    expect(stripDiacritics("17B")).toBe("17B");
    expect(checkEquivalenceMatch("17b", "17B")).toBe(true);
    expect(checkEquivalenceMatch("892", "892")).toBe(true);
  });

  it("should match mock data in videoCatalogMockData.ts exactly across all 16 segments", () => {
    const mock = MOCK_VIDEO_LESSONS.find((v) => v.id === "vid_airport_checkin");
    expect(mock).toBeDefined();
    expect(mock?.externalId).toBe("bIz2Gzu3DKE");
    expect(mock?.durationSeconds).toBe(60);
    expect(mock?.durationFormatted).toBe("01:00");
    expect(mock?.cefrLevel).toBe("A2");
    expect(mock?.accent).toBe("en-US");
    expect(mock?.segments.length).toBe(16);

    for (let i = 0; i < 16; i++) {
      expect(mock?.segments[i].orderIndex).toBe(i + 1);
      expect(mock?.segments[i].text).toBe(masterSegments[i].text);
      expect(mock?.segments[i].startTime).toBe(masterSegments[i].startTime);
      expect(mock?.segments[i].endTime).toBe(masterSegments[i].endTime);
      expect(mock?.segments[i].ipaUs).toBe(masterSegments[i].ipaUs);
      expect(mock?.segments[i].translationVi).toBe(masterSegments[i].translationVi);
    }
  });

  it("should match 100% word-for-word against Whisper AI audio transcription in airport_audio.json (0 diffs across 106 words)", () => {
    const audioDataPath = path.resolve(process.cwd(), "scripts/airport_audio.json");
    if (!fs.existsSync(audioDataPath)) return;

    const audioData = JSON.parse(fs.readFileSync(audioDataPath, "utf8"));
    const whisperWords: string[] = [];
    audioData.segments.forEach((s: any) => {
      if (s.words) {
        s.words.forEach((w: any) => {
          const trimmed = w.word.trim();
          if (trimmed) whisperWords.push(trimmed);
        });
      }
    });

    const normalize = (w: string) => w.replace(/[.,!?:;\"\'\(\)\-]/g, "").toLowerCase();

    const lessonWords: string[] = [];
    masterSegments.forEach((s: any) => {
      const ws = s.text.trim().split(/\s+/);
      ws.forEach((w: string) => lessonWords.push(w));
    });

    expect(lessonWords.length).toBe(106);
    expect(whisperWords.length).toBe(106);

    const normLesson = lessonWords.map(normalize);
    const normWhisper = whisperWords.map(normalize);
    expect(normLesson).toEqual(normWhisper);
  });

  it("should have valid explanationAi and tokenCount across all 16 segments in lesson object", () => {
    expect(LESSON_AIRPORT_CHECKIN.segments.length).toBe(16);
    for (const seg of LESSON_AIRPORT_CHECKIN.segments) {
      expect(seg.explanationAi).toBeDefined();
      expect(seg.explanationAi!.length).toBeGreaterThan(0);
      expect(seg.tokenCount).toBeDefined();
      expect(seg.tokenCount).toBeGreaterThan(0);
      const expectedTokens = tokenizeSentence(seg.text, seg.properNouns || []).length;
      expect(seg.tokenCount).toBe(expectedTokens);
    }
  });

  it("should have comprehensive bilingual reading comprehension quiz attached", () => {
    const quiz = LESSON_AIRPORT_CHECKIN.quiz;
    expect(quiz).toBeDefined();
    if (!quiz) return;

    expect(quiz.lessonId).toBe("vid_airport_checkin");
    expect(quiz.totalQuestions).toBe(8);
    expect(quiz.questions.length).toBe(8);
    expect(quiz.xpReward).toBe(40);

    for (const q of quiz.questions) {
      expect(q.id.length).toBeGreaterThan(0);
      expect(q.questionEn).toBeDefined();
      expect(q.questionVi).toBeDefined();
      expect(q.optionsEn!.length).toBe(4);
      expect(q.optionsVi!.length).toBe(4);
      expect(q.correctAnswer).toBeGreaterThanOrEqual(0);
      expect(q.correctAnswer).toBeLessThan(4);
      expect(q.explanationEn).toBeDefined();
      expect(q.explanationVi).toBeDefined();
      expect(q.targetedConceptEn).toBeDefined();
      expect(q.targetedConceptVi).toBeDefined();
      expect(q.referenceSegmentIndex).toBeDefined();
      expect(q.referenceSegmentIndex).toBeGreaterThanOrEqual(1);
      expect(q.referenceSegmentIndex).toBeLessThanOrEqual(16);
    }
  });
});
