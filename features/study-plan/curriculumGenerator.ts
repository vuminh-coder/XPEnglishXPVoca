export type NormalizedExamType = "TOEIC" | "IELTS" | "GENERAL";

export interface GeneratedCurriculumTask {
  dayIndex: number;
  taskType: string;
  description: string;
  xpReward: number;
}

export function normalizeExamType(rawExam: unknown): NormalizedExamType {
  const upper = String(rawExam || "TOEIC").trim().toUpperCase();
  if (upper === "IELTS") return "IELTS";
  if (upper === "GENERAL" || upper === "COMMUNICATION") return "GENERAL";
  return "TOEIC";
}

export function clampStudyPlanTargetScore(examType: NormalizedExamType, rawScore: unknown): number {
  const parsed = typeof rawScore === "number" ? rawScore : parseFloat(String(rawScore ?? ""));
  if (examType === "IELTS") {
    const val = Number.isFinite(parsed) ? Math.round(parsed) : 7;
    return Math.max(4, Math.min(9, val));
  }
  if (examType === "GENERAL") {
    const val = Number.isFinite(parsed) ? Math.round(parsed) : 15;
    return Math.max(5, Math.min(50, val));
  }
  const val = Number.isFinite(parsed) ? Math.round(parsed) : 750;
  return Math.max(300, Math.min(990, val));
}

export function clampWeeklyHours(rawHours: unknown): number {
  const parsed = typeof rawHours === "number" ? rawHours : parseInt(String(rawHours ?? ""), 10);
  if (!Number.isFinite(parsed)) return 10;
  return Math.max(1, Math.min(40, parsed));
}

export function resolveValidTargetDate(rawDate: unknown): Date {
  if (typeof rawDate === "string" || rawDate instanceof Date) {
    const d = new Date(rawDate);
    if (!Number.isNaN(d.getTime()) && d.getTime() > Date.now() - 86400000) {
      return d;
    }
  }
  return new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
}

/**
 * Generates a structured 30-day curriculum calibrated to both target exam and evaluated CEFR tier.
 */
export function buildCurriculumTasks(
  examType: NormalizedExamType,
  currentLevel: string = "Intermediate"
): GeneratedCurriculumTask[] {
  const levelLower = currentLevel.toLowerCase();
  const isBeginner = levelLower.includes("beg") || levelLower.includes("a1") || levelLower.includes("a2");
  const isAdvanced = levelLower.includes("adv") || levelLower.includes("c1") || levelLower.includes("c2");
  const paceHint = isBeginner
    ? "tốc độ chậm, củng cố nền tảng"
    : isAdvanced
    ? "tốc độ bản ngữ, mở rộng học thuật"
    : "tăng tốc phản xạ B1–B2";

  const tasks: GeneratedCurriculumTask[] = [];

  if (examType === "TOEIC") {
    const toeicSections = [
      "Part 1: Photographs & Từ vựng Office",
      "Part 2: Question-Response & Từ vựng Marketing",
      "Part 5: Incomplete Sentences & Thì tiếng Anh",
      "Part 3: Short Conversations & Phrasal Verbs",
      "Part 4: Short Talks & Từ vựng Finance",
      "Part 6: Text Completion & Liên từ/Trạng từ",
      "Part 7: Reading Comprehension & Từ vựng Contract",
    ];

    for (let day = 1; day <= 30; day++) {
      const section = toeicSections[(day - 1) % toeicSections.length];
      let taskType = "vocabulary";
      let desc = "";
      let xp = 20;

      if (day % 3 === 1) {
        taskType = "listening";
        desc = `Luyện nghe TOEIC ${section} (${paceHint}). Hoàn thành 10 câu và chép chính tả từ khóa.`;
        xp = 25;
      } else if (day % 3 === 2) {
        taskType = "reading";
        desc = `Luyện đọc hiểu ${section}. Phân tích cấu trúc câu và lưu từ vựng mới vào SRS.`;
        xp = 25;
      } else {
        taskType = "vocabulary";
        desc = `Học 15 từ vựng & ôn Spaced Repetition chủ đề ${section.split(" & ")[1] || "Kinh tế"}.`;
        xp = 20;
      }

      tasks.push({
        dayIndex: day,
        taskType,
        description: `Ngày ${day}: ${desc}`,
        xpReward: xp,
      });
    }
    return tasks;
  }

  if (examType === "GENERAL") {
    const commTopics = [
      "Chào hỏi & Giao tiếp công sở",
      "Du lịch & Đặt dịch vụ quốc tế",
      "Thảo luận công việc & Thuyết trình ngắn",
      "Podcast & Video YouTube thực tế",
      "Thành ngữ & Phrasal Verbs thông dụng",
      "Kể chuyện & Phản xạ hội thoại AI",
      "Tổng ôn ngữ pháp & Phỏng vấn",
    ];

    for (let day = 1; day <= 30; day++) {
      const topic = commTopics[(day - 1) % commTopics.length];
      let taskType = "vocabulary";
      let desc = "";
      let xp = 20;

      if (day % 3 === 1) {
        taskType = "listening";
        desc = `Nghe chép video YouTube song ngữ (${paceHint}) chủ đề ${topic}.`;
        xp = 25;
      } else if (day % 3 === 2) {
        taskType = "speaking";
        desc = `Nhại âm Shadowing & hội thoại cùng Gia sư AI về chủ đề ${topic}.`;
        xp = 25;
      } else {
        taskType = "vocabulary";
        desc = `Ôn thẻ Flashcard SRS & luyện câu ví dụ giao tiếp thuộc chủ đề ${topic}.`;
        xp = 20;
      }

      tasks.push({
        dayIndex: day,
        taskType,
        description: `Ngày ${day}: ${desc}`,
        xpReward: xp,
      });
    }
    return tasks;
  }

  // IELTS Curriculum
  const ieltsTopics = [
    "Education & Academic Vocabulary",
    "Environment & Global Warming",
    "Technology & Artificial Intelligence",
    "Health, Diet & Exercise",
    "Work, Leisure & Careers",
    "Art, Culture & Heritage",
    "Media, Advertising & News",
  ];

  for (let day = 1; day <= 30; day++) {
    const topic = ieltsTopics[(day - 1) % ieltsTopics.length];
    let taskType = "vocabulary";
    let desc = "";
    let xp = 25;

    if (day % 4 === 1) {
      taskType = "speaking";
      desc = `Luyện nói IELTS Speaking Part 1 & 2 (${paceHint}) chủ đề ${topic}. Kiểm tra phát âm IPA.`;
      xp = 30;
    } else if (day % 4 === 2) {
      taskType = "writing";
      desc = `Luyện viết IELTS Writing Task 1/2: Viết đoạn phân tích học thuật về ${topic}.`;
      xp = 30;
    } else if (day % 4 === 3) {
      taskType = "reading";
      desc = `Luyện đọc hiểu IELTS Reading: Skimming & Scanning bài viết về ${topic}.`;
      xp = 25;
    } else {
      taskType = "vocabulary";
      desc = `Học 15 từ vựng học thuật & ôn Flashcard SRS chủ đề ${topic}.`;
      xp = 20;
    }

    tasks.push({
      dayIndex: day,
      taskType,
      description: `Ngày ${day}: ${desc}`,
      xpReward: xp,
    });
  }

  return tasks;
}
