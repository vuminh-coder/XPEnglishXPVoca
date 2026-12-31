import type {
  GeneratedFlashcard,
  GeneratedQuiz,
  VideoStudySetResponse,
} from "@/shared/types";
import { escapeRegExp } from "@/infrastructure/security/validation";

export interface StudySetSubtitleInput {
  textEn: string;
  textVn?: string;
  startTime?: number;
}

/**
 * Selects up to `maxItems` subtitles distributed evenly from start to end
 * so long videos cover intro, core discussion, and closing remarks rather than only the first 60 lines.
 */
export function sampleSubtitlesEvenly<T extends StudySetSubtitleInput>(
  subtitles: T[],
  maxItems = 60
): T[] {
  if (!Array.isArray(subtitles) || subtitles.length === 0 || maxItems <= 0) {
    return [];
  }
  if (subtitles.length <= maxItems) {
    return subtitles;
  }
  if (maxItems === 1) {
    return [subtitles[0]];
  }

  const sampled: T[] = [];
  const seenIndices = new Set<number>();
  const lastIdx = subtitles.length - 1;

  for (let i = 0; i < maxItems; i++) {
    const idx = Math.floor((i * lastIdx) / (maxItems - 1));
    if (!seenIndices.has(idx)) {
      seenIndices.add(idx);
      sampled.push(subtitles[idx]);
    }
  }
  return sampled;
}

const COMMON_STOP_WORDS = new Set([
  "the", "and", "that", "have", "for", "not", "with", "you", "this", "but", "his", "from",
  "they", "say", "her", "she", "will", "one", "all", "would", "there", "their", "what",
  "out", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time",
  "no", "just", "him", "know", "take", "people", "into", "year", "your", "good", "some",
  "could", "them", "see", "other", "than", "then", "now", "look", "only", "come", "its",
  "over", "think", "also", "back", "after", "use", "two", "how", "our", "work", "first",
  "well", "way", "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
]);

const ENRICHMENT_DICT: Record<string, { ipa: string; pos: string; def: string; tip: string }> = {
  english: { ipa: "/ˈɪŋ.ɡlɪʃ/", pos: "noun", def: "Tiếng Anh; ngôn ngữ toàn cầu", tip: "Luyện nghe hàng ngày để ngấm ngữ điệu tự nhiên" },
  practice: { ipa: "/ˈpræk.tɪs/", pos: "verb / noun", def: "Thực hành, luyện tập thường xuyên", tip: "Practice makes perfect (Có công mài sắt có ngày nên kim)" },
  listen: { ipa: "/ˈlɪs.ən/", pos: "verb", def: "Lắng nghe một cách chủ động", tip: "Luôn đi kèm giới từ 'to': listen to podcasts" },
  conversation: { ipa: "/ˌkɒn.vəˈseɪ.ʃən/", pos: "noun", def: "Cuộc đối thoại, giao tiếp", tip: "Cụm hay gặp: carry on a conversation (tiếp nối cuộc trò chuyện)" },
  vocabulary: { ipa: "/vəˈkæb.jə.lər.i/", pos: "noun", def: "Vốn từ vựng", tip: "Học từ theo cụm ngữ cảnh thay vì học từ đơn lẻ" },
  pronunciation: { ipa: "/prəˌnʌn.siˈeɪ.ʃən/", pos: "noun", def: "Cách phát âm chuẩn", tip: "Chú ý trọng âm từ và nối âm (linking sounds)" },
  fluency: { ipa: "/ˈfluː.ən.si/", pos: "noun", def: "Sự lưu loát, trôi chảy khi nói", tip: "Nói đều đặn không sợ sai để tăng tốc độ phản xạ" },
  communicate: { ipa: "/kəˈmjuː.nɪ.keɪt/", pos: "verb", def: "Giao tiếp, truyền tải thông điệp", tip: "Communicate with someone (Giao tiếp với ai đó)" },
  important: { ipa: "/ɪmˈpɔː.tənt/", pos: "adj", def: "Quan trọng, có ý nghĩa cốt lõi", tip: "Đồng nghĩa: essential, crucial, vital" },
  understand: { ipa: "/ˌʌn.dəˈstænd/", pos: "verb", def: "Thấu hiểu, nắm bắt ý nghĩa", tip: "Make oneself understood (Làm cho người khác hiểu mình)" },
  strategy: { ipa: "/ˈstræt.ə.dʒi/", pos: "noun", def: "Chiến lược, kế hoạch hành động", tip: "Develop a strategy (Xây dựng chiến lược)" },
  experience: { ipa: "/ɪkˈspɪə.ri.əns/", pos: "noun / verb", def: "Kinh nghiệm, trải nghiệm", tip: "Gain hands-on experience (Tích lũy kinh nghiệm thực tế)" },
  confidence: { ipa: "/ˈkɒn.fɪ.dəns/", pos: "noun", def: "Sự tự tin", tip: "Speak with confidence (Nói một cách tự tin)" },
  challenge: { ipa: "/ˈtʃæl.ɪndʒ/", pos: "noun / verb", def: "Thử thách, thách thức", tip: "Overcome a challenge (Vượt qua thử thách)" },
  effective: { ipa: "/ɪˈfek.tɪv/", pos: "adj", def: "Hiệu quả, mang lại kết quả tốt", tip: "Effective communication (Giao tiếp hiệu quả)" },
};

