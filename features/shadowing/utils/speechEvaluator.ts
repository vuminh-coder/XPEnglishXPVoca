/**
 * Deterministic Shadowing Speech Evaluator & Sequence Aligner
 * Shared by /api/listening/evaluate-speech and offline/CI simulation suites.
 */

export interface EvaluatedWordAccuracy {
  word: string;
  score: number;
  status: "perfect" | "good" | "needs_work";
  isPunctuation?: boolean;
}

export interface ShadowingSpeechEvaluation {
  overallScore: number;
  fluencyScore: number;
  intonationScore: number;
  pronunciationScore: number;
  completenessScore: number;
  speedWpm: number;
  stressScore: number;
  feedback: string;
  wordAccuracy: EvaluatedWordAccuracy[];
  recognizedText: string;
}

const ONES_WORDS = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen",
];
const TENS_WORDS: Record<number, string> = {
  2: "twenty",
  3: "thirty",
  4: "forty",
  5: "fifty",
  6: "sixty",
  7: "seventy",
  8: "eighty",
  9: "ninety",
};

const ORDINAL_MAP: Record<string, string[]> = {
  "1st": ["first"],
  "2nd": ["second"],
  "3rd": ["third"],
  "4th": ["fourth"],
  "5th": ["fifth"],
  "6th": ["sixth"],
  "7th": ["seventh"],
  "8th": ["eighth"],
  "9th": ["ninth"],
  "10th": ["tenth"],
  "11th": ["eleventh"],
  "12th": ["twelfth"],
  "20th": ["twentieth"],
  "21st": ["twenty", "first"],
  "30th": ["thirtieth"],
};

const SPOKEN_ALIASES: Record<string, string> = {
  colour: "color",
  colours: "colors",
  favourite: "favorite",
  favour: "favor",
  behaviour: "behavior",
  behaviours: "behaviors",
  realise: "realize",
  realised: "realized",
  realising: "realizing",
  publicising: "publicizing",
  publicise: "publicize",
  recognise: "recognize",
  programme: "program",
  programmes: "programs",
  centre: "center",
  theatre: "theater",
  grey: "gray",
  catalogue: "catalog",
  cancelled: "canceled",
  travelling: "traveling",
  ok: "okay",
  alright: "all right",
  gonna: "going to",
  wanna: "want to",
  gotta: "got to",
};

function intBelow1000ToWords(n: number): string[] {
  if (n < 0 || !Number.isFinite(n)) return [];
  if (n < 20) return [ONES_WORDS[n]];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const r = n % 10;
    return r === 0 ? [TENS_WORDS[t]] : [TENS_WORDS[t], ONES_WORDS[r]];
  }
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return rem === 0
    ? [ONES_WORDS[h], "hundred"]
    : [ONES_WORDS[h], "hundred", ...intBelow1000ToWords(rem)];
}

