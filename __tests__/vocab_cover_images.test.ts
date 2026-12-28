import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { CURATED_VOCABULARY_THEMES } from "@/features/vocabulary/data/vocabularyCatalogTaxonomy";
import {
  BUNDLED_VOCAB_THEME_IDS,
  getThemeCoverImage,
  getVocabCoverImagePath,
} from "@/features/vocabulary/utils/themeImageMapper";

const VOCAB_DIR = path.resolve(process.cwd(), "public/images/vocab");

function readPngDimensions(filePath: string): { width: number; height: number } {
  const fd = fs.openSync(filePath, "r");
  try {
    const buf = Buffer.alloc(24);
    fs.readSync(fd, buf, 0, 24, 0);
    const isPng = buf
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    if (!isPng) {
      throw new Error(`Not a valid PNG signature: ${filePath}`);
    }
    return {
      width: buf.readUInt32BE(16),
      height: buf.readUInt32BE(20),
    };
  } finally {
    fs.closeSync(fd);
  }
}

describe("Vocabulary Hub local 640x400 PNG cover images", () => {
  it("maps every curated Vocabulary theme (219) to its own unique local PNG", () => {
    expect(CURATED_VOCABULARY_THEMES.length).toBe(219);
    const seen = new Set<string>();

    for (const theme of CURATED_VOCABULARY_THEMES) {
      expect(BUNDLED_VOCAB_THEME_IDS.has(theme.id)).toBe(true);
      const resolved = getThemeCoverImage(theme);
      expect(resolved).toBe(`/images/vocab/${theme.id}.png`);
      expect(getVocabCoverImagePath(theme.id)).toBe(resolved);
      expect(seen.has(resolved)).toBe(false);
      seen.add(resolved);
    }

    expect(seen.size).toBe(219);
  });

  it("falls back cleanly to HTTPS semantic covers for custom admin DB themes", () => {
    const customUrl = getThemeCoverImage({
      id: "custom_admin_theme_01",
      name: "Ẩm thực đường phố",
      nameEn: "Street Food Specials",
    });
    expect(customUrl).toMatch(/^https:\/\//);
    expect(getVocabCoverImagePath("custom_admin_theme_01")).toBeNull();
  });

  it("verifies all 219 PNG files exist on disk with 640x400 dimensions and no orphans", () => {
    expect(fs.existsSync(VOCAB_DIR)).toBe(true);
    const files = fs.readdirSync(VOCAB_DIR).filter((name) => name.endsWith(".png"));
    expect(files.length).toBe(BUNDLED_VOCAB_THEME_IDS.size);

    for (const id of BUNDLED_VOCAB_THEME_IDS) {
      const filePath = path.join(VOCAB_DIR, `${id}.png`);
      expect(fs.existsSync(filePath)).toBe(true);

      const stats = fs.statSync(filePath);
      expect(stats.size).toBeGreaterThan(5_000);
      expect(stats.size).toBeLessThan(350_000);

      const dims = readPngDimensions(filePath);
      expect(dims).toEqual({ width: 640, height: 400 });
    }
  });
});