function placeOptionAtTargetIndex(
  correctOption: string,
  distractors: string[],
  targetIndex: number
): { options: string[]; correctAnswerIndex: number } {
  const uniqueDistractors: string[] = [];
  const normCorrect = correctOption.trim().toLowerCase();

  for (const d of distractors) {
    const clean = d.trim();
    if (!clean || clean.toLowerCase() === normCorrect) continue;
    if (!uniqueDistractors.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      uniqueDistractors.push(clean);
    }
    if (uniqueDistractors.length >= 3) break;
  }

  const backupDistractors = [
    "Hoạt động ghi chú tóm tắt",
    "Quy trình kiểm tra định kỳ",
    "Yếu tố ngoại cảnh ngẫu nhiên",
  ];
  for (const backup of backupDistractors) {
    if (uniqueDistractors.length >= 3) break;
    if (
      backup.toLowerCase() !== normCorrect &&
      !uniqueDistractors.some((x) => x.toLowerCase() === backup.toLowerCase())
    ) {
      uniqueDistractors.push(backup);
    }
  }

  const clampedIdx = Math.max(0, Math.min(3, targetIndex));
  const options = new Array<string>(4);
  let distPtr = 0;
  for (let i = 0; i < 4; i++) {
    if (i === clampedIdx) {
      options[i] = correctOption;
    } else {
      options[i] = uniqueDistractors[distPtr++] || `Lựa chọn ${i + 1}`;
    }
  }

  return { options, correctAnswerIndex: clampedIdx };
}

/**
 * Deterministic fallback Study Set generator when Gemini AI is unavailable or quota-limited.
 * Avoids fabricating pseudo-IPA like `/word/` for unknown terms and varies answer positions.
 */