function normalizeAsciiAlnum(str: string, keepApostrophe = false): string {
  const nfd = str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return nfd.replace(keepApostrophe ? /[^a-z0-9']/g : /[^a-z0-9]/g, "");
}

/**
 * Expands numeric tokens (including ordinals like 1st, decimals like 8.67,
 * percentages like 40%, flight/room numbers like 892, years/prices) into spoken English word variants
 * so Web Speech transcripts match numeric captions fairly.
 */
export function expandNumericOrAliasTokens(token: string): string[] {
  const lower = token.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const hasPercent = lower.includes("%");
  const stripped = lower.replace(/[^a-z0-9'.]/g, "").replace(/^\.+|\.+$/g, "");
  if (!stripped) return [];

  if (ORDINAL_MAP[stripped]) {
    return [stripped, ORDINAL_MAP[stripped].join("")];
  }

  // Integer digits (e.g. 23 -> ["23", "twentythree", "twothree"]; 892 -> ["892", "eightnine...", "eighthundred..."])
  if (/^\d+$/.test(stripped)) {
    const num = Number(stripped);
    const out = new Set<string>([stripped]);
    if (num >= 0 && num < 1000) {
      const w = intBelow1000ToWords(num).join("");
      out.add(w);
      if (hasPercent) out.add(w + "percent");
    } else if (num >= 1000 && num < 1000000) {
      const th = Math.floor(num / 1000);
      const rem = num % 1000;
      const parts = [
        ...intBelow1000ToWords(th),
        "thousand",
        ...(rem > 0 ? intBelow1000ToWords(rem) : []),
      ];
      out.add(parts.join(""));
      // Year / room / flight pairing like 1995 or 892
      if (num >= 1000 && num <= 2099) {
        const hi = Math.floor(num / 100);
        const lo = num % 100;
        if (lo > 0) {
          out.add([...intBelow1000ToWords(hi), ...intBelow1000ToWords(lo)].join(""));
        }
      }
    }
    if (stripped.length >= 2 && stripped.length <= 5) {
      out.add(stripped.split("").map((d) => ONES_WORDS[Number(d)]).join(""));
    }
    return Array.from(out);
  }

  // Decimal like 8.67
  if (/^\d+\.\d+$/.test(stripped)) {
    const [whole, frac] = stripped.split(".");
    const wWords = intBelow1000ToWords(Number(whole));
    const fWords = frac.split("").map((d) => ONES_WORDS[Number(d)]);
    const fCombined = Number(frac) < 100 ? intBelow1000ToWords(Number(frac)) : fWords;
    return [
      stripped.replace(".", ""),
      [...wWords, "point", ...fWords].join(""),
      [...wWords, ...fCombined].join(""),
    ];
  }

  const alphaOnly = stripped.replace(/[^a-z0-9]/g, "");
  const alias = SPOKEN_ALIASES[alphaOnly];
  return alias ? [alphaOnly, alias.replace(/\s+/g, "")] : [alphaOnly];
}

// Normalized Levenshtein distance string similarity algorithm
export function calculateLevenshteinSimilarity(str1: string, str2: string): number {
  const s1 = normalizeAsciiAlnum(str1).trim();
  const s2 = normalizeAsciiAlnum(str2).trim();

  if (s1 === s2) return 1.0;
  if (!s1 || !s2) return 0.0;

  const track = Array(s2.length + 1)
    .fill(null)
    .map(() => Array(s1.length + 1).fill(null));

  for (let i = 0; i <= s1.length; i += 1) track[0][i] = i;
  for (let j = 0; j <= s2.length; j += 1) track[j][0] = j;

  for (let j = 1; j <= s2.length; j += 1) {
    for (let i = 1; i <= s1.length; i += 1) {
      const indicator = s1[i - 1] === s2[j - 1] ? 0 : 1;
      track[j][i] = Math.min(
        track[j][i - 1] + 1,
        track[j - 1][i] + 1,
        track[j - 1][i - 1] + indicator
      );
    }
  }

  const maxLength = Math.max(s1.length, s2.length);
  const distance = track[s2.length][s1.length];
  return Math.max(0, (maxLength - distance) / maxLength);
}

/**
 * Normalizes a recognized speech stream into clean tokens AND expands multi-word
 * spoken numbers/contractions for comparison.
 */
function buildRecognizedWordsWithSpans(recognizedText: string): string[] {
  const tokens = recognizedText.trim().split(/\s+/).filter(Boolean);
  return tokens.map((w) => normalizeAsciiAlnum(w, true));
}

function isNonScoredToken(word: string): boolean {
  if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(word)) {
    return true;
  }
  return normalizeAsciiAlnum(word).length === 0;
}

export function evaluateShadowingSpeech(params: {
  targetText: string;
  recognizedText: string;
  durationSec?: number;
}): ShadowingSpeechEvaluation {
  const { targetText, recognizedText, durationSec = 5 } = params;
  const cleanTargetWords = targetText.trim().split(/\s+/).filter(Boolean);
  const cleanRecognizedWords = buildRecognizedWordsWithSpans(recognizedText);

  if (cleanRecognizedWords.length === 0) {
    const wordAccuracy: EvaluatedWordAccuracy[] = cleanTargetWords.map((word) => {
      if (isNonScoredToken(word)) {
        return { word, score: 100, status: "perfect" as const, isPunctuation: true };
      }
      return { word, score: 0, status: "needs_work" as const };
    });

    return {
      overallScore: 0,
      fluencyScore: 0,
      intonationScore: 0,
      pronunciationScore: 0,
      completenessScore: 0,
      speedWpm: 0,
      stressScore: 0,
      feedback: "Chưa phát hiện giọng nói rõ ràng. Hãy thử lại và đọc to, dứt khoát hơn nhé!",
      wordAccuracy,
      recognizedText: "",
    };
  }

  let totalWordScore = 0;
  let scoredWordCount = 0;
  let matchedCount = 0;
  const usedRecIndices = new Set<number>();
  let lastMatchedRecIndex = -1;

  const wordAccuracy: EvaluatedWordAccuracy[] = cleanTargetWords.map((targetWord) => {
    // Punctuation-only & foreign CJK context tokens must never penalize score or turn red
    if (isNonScoredToken(targetWord)) {
      return { word: targetWord, score: 100, status: "perfect" as const, isPunctuation: true };
    }

    scoredWordCount++;
    const targetVariants = expandNumericOrAliasTokens(targetWord);

    let bestSim = 0;
    let bestSpanStart = -1;
    let bestSpanLen = 1;

    // 1. Single-word & multi-word spoken span check (up to 4 for numbers, up to 8 for spelled hyphenations like W-R-I-G-H-T)
    for (let recIdx = 0; recIdx < cleanRecognizedWords.length; recIdx++) {
      if (usedRecIndices.has(recIdx)) continue;

      const maxSpan = /\d/.test(targetWord)
        ? 4
        : targetWord.includes("-")
          ? Math.min(8, Math.max(2, targetWord.split("-").length))
          : 2;
      let joinedClean = "";
      let spanValid = true;

      for (let span = 0; span < maxSpan && recIdx + span < cleanRecognizedWords.length; span++) {
        if (usedRecIndices.has(recIdx + span)) {
          spanValid = false;
          break;
        }
        const rawPart = cleanRecognizedWords[recIdx + span].replace(/[^a-z0-9]/g, "");
        if (!rawPart) {
          spanValid = false;
          break;
        }
        joinedClean += rawPart;

        const recVariants = span === 0
          ? expandNumericOrAliasTokens(cleanRecognizedWords[recIdx])
          : [joinedClean];

        let maxPairSim = 0;
        for (const tv of targetVariants) {
          for (const rv of recVariants) {
            const sim = calculateLevenshteinSimilarity(tv, rv);
            if (sim > maxPairSim) maxPairSim = sim;
          }
        }

        const orderDistance = Math.abs(recIdx - (lastMatchedRecIndex + 1));
        const orderPenalty = orderDistance > 4 ? 0.9 : 1.0;
        const adjustedSim = maxPairSim * orderPenalty;

        if (adjustedSim > bestSim) {
          bestSim = adjustedSim;
          bestSpanStart = recIdx;
          bestSpanLen = span + 1;
        }
      }
      if (!spanValid && bestSim >= 0.99) break;
    }

    if (bestSpanStart !== -1 && bestSim >= 0.55) {
      for (let k = 0; k < bestSpanLen; k++) {
        usedRecIndices.add(bestSpanStart + k);
      }
      lastMatchedRecIndex = Math.max(lastMatchedRecIndex, bestSpanStart + bestSpanLen - 1);
    }

    let status: "perfect" | "good" | "needs_work" = "needs_work";
    let score = Math.round(bestSim * 100);

    if (bestSim >= 0.85) {
      status = "perfect";
      score = 100;
      matchedCount++;
    } else if (bestSim >= 0.65) {
      status = "good";
      score = 80;
      matchedCount++;
    } else {
      status = "needs_work";
      score = Math.max(30, Math.round(bestSim * 100));
    }

    totalWordScore += score;
    return { word: targetWord, score, status };
  });

  const safeDivisor = Math.max(1, scoredWordCount);
  const pronunciationScore = Math.round(totalWordScore / safeDivisor);
  const completenessScore = Math.round((matchedCount / safeDivisor) * 100);

  const effectiveDurationMin = Math.max(0.05, durationSec / 60);
  const speedWpm = Math.round(cleanRecognizedWords.length / effectiveDurationMin);

  let fluencyScore = 80;
  if (matchedCount === safeDivisor && scoredWordCount > 0) {
    // Full sentence matched cleanly -> high fluency unless rushed absurdly fast
    fluencyScore = speedWpm > 230 ? 85 : 100;
  } else if (speedWpm >= 100 && speedWpm <= 165) {
    fluencyScore = 95;
  } else if (speedWpm >= 70 && speedWpm < 100) {
    fluencyScore = 85;
  } else if (speedWpm > 165) {
    fluencyScore = 75;
  } else {
    fluencyScore = Math.max(40, Math.round((speedWpm / 70) * 80));
  }

  const stressScore = Math.round(pronunciationScore * 0.7 + fluencyScore * 0.3);
  const intonationScore = Math.round(pronunciationScore * 0.6 + completenessScore * 0.4);

  const rawOverallScore = Math.min(
    100,
    Math.max(
      10,
      Math.round(
        pronunciationScore * 0.4 +
          completenessScore * 0.3 +
          fluencyScore * 0.2 +
          intonationScore * 0.1
      )
    )
  );
  // Require at least 85% completeness to pass (>= 80) so omitting key content words cannot clear threshold
  const overallScore =
    scoredWordCount > 0 && matchedCount < scoredWordCount && completenessScore < 85
      ? Math.min(rawOverallScore, 79)
      : rawOverallScore;

  let feedback = "Phát âm khá tốt! Tiếp tục phát huy.";
  if (overallScore >= 90) {
    feedback = "Xuất sắc! Phát âm và ngữ điệu rất chuẩn xác, nối âm tự nhiên như người bản xứ.";
  } else if (overallScore >= 75) {
    feedback = "Khá tốt! Hãy chú ý các từ màu cam để phát âm rõ âm đuôi (ending sounds) và nhấn đúng trọng âm.";
  } else if (overallScore >= 50) {
    feedback = "Đã nhận diện được một phần câu. Hãy nghe lại âm mẫu và đọc theo tốc độ chậm hơn một chút nhé.";
  } else {
    feedback = "Cần luyện tập thêm: Hãy đọc to, rõ từng từ và hoàn thành đủ các chữ trong câu mẫu.";
  }

  return {
    overallScore,
    fluencyScore,
    intonationScore,
    pronunciationScore,
    completenessScore,
    speedWpm,
    stressScore,
    feedback,
    wordAccuracy,
    recognizedText,
  };
}
