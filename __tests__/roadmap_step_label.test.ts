import { describe, expect, it } from "vitest";
import { getConciseStepLabel } from "../features/roadmap/utils/roadmapStepLabel";
import { getCuratedUnitGroups } from "../features/roadmap/data/curatedRoadmapPathway";

describe("getConciseStepLabel", () => {
  it("maps standard skills to concise Vietnamese labels >= 12px friendly", () => {
    expect(
      getConciseStepLabel({
        title: "Chào Hỏi & Làm Quen: Từ vựng nền tảng",
        skillType: "VOCAB",
        isCheckpoint: false,
        unitNumber: 1,
        stepNumber: 1,
      })
    ).toBe("Từ vựng cốt lõi");

    expect(
      getConciseStepLabel({
        title: "Ghép Cặp Chào Hỏi & Làm Quen",
        skillType: "MATCH",
        isCheckpoint: false,
        unitNumber: 1,
        stepNumber: 2,
      })
    ).toBe("Nối cặp từ");

    expect(
      getConciseStepLabel({
        title: "Sắp Xếp Câu Chào Hỏi & Làm Quen",
        skillType: "SENTENCE",
        isCheckpoint: false,
        unitNumber: 1,
        stepNumber: 3,
      })
    ).toBe("Ghép thành câu");

    expect(
      getConciseStepLabel({
        title: "Nghe Chép Chào Hỏi & Làm Quen",
        skillType: "LISTENING",
        isCheckpoint: false,
        unitNumber: 1,
        stepNumber: 4,
      })
    ).toBe("Nghe chính tả");

    expect(
      getConciseStepLabel({
        title: "Phản Xạ Nói Chào Hỏi & Làm Quen",
        skillType: "SPEAKING",
        isCheckpoint: false,
        unitNumber: 1,
        stepNumber: 5,
      })
    ).toBe("Hội thoại AI");

    expect(
      getConciseStepLabel({
        title: "Đọc Hiểu Truyện: Chào Hỏi",
        skillType: "STORY",
        isCheckpoint: false,
        unitNumber: 1,
        stepNumber: 6,
      })
    ).toBe("Đọc hiểu truyện");
  });

  it("formats checkpoint labels cleanly for regular Units and final Step 144", () => {
    expect(
      getConciseStepLabel({
        title: "Cột mốc Chào Hỏi & Làm Quen",
        skillType: "CHECKPOINT",
        isCheckpoint: true,
        unitNumber: 1,
        stepNumber: 6,
      })
    ).toBe("Thi thử Unit 1");

    expect(
      getConciseStepLabel({
        title: "Tổng kết toàn bộ lộ trình 144 chặng",
        skillType: "CHECKPOINT",
        isCheckpoint: true,
        unitNumber: 24,
        stepNumber: 144,
      })
    ).toBe("Tổng kết lộ trình");
  });
});

describe("Curated Roadmap Unit Themes (AGENTS.md Rule #20)", () => {
  it("uses teal instead of decorative rose across all 24 curated Unit groups", () => {
    const units = getCuratedUnitGroups();
    expect(units).toHaveLength(24);
    const roseUnits = units.filter((u) => u.colorTheme === ("rose" as string));
    const tealUnits = units.filter((u) => u.colorTheme === "teal");
    expect(roseUnits).toHaveLength(0);
    expect(tealUnits.map((u) => u.unitNumber)).toEqual([6, 12, 18, 24]);
  });
});