export function generateHeuristicStudySet(
  videoId: string,
  videoTitle: string,
  subtitles: StudySetSubtitleInput[]
): VideoStudySetResponse {
  const distributed = sampleSubtitlesEvenly(subtitles, 60);
  const candidateWordsMap = new Map<string, { sentence: string; translation: string }>();

  for (const item of distributed) {
    const text = (item.textEn || "").trim();
    const words = text.match(/[A-Za-z]{4,}/g) || [];
    for (const w of words) {
      const lower = w.toLowerCase();
      if (!COMMON_STOP_WORDS.has(lower) && !candidateWordsMap.has(lower)) {
        candidateWordsMap.set(lower, {
          sentence: text,
          translation: item.textVn?.trim() || "Câu trích dẫn trực tiếp từ video",
        });
      }
      if (candidateWordsMap.size >= 16) break;
    }
    if (candidateWordsMap.size >= 16) break;
  }

  const flashcards: GeneratedFlashcard[] = [];
  let index = 1;

  for (const [word, context] of candidateWordsMap.entries()) {
    const meta = ENRICHMENT_DICT[word];
    flashcards.push({
      id: `fc_${videoId}_${index}`,
      word: word.charAt(0).toUpperCase() + word.slice(1),
      phonetic: meta?.ipa || "",
      pos: meta?.pos || "vocabulary",
      definitionVn:
        meta?.def ||
        `Từ khóa ngữ cảnh trong video: "${word}" (${context.translation})`,
      contextSentence: context.sentence,
      contextTranslation: context.translation,
      memoryTip: meta?.tip || `Ghi nhớ trong câu: "${context.sentence}"`,
    });
    index++;
    if (flashcards.length >= 8) break;
  }

  const quizzes: GeneratedQuiz[] = [];
  if (flashcards.length >= 4) {
    const c0 = flashcards[0];
    const q1Placed = placeOptionAtTargetIndex(
      c0.definitionVn,
      flashcards.slice(1).map((c) => c.definitionVn),
      (flashcards.length + 1) % 4
    );
    quizzes.push({
      id: `qz_${videoId}_1`,
      question: `Trong ngữ cảnh video, từ "${c0.word}" tương ứng với ý nào sau đây?`,
      options: q1Placed.options,
      correctAnswerIndex: q1Placed.correctAnswerIndex,
      explanation: `Từ "${c0.word}" xuất hiện trong câu: "${c0.contextSentence}" (${c0.contextTranslation}).`,
    });

    const c1 = flashcards[1];
    const blankSentence = c1.contextSentence.replace(
      new RegExp(`\\b${escapeRegExp(c1.word)}\\b`, "i"),
      "_____"
    );
    const q2Placed = placeOptionAtTargetIndex(
      c1.word.toLowerCase(),
      flashcards
        .filter((_, idx) => idx !== 1)
        .map((c) => c.word.toLowerCase())
        .concat(["another", "always", "around"]),
      (flashcards.length + 2) % 4
    );
    quizzes.push({
      id: `qz_${videoId}_2`,
      question: `Chọn từ đúng điền vào chỗ trống theo lời thoại video: "${blankSentence}"`,
      options: q2Placed.options,
      correctAnswerIndex: q2Placed.correctAnswerIndex,
      explanation: `Trong video, người nói sử dụng từ "${c1.word}" trong ngữ cảnh "${c1.contextSentence}".`,
    });

    const c2 = flashcards[2];
    if (c2.pos !== "vocabulary") {
      const targetPosLabel =
        c2.pos.includes("noun")
          ? "Danh từ (Noun)"
          : c2.pos.includes("verb")
          ? "Động từ (Verb)"
          : c2.pos.includes("adj")
          ? "Tính từ (Adjective)"
          : c2.pos;
      const q3Placed = placeOptionAtTargetIndex(
        targetPosLabel,
        [
          "Danh từ (Noun)",
          "Động từ (Verb)",
          "Tính từ (Adjective)",
          "Giới từ (Preposition)",
          "Liên từ (Conjunction)",
        ],
        (flashcards.length + 3) % 4
      );
      quizzes.push({
        id: `qz_${videoId}_3`,
        question: `Từ "${c2.word}" thuộc từ loại nào trong tiếng Anh?`,
        options: q3Placed.options,
        correctAnswerIndex: q3Placed.correctAnswerIndex,
        explanation: `Từ "${c2.word}" có từ loại là: ${c2.pos}.`,
      });
    } else {
      const c3 = flashcards[3];
      const blank2 = c3.contextSentence.replace(
        new RegExp(`\\b${escapeRegExp(c3.word)}\\b`, "i"),
        "_____"
      );
      const q3Placed = placeOptionAtTargetIndex(
        c3.word.toLowerCase(),
        flashcards
          .filter((_, idx) => idx !== 3)
          .map((c) => c.word.toLowerCase())
          .concat(["several", "through", "without"]),
        (flashcards.length + 3) % 4
      );
      quizzes.push({
        id: `qz_${videoId}_3`,
        question: `Hoàn thành câu trích từ video: "${blank2}"`,
        options: q3Placed.options,
        correctAnswerIndex: q3Placed.correctAnswerIndex,
        explanation: `Từ xuất hiện trong câu gốc là "${c3.word}": "${c3.contextSentence}".`,
      });
    }
  }

  return {
    summary: {
      en: `This video (${videoTitle || "English Lesson"}) provides practical spoken English expressions and real-world pronunciation patterns.`,
      vn: `Video bài học (${videoTitle || "Bài học Tiếng Anh"}) cung cấp các cụm từ giao tiếp thực tế và ngữ điệu tự nhiên của người bản xứ.`,
    },
    flashcards,
    quizzes,
    totalWords: flashcards.length,
    sourceVideoId: videoId,
  };
}
