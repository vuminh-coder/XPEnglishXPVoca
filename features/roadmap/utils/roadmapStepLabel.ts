import { ZiczacPathStep } from "../types";

/**
 * Returns a concise side label for a step node so it stays readable at >= 12px
 * without mid-word truncation inside the sticky Unit section (since the Unit header
 * already displays the Unit topic name). Full title remains in aria-label & Popover.
 */
export function getConciseStepLabel(
  step: Pick<ZiczacPathStep, "title" | "skillType" | "isCheckpoint" | "unitNumber" | "stepNumber">
): string {
  if (step.isCheckpoint) {
    return step.stepNumber === 144 ? "Tổng kết lộ trình" : `Thi thử Unit ${step.unitNumber}`;
  }

  switch (step.skillType) {
    case "VOCAB":
      return "Từ vựng cốt lõi";
    case "MATCH":
      return "Nối cặp từ";
    case "SENTENCE":
      return "Ghép thành câu";
    case "LISTENING":
      return "Nghe chính tả";
    case "SPEAKING":
      return "Luyện nói AI";
    case "STORY":
      return "Đọc hiểu truyện";
    default: {
      const stripped = step.title.split(":")[0]?.trim();
      return stripped || step.title;
    }
  }
}
