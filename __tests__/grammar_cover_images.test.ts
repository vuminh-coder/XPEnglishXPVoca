import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { GRAMMAR_TOPICS } from "@/features/grammar/data/grammarTopics";
import {
  BUNDLED_GRAMMAR_IMAGE_IDS,
  getGrammarCoverImage,
} from "@/features/grammar/utils/grammarImageMapper";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe("Grammar Catalog Local .png Covers", () => {
  const grammarImgDir = path.join(process.cwd(), "public", "images", "grammar");

  it("maps every single one of the 60 GRAMMAR_TOPICS to an existing 640x400 local .png asset under 300KB", () => {
    expect(GRAMMAR_TOPICS.length).toBe(60);
    expect(BUNDLED_GRAMMAR_IMAGE_IDS.size).toBe(60);

    for (const topic of GRAMMAR_TOPICS) {
      const url = getGrammarCoverImage(topic);
      expect(url).toBe(`/images/grammar/${topic.id}.png`);

      const absPath = path.join(grammarImgDir, `${topic.id}.png`);
      expect(fs.existsSync(absPath), `Missing PNG for ${topic.id}`).toBe(true);

      const stat = fs.statSync(absPath);
      expect(stat.size).toBeGreaterThan(5_000);
      expect(stat.size).toBeLessThan(300_000);

      const header = fs.readFileSync(absPath).subarray(0, 24);
      expect(header.subarray(0, 8).equals(PNG_MAGIC), `${topic.id}.png is not valid PNG`).toBe(true);
      expect(header.readUInt32BE(16)).toBe(640);
      expect(header.readUInt32BE(20)).toBe(400);
    }
  });

  it("cleans out unused legacy .svg files in public/images/grammar", () => {
    const files = fs.readdirSync(grammarImgDir);
    const svgFiles = files.filter((f) => f.endsWith(".svg"));
    expect(svgFiles).toHaveLength(0);
  });

  it("normalizes hyphenated IDs and provides valid fallback PNGs by CEFR level", () => {
    expect(getGrammarCoverImage({ id: "present-simple", level: "basic" })).toBe(
      "/images/grammar/present_simple.png"
    );
    expect(getGrammarCoverImage({ id: "custom_db_topic", level: "basic" })).toBe(
      "/images/grammar/present_simple.png"
    );
    expect(getGrammarCoverImage({ id: "custom_db_topic", level: "intermediate" })).toBe(
      "/images/grammar/perfect_present.png"
    );
    expect(getGrammarCoverImage({ id: "custom_db_topic", level: "advanced" })).toBe(
      "/images/grammar/noun_clauses_advanced.png"
    );
  });
});
