import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { ALL_MAPPED_AUDIO_LESSON_IDS } from "@/features/listening/data/audioCatalogTaxonomy";
import {
  BUNDLED_AUDIO_COVER_IDS,
  getAudioCoverImagePath,
  getLessonCoverImage,
} from "@/shared/utils/lessonImageMapper";

const AUDIO_DIR = path.resolve(process.cwd(), "public/images/audio");

function readPngDimensions(filePath: string): { width: number; height: number } {
  const fd = fs.openSync(filePath, "r");
  try {
    const buf = Buffer.alloc(24);
    fs.readSync(fd, buf, 0, 24, 0);
    // PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
    const isPng = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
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

describe("Audio Studio local 640x400 PNG cover images", () => {
  it("maps every static Audio Studio catalog lesson to its own unique local PNG", () => {
    const seen = new Set<string>();

    for (const id of ALL_MAPPED_AUDIO_LESSON_IDS) {
      expect(BUNDLED_AUDIO_COVER_IDS.has(id)).toBe(true);
      const lesson = MOCK_LESSONS_DATA.find((l) => l.id === id);
      expect(lesson).toBeDefined();

      const resolved = getLessonCoverImage({
        id,
        title: lesson?.title,
        category: lesson?.category,
        tags: lesson?.tags,
      });

      expect(resolved).toBe(`/images/audio/${id}.png`);
      expect(seen.has(resolved)).toBe(false);
      seen.add(resolved);
    }

    expect(seen.size).toBe(ALL_MAPPED_AUDIO_LESSON_IDS.length);
  });

  it("overrides stale seeded Unsplash URLs on Audio Studio lessons with local PNG covers", () => {
    const resolved = getLessonCoverImage({
      id: "listen_toeic_q3_101",
      title: "Hotel Housekeeping Quality Audit & Room Inspections",
      category: "TOEIC Part 4",
      imageUrl: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800",
    });

    expect(resolved).toBe("/images/audio/listen_toeic_q3_101.png");
    expect(getAudioCoverImagePath("toeic-p3-01")).toBe("/images/audio/toeic-p3-01.png");
    expect(getAudioCoverImagePath("toeic-p1-02")).toBe("/images/audio/toeic-p1-02.png");
  });

  it("verifies every bundled PNG file exists on disk as compressed 640x400 PNG", () => {
    expect(fs.existsSync(AUDIO_DIR)).toBe(true);
    const pngFiles = fs.readdirSync(AUDIO_DIR).filter((name) => name.endsWith(".png"));
    expect(pngFiles.length).toBe(BUNDLED_AUDIO_COVER_IDS.size);

    for (const id of BUNDLED_AUDIO_COVER_IDS) {
      const filePath = path.join(AUDIO_DIR, `${id}.png`);
      expect(fs.existsSync(filePath)).toBe(true);

      const stats = fs.statSync(filePath);
      expect(stats.size).toBeGreaterThan(5_000);
      expect(stats.size).toBeLessThan(350_000);

      const dims = readPngDimensions(filePath);
      expect(dims).toEqual({ width: 640, height: 400 });
    }
  });
});
