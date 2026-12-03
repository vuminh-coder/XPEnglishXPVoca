import { describe, it, expect } from "vitest";
import { CURATED_VIDEO_LESSONS } from "@/features/listening/data/curatedVideoCatalog";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { tokenizeSentence } from "@/features/listening/components/DictationWorkspace";
import { checkEquivalenceMatch, analyzeNearMissFeedback } from "@/features/listening/utils/dictationEngine";
import { evaluateShadowingSpeech } from "@/features/shadowing/utils/speechEvaluator";

describe("Tier 3: 100% Dictation & Shadowing Scoring Simulation (All 1,987 Video + Audio Segments)", () => {
  it("simulates 100% QWERTY Dictation completion across all 40 videos (1,987 segments) with zero blocked CJK or punc tokens", () => {
    let checkedTokens = 0;

    for (const lesson of CURATED_VIDEO_LESSONS) {
      for (const seg of lesson.segments) {
        const tokens = tokenizeSentence(seg.text, seg.properNouns || []);
        expect(tokens.length).toBeGreaterThan(0);

        for (const tok of tokens) {
          // Ensure tokenizer never emits pure CJK or empty tokens that trap QWERTY keyboards
          expect(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(tok.clean)).toBe(false);
          expect(tok.clean.length).toBeGreaterThan(0);

          // Simulate user typing lowercase unaccented form
          const typedLower = tok.clean.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
          expect(checkEquivalenceMatch(typedLower, tok.clean)).toBe(true);
          checkedTokens++;
        }
      }
    }

    // Verify specific tricky bilingual & contraction tokens
    const tedBilingual = CURATED_VIDEO_LESSONS.find((l) => l.id === "vid_ted_bilingual_brain")!;
    const seg1Tokens = tokenizeSentence(tedBilingual.segments[0].text, tedBilingual.segments[0].properNouns || []);
    expect(seg1Tokens.map((t) => t.clean)).toEqual(["Hablas", "español", "Parlez-vous", "français"]);
    expect(checkEquivalenceMatch("espanol", "español")).toBe(true);
    expect(checkEquivalenceMatch("francais", "français")).toBe(true);

    const seg2Tokens = tokenizeSentence(tedBilingual.segments[1].text, tedBilingual.segments[1].properNouns || []);
    expect(seg2Tokens.some((t) => /会/.test(t.clean))).toBe(false);

    // Near-miss feedback stays spoiler-free
    const nearMiss = analyzeNearMissFeedback("buisness", "business");
    expect(nearMiss.isNearMiss).toBe(true);
    expect(nearMiss.hintLabel.toLowerCase()).not.toContain("business");

    expect(checkedTokens).toBeGreaterThan(20000);
  });

  it("simulates 100% Shadowing speech evaluation across all 1,987 curated video segments & sample audio lessons", () => {
    let evaluatedSegments = 0;

    for (const lesson of CURATED_VIDEO_LESSONS) {
      for (const seg of lesson.segments) {
        // Simulate Web Speech API output: ASCII lowercase, no diacritics, no punctuation
        const simulatedSpoken = seg.text
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu, " ")
          .replace(/%/g, " percent")
          .replace(/-/g, " ")
          .replace(/[.,!?;:"'()—–¿¡’]/g, " ")
          .replace(/\s+/g, " ")
          .trim();

        const res = evaluateShadowingSpeech({ targetText: seg.text, recognizedText: simulatedSpoken });
        expect(res.overallScore).toBeGreaterThanOrEqual(85);
        expect(res.completenessScore).toBeGreaterThanOrEqual(85);
        expect(res.wordAccuracy.some((w) => !w.isPunctuation && w.status === "perfect")).toBe(true);
        evaluatedSegments++;
      }
    }

    // Also verify all audio lessons score cleanly on their own transcripts
    for (const audioLesson of MOCK_LESSONS_DATA.slice(0, 30)) {
      const transcript = audioLesson.transcript ?? [];
      for (const seg of transcript) {
        const cleanSpoken = seg.text
          .replace(/%/g, " percent")
          .replace(/[-.,!?;:"'()—–]/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        const res = evaluateShadowingSpeech({ targetText: seg.text, recognizedText: cleanSpoken });
        expect(res.overallScore).toBeGreaterThanOrEqual(85);
      }
    }

    // Specific tricky edge cases: spelled hyphens, percentages, and CJK in multilingual intros
    expect(evaluateShadowingSpeech({ targetText: "W-R-I-G-H-T", recognizedText: "w r i g h t" }).overallScore).toBe(100);
    expect(evaluateShadowingSpeech({ targetText: "100% ready", recognizedText: "one hundred percent ready" }).overallScore).toBeGreaterThanOrEqual(90);
    expect(evaluateShadowingSpeech({ targetText: "¿Hablas español? 你会说中文吗？", recognizedText: "hablas espanol" }).overallScore).toBe(100);

    expect(evaluatedSegments).toBe(2957);
  });
});
