import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { BUNDLED_AUDIO_COVER_IDS } from "@/shared/utils/lessonImageMapper";
import {
  AUDIO_LESSON_TOPIC_MAP,
  AUDIO_TOPIC_META,
  buildAudioModeIsolationAndConditions,
  matchesAudioLevelFilter,
  prioritizeCuratedLessonsFirst,
  resolveAudioTopicSlug,
  sanitizeAudioUrlForClient,
} from "@/features/listening/data/audioCatalogTaxonomy";
import { CANONICAL_VOCAB_POS } from "@/features/listening/utils/listeningParser";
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
    expect(MOCK_LESSONS_DATA.length).toBeGreaterThanOrEqual(195);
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

  it("enforces Wave 1-4 pedagogical & balance invariants (accents, canonical POS, enriched vocab, 2+ grammarNotes, clean wordTimings, 8-topic balance)", () => {
    const allowedAccents = new Set(["en-US", "en-GB", "en-AU"]);
    const badAccents: string[] = [];
    const badPos: string[] = [];
    const unenrichedVocab: string[] = [];
    const missingGrammar: string[] = [];
    const badTimingOverlap: string[] = [];
    const uppercaseIpaHits: string[] = [];

    const topicMatrix: Record<
      string,
      { total: number; easy: number; int: number; hardAdv: number; gb: number; au: number }
    > = {};
    for (const slug of Object.keys(AUDIO_TOPIC_META)) {
      topicMatrix[slug] = { total: 0, easy: 0, int: 0, hardAdv: 0, gb: numberOrZero(0), au: 0 };
    }

    function numberOrZero(n: number) {
      return n;
    }

    for (const lesson of MOCK_LESSONS_DATA) {
      if (!lesson.accent || !allowedAccents.has(lesson.accent)) {
        badAccents.push(`${lesson.id}:${lesson.accent}`);
      }

      const slug = resolveAudioTopicSlug(lesson);
      const bucket = topicMatrix[slug];
      if (bucket) {
        bucket.total += 1;
        if (matchesAudioLevelFilter(lesson.level, "A1-A2")) bucket.easy += 1;
        if (matchesAudioLevelFilter(lesson.level, "B1-B2")) bucket.int += 1;
        if (matchesAudioLevelFilter(lesson.level, "C1-C2")) bucket.hardAdv += 1;
        if (lesson.accent === "en-GB") bucket.gb += 1;
        if (lesson.accent === "en-AU") bucket.au += 1;
      }

      const vocab = lesson.vocabularyList || lesson.vocabList || lesson.vocabulary || [];
      for (const v of vocab) {
        if (!v.pos || !CANONICAL_VOCAB_POS.has(v.pos)) {
          badPos.push(`${lesson.id}:${v.word}:${v.pos}`);
        }
        if (!v.detailMeaning || v.detailMeaning.trim().length < 10 || !Array.isArray(v.collocations) || v.collocations.length < 2) {
          unenrichedVocab.push(`${lesson.id}:${v.word}`);
        }
      }

      const transcriptIds = new Set((lesson.transcript || []).map((s) => s.sentenceId).filter(Boolean));
      const notes = lesson.grammarNotes || [];
      if (notes.length < 2 || notes.some((g) => !g.title || !g.explanation || !g.example || (g.sentenceId && !transcriptIds.has(g.sentenceId)))) {
        missingGrammar.push(lesson.id);
      }

      for (const s of lesson.transcript || []) {
        if (/[A-Z]/.test(s.ipa || "")) {
          uppercaseIpaHits.push(`${lesson.id}:${s.sentenceId}`);
        }
        const wt = s.wordTimings || [];
        for (let i = 0; i < wt.length; i++) {
          if (wt[i].end <= wt[i].start) {
            badTimingOverlap.push(`${lesson.id}:${s.sentenceId}:w${i}`);
          }
          if (i > 0 && wt[i].start < wt[i - 1].end) {
            badTimingOverlap.push(`${lesson.id}:${s.sentenceId}:overlap${i}`);
          }
        }
        if (wt.length >= 4 && wt.every((t) => t.end - t.start === 340)) {
          badTimingOverlap.push(`${lesson.id}:${s.sentenceId}:uniform340`);
        }
      }
    }

    expect(badAccents).toEqual([]);
    expect(badPos).toEqual([]);
    expect(unenrichedVocab).toEqual([]);
    expect(missingGrammar).toEqual([]);
    expect(uppercaseIpaHits).toEqual([]);
    expect(badTimingOverlap).toEqual([]);

    for (const [slug, stats] of Object.entries(topicMatrix)) {
      expect(stats.total, `${slug} total`).toBeGreaterThanOrEqual(19);
      expect(stats.easy, `${slug} A1-A2`).toBeGreaterThanOrEqual(2);
      expect(stats.int, `${slug} B1-B2`).toBeGreaterThanOrEqual(10);
      expect(stats.hardAdv, `${slug} C1-C2`).toBeGreaterThanOrEqual(2);
      expect(stats.gb, `${slug} en-GB`).toBeGreaterThanOrEqual(4);
      expect(stats.au, `${slug} en-AU`).toBeGreaterThanOrEqual(4);
    }
  });
});
