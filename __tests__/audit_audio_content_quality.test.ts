import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { BUNDLED_AUDIO_COVER_IDS } from "@/shared/utils/lessonImageMapper";
import {
  AUDIO_LESSON_TOPIC_MAP,
  buildAudioModeIsolationAndConditions,
  prioritizeCuratedLessonsFirst,
  resolveAudioTopicSlug,
  sanitizeAudioUrlForClient,
} from "@/features/listening/data/audioCatalogTaxonomy";
import {
  checkEquivalenceMatch,
  checkMultiWordEquivalenceMatch,
} from "@/features/listening/utils/dictationEngine";
import { cleanSpeechText } from "@/shared/utils/ttsEngine";
import {
  extractDistinctDialogueSpeakers,
  resolveSpeakerVoiceIndex,
} from "@/features/listening/utils/dialogueSpeakers";

const IRREGULAR_VOCAB_FORMS: Record<string, string[]> = {
  freeze: ["froze", "frozen"],
  sting: ["stung"],
  "lose your mind": ["lost my mind", "lost your mind"],
  "write down": ["wrote it down", "wrote down", "written down"],
  "leave someone out": ["left me out", "left out"],
  "put away": ["putting your phone away", "putting away", "put away"],
  "creep up on": ["crept up"],
  "pile up": ["piling up"],
  "mix up": ["mixed up"],
  "be supposed to": ["supposed to"],
  "put someone at ease": ["at ease"],
};

