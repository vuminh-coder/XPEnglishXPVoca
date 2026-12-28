import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { MOCK_EXAM_PAPERS } from "@/features/exam-prep/data/exam-papers";
import {
  BUNDLED_EXAM_COVER_IDS,
  getExamCoverImage,
  getExamCoverImagePath,
} from "@/features/exam-prep/utils/examImageMapper";

const EXAMS_DIR = path.resolve(process.cwd(), "public/images/exams");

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

describe("Exam Prep local 640x400 PNG cover images", () => {
  it("maps all 39 Exam Prep papers to unique local PNG files", () => {
    expect(MOCK_EXAM_PAPERS.length).toBe(39);
    const seen = new Set<string>();

    for (const exam of MOCK_EXAM_PAPERS) {
      expect(BUNDLED_EXAM_COVER_IDS.has(exam.id)).toBe(true);
      const resolved = getExamCoverImage(exam);
      expect(resolved).toBe(`/images/exams/${exam.id}.png`);
      expect(getExamCoverImagePath(exam.id)).toBe(resolved);
      expect(seen.has(resolved)).toBe(false);
      seen.add(resolved);
    }

    expect(seen.size).toBe(39);
  });

  it("provides deterministic local PNG fallbacks for custom dynamic exams", () => {
    expect(getExamCoverImage({ id: "custom_toeic_1", type: "TOEIC_LR", title: "Mock" })).toBe(
      "/images/exams/toeic_lr_2026_01.png"
    );
    expect(getExamCoverImage({ id: "custom_ielts_1", type: "IELTS_SPEAKING", title: "Speak" })).toBe(
      "/images/exams/ielts_speaking_pro_01.png"
    );
    expect(getExamCoverImage({ id: "custom_ielts_2", type: "IELTS_WRITING", title: "Write" })).toBe(
      "/images/exams/ielts_writing_master_01.png"
    );
  });

  it("verifies all 39 bundled PNGs exist on disk at 640x400 with zero legacy files", () => {
    expect(fs.existsSync(EXAMS_DIR)).toBe(true);
    const entries = fs.readdirSync(EXAMS_DIR);
    expect(entries.length).toBe(39);

    for (const id of BUNDLED_EXAM_COVER_IDS) {
      const filePath = path.join(EXAMS_DIR, `${id}.png`);
      expect(fs.existsSync(filePath)).toBe(true);

      const stats = fs.statSync(filePath);
      expect(stats.size).toBeGreaterThan(5_000);
      expect(stats.size).toBeLessThan(350_000);

      const dims = readPngDimensions(filePath);
      expect(dims).toEqual({ width: 640, height: 400 });
    }
  });
});
