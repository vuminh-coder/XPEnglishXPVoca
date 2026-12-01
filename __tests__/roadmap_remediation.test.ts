import { describe, it, expect } from "vitest";
import {
  CURATED_ROADMAP_STEPS,
  parseRoadmapUrlContext,
  buildRoadmapReturnUrl,
  applyTranscriptClipLimit,
  isAuthenticatedRoadmapUser,
} from "@/features/roadmap";
import { MOCK_LESSONS_DATA } from "@/features/listening/data/listeningMockData";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";
import { ROADMAP_CURATED_AUDIO_LESSONS } from "@/features/listening/data/roadmapCuratedAudioLessons";
import {
  ROADMAP_PASSAGES_DATA,
  ALL_READING_PASSAGES_DATA,
  findReadingPassageById,
} from "@/features/reading";
import { CHECKPOINT_PASS_PERCENT } from "@/features/practice/hooks/usePracticeSession";
import { hasNegativeToastIntent } from "@/shared/components/ui/Toast";

function extractQueryParam(url: string, key: string): string | null {
  const qIndex = url.indexOf("?");
  if (qIndex === -1) return null;
  const params = new URLSearchParams(url.slice(qIndex + 1));
  return params.get(key);
}

describe("Roadmap Stages Remediation & Content Alignment", () => {
  it("1. Maps every Unit (1-24) Stage 4 & Stage 5 to valid A1/A2 lessons with zero Unit self-duplication", () => {
    const units = Array.from({ length: 24 }, (_, i) => i + 1);

    units.forEach((uNum) => {
      const unitSteps = CURATED_ROADMAP_STEPS.filter((s) => s.unitNumber === uNum);
      expect(unitSteps).toHaveLength(6);

      const stage4 = unitSteps.find((s) => s.skillType === "LISTENING")!;
      const stage5 = unitSteps.find(
        (s) => s.skillType === "STORY" || s.skillType === "SPEAKING"
      )!;
      expect(stage4).toBeDefined();
      expect(stage5).toBeDefined();

      const stage4Id = extractQueryParam(stage4.practicePath, "id");
      expect(stage4Id, `Unit ${uNum} Stage 4 missing id`).toBeTruthy();

      const audio4 = MOCK_LESSONS_DATA.find((l) => l.id === stage4Id);
      const video4 = MOCK_VIDEO_LESSONS.find((v) => v.id === stage4Id);
      expect(
        Boolean(audio4 || video4),
        `Unit ${uNum} Stage 4 lesson "${stage4Id}" not found in catalog`
      ).toBe(true);

      if (audio4) {
        expect(stage4.practicePath.startsWith("/study/listening-speaking/audio?")).toBe(true);
        expect(audio4.level).toBe("Easy");
        expect(audio4.id.startsWith("listen_toeic_")).toBe(false);
      }
      if (video4) {
        expect(stage4.practicePath.startsWith("/study/listening-speaking/video?")).toBe(true);
        expect(["A1", "A2"]).toContain(video4.cefrLevel);
        expect(extractQueryParam(stage4.practicePath, "clipLimit")).toBe("12");
      }

      if (stage5.skillType === "SPEAKING") {
        const stage5Id = extractQueryParam(stage5.practicePath, "id");
        expect(stage5Id, `Unit ${uNum} Stage 5 Shadowing missing id`).toBeTruthy();
        expect(stage5Id).not.toBe(stage4Id);

        const audio5 = MOCK_LESSONS_DATA.find((l) => l.id === stage5Id);
        expect(
          audio5,
          `Unit ${uNum} Stage 5 Shadowing "${stage5Id}" missing in MOCK_LESSONS_DATA`
        ).toBeDefined();
        expect(audio5?.level).toBe("Easy");
      } else {
        const pathBeforeQuery = stage5.practicePath.split("?")[0];
        const passageId = pathBeforeQuery.split("/").pop() || "";
        const passage = findReadingPassageById(passageId);
        expect(
          passage,
          `Unit ${uNum} Stage 5 Reading "${passageId}" missing in catalog`
        ).toBeDefined();
        expect(["A1", "A2"]).toContain(passage?.level);
      }
    });
  });

  it("2. Validates ROADMAP_CURATED_AUDIO_LESSONS (26 lessons x 10 sentences) and ROADMAP_PASSAGES_DATA (r41..r48)", () => {
    expect(ROADMAP_CURATED_AUDIO_LESSONS).toHaveLength(26);
    ROADMAP_CURATED_AUDIO_LESSONS.forEach((lesson) => {
      expect(lesson.level).toBe("Easy");
      expect(lesson.transcript?.length).toBe(10);
      expect(lesson.vocabularyList?.length).toBeGreaterThanOrEqual(4);
      expect(lesson.quizzes?.length).toBeGreaterThanOrEqual(3);
    });

    expect(ROADMAP_PASSAGES_DATA).toHaveLength(8);
    expect(ALL_READING_PASSAGES_DATA).toHaveLength(48);
    ROADMAP_PASSAGES_DATA.forEach((passage) => {
      const actualWords = passage.passage.trim().split(/\s+/).filter(Boolean).length;
      expect(passage.wordCount).toBe(actualWords);
      expect(["A1", "A2"]).toContain(passage.level);
      expect(passage.questions.length).toBeGreaterThanOrEqual(3);
      passage.questions.forEach((q) => {
        expect(q.options).toHaveLength(4);
        expect([0, 1, 2, 3]).toContain(q.correct);
      });
    });
  });

  it("3. Parses URL context, builds /roadmap?unit=N return links, and applies clipLimit cleanly", () => {
    const sp = new URLSearchParams("id=vid_airport_checkin&theme=t_basic_airport_station_travel&unit=24&part=1&totalParts=2&clipLimit=12");
    const ctx = parseRoadmapUrlContext(sp);
    expect(ctx).toEqual({
      unitNumber: 24,
      themeId: "t_basic_airport_station_travel",
      part: 1,
      totalParts: 2,
      clipLimit: 12,
      isFromRoadmap: true,
    });

    expect(buildRoadmapReturnUrl(ctx.unitNumber)).toBe("/roadmap?unit=24");
    expect(buildRoadmapReturnUrl("5")).toBe("/roadmap?unit=5");
    expect(buildRoadmapReturnUrl(undefined)).toBe("/roadmap");
    expect(buildRoadmapReturnUrl(null)).toBe("/roadmap");

    const mockLongLesson = {
      id: "vid_mock",
      transcript: Array.from({ length: 30 }, (_, idx) => ({ id: idx + 1, text: `Line ${idx + 1}` })),
      totalSentences: 30,
    };
    const clipped = applyTranscriptClipLimit(mockLongLesson, 12);
    expect(clipped?.transcript).toHaveLength(12);
    expect(clipped?.totalSentences).toBe(12);

    const uncut = applyTranscriptClipLimit(mockLongLesson, undefined);
    expect(uncut?.transcript).toHaveLength(30);
  });

  it("4. Enforces 70% checkpoint threshold, auth guard, and Toast negative-intent classification", () => {
    expect(CHECKPOINT_PASS_PERCENT).toBe(70);

    expect(isAuthenticatedRoadmapUser(null)).toBe(false);
    expect(isAuthenticatedRoadmapUser("local_user")).toBe(false);
    expect(isAuthenticatedRoadmapUser("guest_user")).toBe(false);
    expect(isAuthenticatedRoadmapUser("guest_abc123")).toBe(false);
    expect(isAuthenticatedRoadmapUser("usr_998877")).toBe(true);

    expect(
      hasNegativeToastIntent({
        type: "warning",
        title: "Chưa hoàn thành câu hỏi",
        message: "Vui lòng chọn đáp án trước khi nộp bài!",
      })
    ).toBe(true);
    expect(
      hasNegativeToastIntent({
        type: "warning",
        title: "Chặng học đang tạm khóa",
        message: "Hãy hoàn thành chặng trước đó để mở khóa bước này.",
      })
    ).toBe(true);
    expect(
      hasNegativeToastIntent({
        type: "success",
        title: "Hoàn thành xuất sắc!",
        message: "Bạn đã mở khóa chặng kế tiếp.",
      })
    ).toBe(false);
  });
});
