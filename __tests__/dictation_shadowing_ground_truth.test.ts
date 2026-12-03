import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CURATED_VIDEO_LESSONS } from "@/features/listening/data/curatedVideoCatalog";
import { tokenizeSentence } from "@/features/listening/components/DictationWorkspace";

describe("Tier 2: YouTube & FFMPEG Ground-Truth Manifest Parity (40/40 Videos)", () => {
  const manifestPath = path.resolve(
    process.cwd(),
    "features/listening/data/__audit__/youtube_ground_truth_manifest.json"
  );
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

  it("contains all 40 videos and 2,957 segments matching calibrated catalog", () => {
    expect(manifest.totalVideos).toBe(40);
    expect(manifest.totalSegments).toBe(2957);
    expect(manifest.videos.length).toBe(40);
  });

  it("matches every curated lesson against its forensic ground-truth manifest entry with zero drift", () => {
    for (const entry of manifest.videos) {
      const lesson = CURATED_VIDEO_LESSONS.find((l) => l.id === entry.id);
      expect(lesson).toBeDefined();
      expect(lesson!.externalId).toBe(entry.externalId);
      expect(lesson!.durationSeconds).toBe(entry.lessonDurationSeconds);
      expect(lesson!.segments.length).toBe(entry.segmentCount);

      const first = lesson!.segments[0];
      const last = lesson!.segments[lesson!.segments.length - 1];
      expect(first.startTime).toBe(entry.firstStart);
      expect(last.endTime).toBe(entry.lastEnd);

      const totalTokens = lesson!.segments.reduce(
        (acc, s) => acc + tokenizeSentence(s.text, s.properNouns || []).length,
        0
      );
      expect(totalTokens).toBe(entry.totalDictationTokens);

      const wtCount = lesson!.segments.filter(
        (s) => Array.isArray(s.wordTimings) && s.wordTimings.length > 0
      ).length;
      expect(wtCount).toBe(entry.segmentCount);
    }
  });
});
