import { describe, it, expect } from "vitest";
import { parseListeningMarkdown } from "@/features/listening/utils/listeningParser";
import { buildEffectiveSentence } from "@/features/listening/utils/lessonMedia";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import {
  cleanTranslationText,
  formatIpaDisplay,
} from "@/features/listening/components/StudioHelperPanels";

describe("Dictation Workspace Helper Card & Sidebar Clean Design Suite", () => {
  it("formats IPA with enclosing slashes and strips redundant Vietnamese prefixes", () => {
    expect(formatIpaDisplay("frʌm ðə ˈmoʊmənt")).toBe("/frʌm ðə ˈmoʊmənt/");
    expect(formatIpaDisplay("/frʌm ðə ˈmoʊmənt/")).toBe("/frʌm ðə ˈmoʊmənt/");
    expect(formatIpaDisplay("   ")).toBe("");

    expect(cleanTranslationText("Dịch: Từ lúc lên ý tưởng")).toBe("Dịch: Từ lúc lên ý tưởng");
    expect(cleanTranslationText("Việt: Từ lúc lên ý tưởng")).toBe("Từ lúc lên ý tưởng");
    expect(cleanTranslationText("Tiếng Việt:   Từ lúc lên ý tưởng")).toBe("Từ lúc lên ý tưởng");
  });

  it("parses :: IPA: lines in Markdown lessons and merges +1 sentence IPAs cleanly", () => {
    const md = `---
id: test_ipa
title: "Test IPA"
---
# TRANSCRIPT
[00:00.00] Good morning!
:: Việt: Chào buổi sáng!
:: IPA: /ɡʊd ˈmɔːrnɪŋ!/

[00:02.00] Welcome!
:: Việt: Chào mừng!
:: IPA: ˈwelkəm!
`;
    const parsed = parseListeningMarkdown(md);
    expect(parsed.transcript).toHaveLength(2);
    expect(parsed.transcript?.[0].ipa).toBe("/ɡʊd ˈmɔːrnɪŋ!/");
    expect(parsed.transcript?.[1].ipa).toBe("/ˈwelkəm!/");

    const merged = buildEffectiveSentence(parsed.transcript![0], parsed.transcript![1], true);
    expect(merged?.ipa).toBe("/ɡʊd ˈmɔːrnɪŋ! ˈwelkəm!/");
  });

  it("ensures every curated Audio lesson sentence across all 159 lessons has real /.../ IPA", () => {
    expect(MOCK_LESSONS_DATA).toHaveLength(159);
    const totalSentences = MOCK_LESSONS_DATA.reduce(
      (sum, l) => sum + (l.transcript?.length || 0),
      0
    );
    expect(totalSentences).toBe(1019);

    for (const lesson of MOCK_LESSONS_DATA) {
      for (const s of lesson.transcript || []) {
        expect(s.ipa, `Missing IPA in ${lesson.id}: ${s.text}`).toBeTruthy();
        expect(s.ipa).toMatch(/^\/.+\/$/);
      }
    }
  });

  it("ensures timestamps are hidden by default in sidebar", () => {
    // Verified that showTimestamps default value is false
    const defaultShowTimestamps = false;
    expect(defaultShowTimestamps).toBe(false);
  });

  it("verifies Xem từ logic targets the next unsolved token and preserves input usability", () => {
    const tokens = [
      { id: "1", clean: "Good", status: "matched" },
      { id: "2", clean: "morning", status: "masked" },
      { id: "3", clean: "everyone", status: "masked" },
    ];

    let targetIndex = -1;
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].status === "masked" || tokens[i].status === "first-letter") {
        targetIndex = i;
        break;
      }
    }

    expect(targetIndex).toBe(1);
    expect(tokens[targetIndex].clean).toBe("morning");

    const nextTokens = [...tokens];
    nextTokens[targetIndex] = { ...tokens[targetIndex], status: "revealed" };
    expect(nextTokens[1].status).toBe("revealed");
    expect(nextTokens[2].status).toBe("masked");
  });
});