describe("Curated Audio Content Quality Gate (CI)", () => {
  it("maps every curated lesson 1:1 into the 8 Audio topics without duplicate IDs or missing PNG covers", () => {
    expect(MOCK_LESSONS_DATA.length).toBeGreaterThanOrEqual(179);
    const seenIds = new Set<string>();
    const unmapped: string[] = [];

    for (const lesson of MOCK_LESSONS_DATA) {
      expect(seenIds.has(lesson.id)).toBe(false);
      seenIds.add(lesson.id);
      if (!(lesson.id in AUDIO_LESSON_TOPIC_MAP)) {
        unmapped.push(lesson.id);
      }
      expect(resolveAudioTopicSlug(lesson)).toBe(AUDIO_LESSON_TOPIC_MAP[lesson.id]);
    }
    expect(unmapped).toEqual([]);

    for (const coverId of BUNDLED_AUDIO_COVER_IDS) {
      const filePath = path.join(process.cwd(), "public", "images", "audio", `${coverId}.png`);
      expect(fs.existsSync(filePath)).toBe(true);
      expect(fs.statSync(filePath).size).toBeGreaterThanOrEqual(2000);
    }
  });

  it("contains zero Dictation word-gluing glitches (em-dash/slash) and preserves TTS/Dictation invariants", () => {
    const emDashHits: string[] = [];
    const slashHits: string[] = [];

    for (const lesson of MOCK_LESSONS_DATA) {
      for (const s of lesson.transcript || []) {
        if (/[A-Za-z0-9][—–][A-Za-z0-9]/.test(s.text || "")) {
          emDashHits.push(`${lesson.id}: ${s.text}`);
        }
        if (/[A-Za-z]\/[A-Za-z]/.test(s.text || "")) {
          slashHits.push(`${lesson.id}: ${s.text}`);
        }
      }
    }

    expect(emDashHits).toEqual([]);
    expect(slashHits).toEqual([]);

    expect(cleanSpeechText("We save $100 — 20% off!")).toBe("We save $100, 20% off!");
    expect(checkEquivalenceMatch("neighbour", "neighbor")).toBe(true);
    expect(checkMultiWordEquivalenceMatch("should have", "should've")).toBe(true);
    expect(checkMultiWordEquivalenceMatch("high speed", "high-speed")).toBe(true);
    expect(checkEquivalenceMatch("would", "wouldn't")).toBe(false);
    expect(checkEquivalenceMatch("well", "we'll")).toBe(false);
  });

  it("enforces valid dictionary IPA without eSpeak/AM/HR/rhotic-UK regressions", () => {
    const badIpa: string[] = [];
    for (const lesson of MOCK_LESSONS_DATA) {
      const isUkAu = lesson.accent === "en-GB" || lesson.accent === "en-AU";
      for (const s of lesson.transcript || []) {
        const ipa = s.ipa || "";
        expect(ipa).toMatch(/^\/.+\/$/);
        if (/aɪ\s+ˌeɪ\s+ˈem/.test(ipa) && /\bI am\b/.test(s.text || "")) {
          badIpa.push(`${lesson.id} amAsAM`);
        }
        if (/ˈeɪˈtʃɑːr/.test(ipa)) {
          badIpa.push(`${lesson.id} HR`);
        }
        if (/[ʔɹɾ]/.test(ipa)) {
          badIpa.push(`${lesson.id} eSpeakChar`);
        }
        if (isUkAu && (/oʊ/.test(ipa) || /(?:ɜːr|ɔːr)(?![iɪeæɑɒɔʊuʌəɜˈˌ])/.test(ipa))) {
          badIpa.push(`${lesson.id} nonRhoticViolation: ${ipa}`);
        }
      }
    }
    expect(badIpa).toEqual([]);
  });

  it("aligns every vocabulary entry with its lesson transcript and example sentence", () => {
    const missingFromTranscript: string[] = [];
    const missingFromExample: string[] = [];

    for (const lesson of MOCK_LESSONS_DATA) {
      const fullLower = (lesson.transcript || [])
        .map((s) => s.text)
        .join(" ")
        .toLowerCase();
      const tokens = fullLower
        .replace(/[^a-z0-9'\-\s]/g, " ")
        .split(/\s+/)
        .filter(Boolean);
      const vocab =
        (lesson as any).vocabulary ||
        (lesson as any).vocabList ||
        (lesson as any).vocabularyList ||
        (lesson as any).vocab ||
        [];

      expect(vocab.length).toBeGreaterThanOrEqual(3);
      for (const v of vocab) {
        const rawW = String(v.word || "").trim().toLowerCase();
        const cleanW = rawW.replace(/\s*\([^)]*\)/g, "").trim();
        const first = cleanW.split(/\s+/)[0];
        const irregForms = IRREGULAR_VOCAB_FORMS[rawW] || [];

        const inTranscript =
          fullLower.includes(cleanW) ||
          irregForms.some((f) => fullLower.includes(f)) ||
          (first.length >= 4 &&
            tokens.some((t) =>
              t.startsWith(first.slice(0, Math.max(4, first.length - 1)))
            ));

        if (!inTranscript) {
          missingFromTranscript.push(`${lesson.id}:${v.word}`);
        }

        const ex = String(v.example || "").toLowerCase();
        if (ex && !ex.includes(first) && !irregForms.some((f) => ex.includes(f.split(" ")[0]))) {
          missingFromExample.push(`${lesson.id}:${v.word}`);
        }
      }
    }

    expect(missingFromTranscript).toEqual([]);
    expect(missingFromExample).toEqual([]);
  });

  it("keeps comprehension quiz options balanced across answer length and option indices", () => {
    let total = 0;
    let strictLongestCount = 0;
    const idxCounts = [0, 0, 0, 0];

    for (const lesson of MOCK_LESSONS_DATA) {
      for (const q of lesson.quizzes || []) {
        total++;
        idxCounts[q.correctIndex] = (idxCounts[q.correctIndex] || 0) + 1;
        const lens = q.options.map((o) => o.trim().length);
        const maxLen = Math.max(...lens);
        if (
          lens[q.correctIndex] === maxLen &&
          lens.filter((l) => l === maxLen).length === 1
        ) {
          strictLongestCount++;
        }
      }
    }

    expect(total).toBeGreaterThanOrEqual(550);
    expect(strictLongestCount / total).toBeLessThan(0.32);
    for (const c of idxCounts) {
      expect(c / total).toBeGreaterThan(0.18);
    }
  });

  it("enforces DB isolation, non-speech audio scrubbing, speaker determinism, and Daily Life priority ordering", () => {
    const isolation = JSON.stringify(buildAudioModeIsolationAndConditions());
    expect(isolation).toContain("toeic-p1-02");
    expect(isolation).toContain("toeic-p3-01");

    expect(
      sanitizeAudioUrlForClient(
        "https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg",
        "en-GB"
      )
    ).toBe("tts://en-GB");

    const mono = [{ speaker: "Speaker" }, { speaker: "Narrator" }];
    expect(extractDistinctDialogueSpeakers(mono)).toEqual([]);
    expect(resolveSpeakerVoiceIndex(mono, 1)).toBe(0);

    const ordered = prioritizeCuratedLessonsFirst(
      [{ id: "listen_rm_u1_greetings" }, { id: "listen_dl_011" }, { id: "listen_toeic_q3_001" }],
      "dictation"
    );
    expect(ordered.map((x) => x.id)).toEqual([
      "listen_dl_011",
      "listen_rm_u1_greetings",
      "listen_toeic_q3_001",
    ]);
  });
});
