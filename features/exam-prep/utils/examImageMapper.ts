import type { SkillType } from "@/features/exam-prep/data/exam-papers/types";

/**
 * Curated local 16:10 PNG cover assets stored in `public/images/exams/<examId>.png`.
 * Every curated Exam Prep paper resolves to its own unique, topic-matched image.
 */
export const BUNDLED_EXAM_COVER_IDS = new Set<string>([
  "toeic_lr_2026_01",
  "toeic_lr_2026_02",
  "toeic_sw_2026_01",
  "toeic_full_4k_01",
  "ielts_academic_4k_01",
  "ielts_speaking_pro_01",
  "ielts_writing_master_01",
  "ielts_academic_4k_02",
  "toeic_lr_2026_03",
  "ielts_academic_4k_03",
  "toeic_mini_speed_01",
  "ielts_academic_4k_04",
  "toeic_sw_2026_02",
  "ielts_academic_4k_05",
  "ielts_general_4k_01",
  "toeic_lr_2026_04",
  "ielts_academic_4k_06",
  "ielts_listening_sprint_01",
  "toeic_listening_master_01",
  "ielts_reading_sprint_01",
  "toeic_reading_master_01",
  "ielts_speaking_pro_02",
  "toeic_speaking_pro_01",
  "ielts_writing_master_02",
  "toeic_writing_pro_01",
  "toeic_lr_sprint_01",
  "ielts_lr_combo_01",
  "toeic_sw_2026_03",
  "ielts_sw_combo_01",
  "ielts_ls_interactive_01",
  "toeic_ls_interactive_01",
  "ielts_rw_synthesis_01",
  "toeic_rw_business_01",
  "ielts_lw_studio_01",
  "toeic_lw_workplace_01",
  "ielts_rs_studio_01",
  "toeic_rs_business_01",
  "toeic_lr_2026_05",
  "ielts_academic_4k_07",
]);

/**
 * Returns the local PNG cover path for a bundled exam ID, or `null` if dynamic/unbundled.
 */
export function getExamCoverImagePath(examId?: string | null): string | null {
  const cleanId = String(examId || "").trim();
  if (cleanId && BUNDLED_EXAM_COVER_IDS.has(cleanId)) {
    return `/images/exams/${cleanId}.png`;
  }
  return null;
}

/**
 * Resolves a fast local 16:10 `.png` cover for any exam paper (curated or dynamic DB exam).
 */
export function getExamCoverImage(exam: {
  id?: string;
  title?: string;
  type?: string;
  tags?: string[];
  supportedSkills?: SkillType[];
}): string {
  const exactPath = getExamCoverImagePath(exam.id);
  if (exactPath) {
    return exactPath;
  }

  const rawType = String(exam.type || "").toUpperCase();
  const titleLower = String(exam.title || "").toLowerCase();
  const skills = Array.isArray(exam.supportedSkills) ? exam.supportedSkills : [];
  const tags = Array.isArray(exam.tags) ? exam.tags : [];

  const isIelts = rawType.includes("IELTS") || titleLower.includes("ielts");
  const isSpeakingOnly =
    rawType === "IELTS_SPEAKING" ||
    (skills.length === 1 && skills.includes("SPEAKING")) ||
    (titleLower.includes("speaking") && !titleLower.includes("writing"));
  const isWritingOnly =
    rawType === "IELTS_WRITING" ||
    (skills.length === 1 && skills.includes("WRITING")) ||
    (titleLower.includes("writing") && !titleLower.includes("speaking"));
  const isSpeakingWriting =
    rawType === "TOEIC_SPEAKING_WRITING" ||
    (titleLower.includes("speaking") && titleLower.includes("writing"));
  const isMini = rawType === "TOEIC_MINI" || tags.includes("AI");

  const matchNum = String(exam.id || "").match(/_(\d+)$/) || titleLower.match(/(\d+)/);
  const num = Number(matchNum ? matchNum[1] : 1) || 1;

  if (isIelts) {
    if (isSpeakingOnly) return "/images/exams/ielts_speaking_pro_01.png";
    if (isWritingOnly) return "/images/exams/ielts_writing_master_01.png";
    return num % 2 === 0
      ? "/images/exams/ielts_academic_4k_02.png"
      : "/images/exams/ielts_academic_4k_01.png";
  }

  if (isSpeakingWriting) {
    return "/images/exams/toeic_sw_2026_01.png";
  }
  if (isMini) {
    return "/images/exams/toeic_mini_speed_01.png";
  }

  if (num % 3 === 1) return "/images/exams/toeic_lr_2026_01.png";
  if (num % 3 === 2) return "/images/exams/toeic_lr_2026_02.png";
  return "/images/exams/toeic_full_4k_01.png";
}
