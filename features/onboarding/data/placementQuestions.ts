export type QuestionDifficulty = "easy" | "medium" | "hard";
export type OnboardingExamTarget = "TOEIC" | "IELTS" | "GENERAL";
export type PlacementLevelCode = "Beginner" | "Intermediate" | "Advanced";

export interface PublicPlacementQuestion {
  id: number;
  text: string;
  options: readonly [string, string, string, string];
  difficulty: QuestionDifficulty;
  topic: string;
}

/**
 * Client-safe placement question bank (deliberately omits answer key and explanations
 * so the canonical grading & XP logic stays server-authoritative).
 */
export const PUBLIC_PLACEMENT_QUESTIONS: readonly PublicPlacementQuestion[] = [
  {
    id: 1,
    text: "She ___ to school every morning.",
    options: ["go", "goes", "going", "gone"],
    difficulty: "easy",
    topic: "Thì hiện tại đơn",
  },
  {
    id: 2,
    text: "I have ___ finished my homework.",
    options: ["already", "yet", "still", "since"],
    difficulty: "easy",
    topic: "Thì hiện tại hoàn thành",
  },
  {
    id: 3,
    text: "The book ___ on the table when I came in.",
    options: ["is", "was", "were", "been"],
    difficulty: "easy",
    topic: "Hòa hợp chủ ngữ – quá khứ đơn",
  },
  {
    id: 4,
    text: "If I ___ you, I would accept the offer.",
    options: ["am", "was", "were", "be"],
    difficulty: "medium",
    topic: "Câu điều kiện loại 2",
  },
  {
    id: 5,
    text: "He suggested that she ___ harder.",
    options: ["study", "studies", "studied", "studying"],
    difficulty: "medium",
    topic: "Thức giả định (Subjunctive)",
  },
  {
    id: 6,
    text: "By the time we arrived, they ___.",
    options: ["left", "have left", "had left", "were leaving"],
    difficulty: "medium",
    topic: "Thì quá khứ hoàn thành",
  },
  {
    id: 7,
    text: "The more you practice, the ___ you become.",
    options: ["good", "better", "best", "well"],
    difficulty: "medium",
    topic: "Cấu trúc so sánh kép",
  },
  {
    id: 8,
    text: "___ the heavy rain, the match continued.",
    options: ["Although", "Despite", "However", "Because"],
    difficulty: "hard",
    topic: "Liên từ chỉ sự nhượng bộ",
  },
  {
    id: 9,
    text: "She insisted on ___ the project herself.",
    options: ["complete", "completing", "completed", "to complete"],
    difficulty: "hard",
    topic: "Danh động từ sau giới từ",
  },
  {
    id: 10,
    text: "Had I known earlier, I ___ differently.",
    options: ["would act", "would have acted", "acted", "had acted"],
    difficulty: "hard",
    topic: "Đảo ngữ điều kiện loại 3",
  },
] as const;

export interface ExamGoalConfig {
  id: OnboardingExamTarget;
  label: string;
  shortDesc: string;
  scoreLabel: string;
  scores: readonly { value: number; label: string }[];
  defaultScore: number;
}

export const ONBOARDING_EXAM_CONFIGS: readonly ExamGoalConfig[] = [
  {
    id: "TOEIC",
    label: "Chứng chỉ TOEIC",
    shortDesc: "Nghe hiểu & Đọc hiểu văn phòng",
    scoreLabel: "Mục tiêu điểm TOEIC",
    scores: [
      { value: 550, label: "550+" },
      { value: 650, label: "650+" },
      { value: 750, label: "750+" },
      { value: 850, label: "850+" },
    ],
    defaultScore: 750,
  },
  {
    id: "IELTS",
    label: "Chứng chỉ IELTS",
    shortDesc: "4 kỹ năng học thuật & phát âm chuẩn",
    scoreLabel: "Mục tiêu Band IELTS",
    scores: [
      { value: 6, label: "Band 6.0" },
      { value: 7, label: "Band 7.0" },
      { value: 8, label: "Band 8.0" },
    ],
    defaultScore: 7,
  },
  {
    id: "GENERAL",
    label: "Giao tiếp & Thực chiến",
    shortDesc: "Từ vựng đời sống, phản xạ nghe nói & Video",
    scoreLabel: "Số từ vựng mục tiêu mỗi ngày",
    scores: [
      { value: 10, label: "10 từ/ngày" },
      { value: 15, label: "15 từ/ngày" },
      { value: 20, label: "20 từ/ngày" },
    ],
    defaultScore: 15,
  },
] as const;

export const WEEKLY_HOURS_OPTIONS = [
  { value: 3, label: "3 giờ/tuần", dailyMinutes: 25 },
  { value: 5, label: "5 giờ/tuần", dailyMinutes: 45 },
  { value: 8, label: "8 giờ/tuần", dailyMinutes: 60 },
  { value: 12, label: "12+ giờ/tuần", dailyMinutes: 90 },
] as const;

export const LEVEL_METADATA: Record<
  PlacementLevelCode,
  {
    levelCode: PlacementLevelCode;
    cefrRange: string;
    labelVn: string;
    summaryVn: string;
    recommendedStartPath: string;
    recommendedStartLabel: string;
  }
> = {
  Beginner: {
    levelCode: "Beginner",
    cefrRange: "A1 / A2",
    labelVn: "Cơ Bản (A1–A2)",
    summaryVn:
      "Nền tảng khởi đầu vững chắc. Hệ thống ưu tiên Oxford 3000 cốt lõi, ngữ pháp nền và bài nghe Dictation tốc độ chậm.",
    recommendedStartPath: "/vocabulary",
    recommendedStartLabel: "Học bộ từ vựng nền tảng",
  },
  Intermediate: {
    levelCode: "Intermediate",
    cefrRange: "B1 / B2",
    labelVn: "Trung Cấp (B1–B2)",
    summaryVn:
      "Nền tảng ngữ pháp và vốn từ khá tốt. Lộ trình tập trung tăng tốc từ vựng chuyên đề, nghe chép video YouTube và hội thoại AI.",
    recommendedStartPath: "/study/listening-speaking?mode=dictation",
    recommendedStartLabel: "Luyện nghe Dictation & Từ vựng B2",
  },
  Advanced: {
    levelCode: "Advanced",
    cefrRange: "C1 / C2",
    labelVn: "Nâng Cao (C1–C2)",
    summaryVn:
      "Năng lực ngôn ngữ sắc bén. Lộ trình mở khóa chuỗi bài IELTS học thuật, Shadowing tốc độ bản ngữ và đấu trường PvP.",
    recommendedStartPath: "/study/listening-speaking?mode=shadowing",
    recommendedStartLabel: "Thử thách Shadowing & IELTS",
  },
};
