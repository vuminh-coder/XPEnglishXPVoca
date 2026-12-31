import { MOCK_EXAM_PAPERS, ExamPaper, ExamQuestion } from "@/features/exam-prep/data/exam-papers";

const TOPIC_KEYWORD_ALIASES: Record<string, string[]> = {
  "kinh doanh": ["business", "company", "office", "meeting", "client", "budget", "sales", "marketing", "corporate", "manager"],
  "business": ["business", "company", "office", "meeting", "client", "budget", "sales", "marketing", "corporate"],
  "du lich": ["travel", "hotel", "flight", "airport", "tour", "booking", "reservation", "passenger", "museum", "train"],
  "travel": ["travel", "hotel", "flight", "airport", "tour", "booking", "reservation", "passenger"],
  "cong nghe": ["technology", "tech", "software", "digital", "system", "data", "online", "computer", "network", "ai"],
  "technology": ["technology", "tech", "software", "digital", "system", "data", "online", "computer", "network"],
  "moi truong": ["environment", "climate", "energy", "solar", "green", "ecosystem", "water", "carbon", "forest"],
  "environment": ["environment", "climate", "energy", "solar", "green", "ecosystem", "water", "carbon"],
};

function stripDiacritics(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function expandTopicTokens(rawTopic: string): string[] {
  const normalized = stripDiacritics(rawTopic);
  const tokens = new Set<string>();
  for (const [phrase, aliases] of Object.entries(TOPIC_KEYWORD_ALIASES)) {
    if (normalized.includes(phrase)) {
      aliases.forEach((a) => tokens.add(a));
    }
  }
  normalized
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3)
    .forEach((t) => tokens.add(t));
  return Array.from(tokens);
}

/**
 * Curates varied, non-duplicated exam questions directly from MOCK_EXAM_PAPERS
 * when Gemini API key is unconfigured or unavailable, matching examType & topic.
 */
export function buildCuratedFallbackExamQuestions(
  safeExamType: "TOEIC" | "IELTS",
  rawTopic: string,
  safeCount: number,
): { questions: ExamQuestion[]; paperType: ExamPaper["type"] } {
  const topicTokens = expandTopicTokens(rawTopic);
  const isIelts = safeExamType === "IELTS";

  const candidatePapers = MOCK_EXAM_PAPERS.filter((paper) =>
    isIelts ? paper.type.includes("IELTS") : paper.type.includes("TOEIC"),
  );

  interface ScoredCandidate {
    question: ExamQuestion;
    score: number;
  }

  const scored: ScoredCandidate[] = [];
  const seenTexts = new Set<string>();

  for (const paper of candidatePapers) {
    const paperMeta = stripDiacritics(`${paper.title} ${paper.description} ${paper.tags.join(" ")}`);
    for (const q of paper.questions) {
      if (q.section !== "READING" && q.section !== "LISTENING") continue;
      if (q.imageUrl) continue; // Keep AI generated bank text/audio self-contained
      const cleanOptions = (q.options || []).filter(
        (opt) => !/\(not applicable in part 2\)/i.test(opt.text || ""),
      );
      if (cleanOptions.length < 3) continue;

      const textKey = `${q.section}:${q.questionText.trim().toLowerCase()}`;
      if (seenTexts.has(textKey)) continue;
      seenTexts.add(textKey);

      const searchable = stripDiacritics(
        `${paperMeta} ${q.questionText} ${q.passageText || ""} ${q.explanation || ""}`,
      );

      let score = q.section === "READING" ? 3 : 1;
      for (const token of topicTokens) {
        if (searchable.includes(token)) score += 5;
      }

      scored.push({
        question: {
          ...q,
          options: cleanOptions,
        },
        score,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  // Pick a balanced spread across candidate answer keys rather than clustering all "A"
  const pool = scored.slice(0, Math.max(safeCount * 4, 60));
  const buckets: Record<"A" | "B" | "C" | "D", ExamQuestion[]> = {
    A: [],
    B: [],
    C: [],
    D: [],
  };

  for (const item of pool) {
    const key = item.question.correctAnswer;
    if (buckets[key]) buckets[key].push(item.question);
  }

  const selected: ExamQuestion[] = [];
  const keys: Array<"A" | "B" | "C" | "D"> = ["A", "B", "C", "D"];
  let roundIdx = 0;

  while (selected.length < safeCount) {
    let addedInRound = false;
    for (const k of keys) {
      if (selected.length >= safeCount) break;
      const candidate = buckets[k][roundIdx];
      if (candidate) {
        selected.push(candidate);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
    roundIdx += 1;
  }

  const normalized = selected.slice(0, safeCount).map((q, idx) => ({
    ...q,
    id: `ai_q${idx + 1}`,
  }));

  const hasListening = normalized.some((q) => q.section === "LISTENING");
  const paperType: ExamPaper["type"] = isIelts
    ? hasListening
      ? "IELTS_FULL"
      : "IELTS_READING"
    : "TOEIC_MINI";

  return { questions: normalized, paperType };
}
