/**
 * Dictation Engine 2.0 - Core typing, fuzzy matching, and Web Audio feedback logic.
 */

// 1. Classical Levenshtein Distance
export function calculateLevenshteinDistance(a: string, b: string): number {
  const s1 = a.toLowerCase().trim();
  const s2 = b.toLowerCase().trim();

  if (s1 === s2) return 0;
  if (!s1.length) return s2.length;
  if (!s2.length) return s1.length;

  const matrix: number[][] = [];
  for (let i = 0; i <= s2.length; i++) matrix[i] = [i];
  for (let j = 0; j <= s1.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= s2.length; i++) {
    for (let j = 1; j <= s1.length; j++) {
      if (s2.charAt(i - 1) === s1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }

  return matrix[s2.length][s1.length];
}

// Optimal String Alignment (Damerau-Levenshtein) treating adjacent character swaps as distance 1
export function calculateDamerauLevenshteinDistance(a: string, b: string): number {
  const s1 = a.toLowerCase().trim();
  const s2 = b.toLowerCase().trim();

  const m = s1.length;
  const n = s2.length;
  if (s1 === s2) return 0;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        s1[i - 1] === s2[j - 2] &&
        s1[i - 2] === s2[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }

  return dp[m][n];
}

export interface NearMissCharCell {
  char: string;
  state: "match" | "wrong" | "extra";
}

export interface NearMissAnalysis {
  isNearMiss: boolean;
  similarityPercent: number;
  reason: string;
  hintLabel: string;
  targetLength: number;
  cells: NearMissCharCell[];
  missingSlotCount: number;
}

const INFLECTION_SUFFIXES = ["ing", "ies", "ied", "ed", "es", "ly", "er", "est", "s", "d"];

function detectSuffixMismatch(typed: string, target: string): boolean {
  const shorter = typed.length <= target.length ? typed : target;
  const longer = typed.length <= target.length ? target : typed;
  if (shorter.length < 3 || !longer.startsWith(shorter)) return false;
  const diff = longer.slice(shorter.length);
  return INFLECTION_SUFFIXES.includes(diff);
}

/**
 * Rich, spoiler-free Near-Miss analyzer for Dictation typing feedback.
 * Evaluates character similarity without leaking the answer string, highlighting
 * exact matching letters vs typos / missing / extra characters.
 */
export function analyzeNearMissFeedback(
  inputWord: string,
  targetWord: string
): NearMissAnalysis {
  const emptyResult: NearMissAnalysis = {
    isNearMiss: false,
    similarityPercent: 0,
    reason: "",
    hintLabel: "",
    targetLength: 0,
    cells: [],
    missingSlotCount: 0,
  };

  const cleanInput = stripDiacritics(inputWord).toLowerCase().replace(/[^a-z0-9']/g, "");
  const cleanTarget = stripDiacritics(targetWord).toLowerCase().replace(/[^a-z0-9']/g, "");

  if (!cleanInput || !cleanTarget || cleanInput === cleanTarget || cleanTarget.length < 3) {
    return emptyResult;
  }

  const dlDist = calculateDamerauLevenshteinDistance(cleanInput, cleanTarget);
  const levDist = calculateLevenshteinDistance(cleanInput, cleanTarget);
  const maxLen = Math.max(cleanInput.length, cleanTarget.length);
  const similarityPercent = Math.max(
    0,
    Math.round(((maxLen - Math.min(dlDist, maxLen)) / maxLen) * 100)
  );
  const isSuffixDiff = detectSuffixMismatch(cleanInput, cleanTarget);

  const qualifies =
    isSuffixDiff ||
    (cleanTarget.length <= 4 && dlDist === 1 && cleanInput.length >= 2) ||
    (cleanTarget.length >= 5 && cleanTarget.length <= 7 && dlDist <= 2 && similarityPercent >= 60) ||
    (cleanTarget.length >= 8 && dlDist <= 3 && similarityPercent >= 60);

  if (!qualifies) {
    return emptyResult;
  }

  // Backtrack Levenshtein DP to produce per-character match/wrong/extra visual diff
  const m = cleanInput.length;
  const n = cleanTarget.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = cleanInput[i - 1] === cleanTarget[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }

  const rawCells: NearMissCharCell[] = [];
  let missingSlotCount = 0;
  let wrongCount = 0;
  let extraCount = 0;
  let i = m;
  let j = n;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && cleanInput[i - 1] === cleanTarget[j - 1]) {
      rawCells.push({ char: cleanInput[i - 1], state: "match" });
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      rawCells.push({ char: cleanInput[i - 1], state: "wrong" });
      wrongCount++;
      i--;
      j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      rawCells.push({ char: cleanInput[i - 1], state: "extra" });
      extraCount++;
      i--;
    } else {
      missingSlotCount++;
      j--;
    }
  }

  const cells = rawCells.reverse();
  const isTransposition = dlDist === 1 && levDist === 2;

  let reason = `Sai ${wrongCount || dlDist} vị trí cần chỉnh lại`;
  if (isSuffixDiff) {
    reason = "Chú ý hậu tố đuôi từ (-s / -es / -ed / -ing)";
  } else if (isTransposition) {
    reason = "Đảo thứ tự 2 chữ cái liền nhau";
  } else if (missingSlotCount > 0 && extraCount === 0 && wrongCount === 0) {
    reason = `Thiếu ${missingSlotCount} chữ cái (từ chuẩn có ${cleanTarget.length} ký tự)`;
  } else if (extraCount > 0 && missingSlotCount === 0 && wrongCount === 0) {
    reason = `Thừa ${extraCount} chữ cái (từ chuẩn có ${cleanTarget.length} ký tự)`;
  } else if (missingSlotCount > 0) {
    reason = `Thiếu chữ cái hoặc sai chính tả (${cleanTarget.length} ký tự)`;
  }

  return {
    isNearMiss: true,
    similarityPercent,
    reason,
    hintLabel: `Gần đúng (~${similarityPercent}%): ${reason}`,
    targetLength: cleanTarget.length,
    cells,
    missingSlotCount,
  };
}

// 2. Near-miss Typo Tolerator (Levenshtein <= 1 on words >= 5 characters)
export function checkNearMissTypo(inputWord: string, targetWord: string): { isNearMiss: boolean; hint?: string } {
  const cleanInput = inputWord.toLowerCase().replace(/[^a-z0-9]/g, "");
  const cleanTarget = targetWord.toLowerCase().replace(/[^a-z0-9]/g, "");

  if (cleanTarget.length >= 5 && cleanInput.length >= 4) {
    const dist = calculateLevenshteinDistance(cleanInput, cleanTarget);
    if (dist === 1) {
      return {
        isNearMiss: true,
        hint: `Gần chính xác! Từ chuẩn là: "${cleanTarget}"`,
      };
    }
  }

  return { isNearMiss: false };
}

// 3. Contraction & Equivalence Normalizer
export const EQUIVALENCE_MAP: Record<string, string[]> = {
  "dont": ["do", "not"],
  "don't": ["do", "not"],
  "doesnt": ["does", "not"],
  "doesn't": ["does", "not"],
  "didnt": ["did", "not"],
  "didn't": ["did", "not"],
  "cant": ["can", "not"],
  "can't": ["can", "not"],
  "cannot": ["can", "not"],
  "wont": ["will", "not"],
  "won't": ["will", "not"],
  "isnt": ["is", "not"],
  "isn't": ["is", "not"],
  "arent": ["are", "not"],
  "aren't": ["are", "not"],
  "wasnt": ["was", "not"],
  "wasn't": ["was", "not"],
  "werent": ["were", "not"],
  "weren't": ["were", "not"],
  "havent": ["have", "not"],
  "haven't": ["have", "not"],
  "hasnt": ["has", "not"],
  "hasn't": ["has", "not"],
  "hadnt": ["had", "not"],
  "hadn't": ["had", "not"],
  "wouldnt": ["would", "not"],
  "wouldn't": ["would", "not"],
  "couldnt": ["could", "not"],
  "couldn't": ["could", "not"],
  "shouldnt": ["should", "not"],
  "shouldn't": ["should", "not"],
  "mustnt": ["must", "not"],
  "mustn't": ["must", "not"],
  "neednt": ["need", "not"],
  "needn't": ["need", "not"],
  "im": ["i", "am"],
  "i'm": ["i", "am"],
  "youre": ["you", "are"],
  "you're": ["you", "are"],
  "theyre": ["they", "are"],
  "they're": ["they", "are"],
  "we're": ["we", "are"],
  "hes": ["he", "is"],
  "he's": ["he", "is"],
  "shes": ["she", "is"],
  "she's": ["she", "is"],
  "its": ["it", "is"],
  "it's": ["it", "is"],
  "that's": ["that", "is"],
  "thats": ["that", "is"],
  "there's": ["there", "is"],
  "theres": ["there", "is"],
  "what's": ["what", "is"],
  "whats": ["what", "is"],
  "who's": ["who", "is"],
  "whos": ["who", "is"],
  "where's": ["where", "is"],
  "wheres": ["where", "is"],
  "how's": ["how", "is"],
  "hows": ["how", "is"],
  "let's": ["let", "us"],
  "lets": ["let", "us"],
  "i'll": ["i", "will"],
  "i've": ["i", "have"],
  "ive": ["i", "have"],
  "i'd": ["i", "would"],
  "you'll": ["you", "will"],
  "youll": ["you", "will"],
  "you've": ["you", "have"],
  "youve": ["you", "have"],
  "you'd": ["you", "would"],
  "youd": ["you", "would"],
  "we'll": ["we", "will"],
  "we've": ["we", "have"],
  "we'd": ["we", "would"],
  "they'll": ["they", "will"],
  "theyll": ["they", "will"],
  "they've": ["they", "have"],
  "theyve": ["they", "have"],
  "they'd": ["they", "would"],
  "theyd": ["they", "would"],
  "he'll": ["he", "will"],
  "he'd": ["he", "would"],
  "she'll": ["she", "will"],
  "she'd": ["she", "would"],
  "it'll": ["it", "will"],
  "that'll": ["that", "will"],
  "should've": ["should", "have"],
  "shouldve": ["should", "have"],
  "could've": ["could", "have"],
  "couldve": ["could", "have"],
  "would've": ["would", "have"],
  "wouldve": ["would", "have"],
  "0": ["zero", "oh"],
  "1": ["one"],
  "2": ["two"],
  "3": ["three"],
  "4": ["four"],
  "5": ["five"],
  "6": ["six"],
  "7": ["seven"],
  "8": ["eight"],
  "9": ["nine"],
  "10": ["ten"],
  "11": ["eleven"],
  "12": ["twelve"],
  "13": ["thirteen"],
  "14": ["fourteen"],
  "15": ["fifteen"],
  "16": ["sixteen"],
  "17": ["seventeen"],
  "18": ["eighteen"],
  "19": ["nineteen"],
  "20": ["twenty"],
  "21": ["twenty-one", "twentyone"],
  "22": ["twenty-two", "twentytwo"],
  "23": ["twenty-three", "twentythree"],
  "24": ["twenty-four", "twentyfour"],
  "25": ["twenty-five", "twentyfive"],
  "30": ["thirty"],
  "40": ["forty"],
  "50": ["fifty"],
  "60": ["sixty"],
  "70": ["seventy"],
  "80": ["eighty"],
  "90": ["ninety"],
  "93": ["ninety-three", "ninetythree"],
  "100": ["hundred"],
  "120": ["one-twenty", "onetwenty"],
  "1st": ["first"],
  "2nd": ["second"],
  "3rd": ["third"],
  "10th": ["tenth"],
  "ok": ["okay"],
  "okay": ["ok"],
  "favour": ["favor"],
  "favor": ["favour"],
  "favourite": ["favorite"],
  "favorite": ["favourite"],
  "behaviour": ["behavior"],
  "behavior": ["behaviour"],
  "colour": ["color"],
  "color": ["colour"],
  "programme": ["program"],
  "program": ["programme"],
  "centre": ["center"],
  "center": ["centre"],
  "theatre": ["theater"],
  "theater": ["theatre"],
  "metre": ["meter"],
  "meter": ["metre"],
  "metres": ["meters"],
  "meters": ["metres"],
  "litre": ["liter"],
  "liter": ["litre"],
  "litres": ["liters"],
  "liters": ["litres"],
  "neighbour": ["neighbor"],
  "neighbor": ["neighbour"],
  "neighbours": ["neighbors"],
  "neighbors": ["neighbours"],
  "harbour": ["harbor"],
  "harbor": ["harbour"],
  "honour": ["honor"],
  "honor": ["honour"],
  "honours": ["honors"],
  "honors": ["honours"],
  "grey": ["gray"],
  "gray": ["grey"],
  "dialogue": ["dialog"],
  "dialog": ["dialogue"],
  "catalogue": ["catalog"],
  "catalog": ["catalogue"],
  "travelling": ["traveling"],
  "traveling": ["travelling"],
  "travelled": ["traveled"],
  "traveled": ["travelled"],
  "cancelled": ["canceled"],
  "canceled": ["cancelled"],
  "organise": ["organize"],
  "organize": ["organise"],
  "organised": ["organized"],
  "organized": ["organised"],
  "apologise": ["apologize"],
  "apologize": ["apologise"],
  "apologised": ["apologized"],
  "apologized": ["apologised"],
  "recognise": ["recognize"],
  "recognize": ["recognise"],
  "recognised": ["recognized"],
  "recognized": ["recognised"],
  "practise": ["practice"],
  "practice": ["practise"],
  "learnt": ["learned"],
  "learned": ["learnt"],
  "publicising": ["publicizing"],
  "publicizing": ["publicising"],
  "realise": ["realize"],
  "realize": ["realise"],
  "&": ["and"],
  "%": ["percent"],
};

const ONES_DICT = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const TENS_DICT: Record<number, string> = {
  2: "twenty", 3: "thirty", 4: "forty", 5: "fifty", 6: "sixty", 7: "seventy", 8: "eighty", 9: "ninety",
};

function twoDigitNumberWords(numStr: string): string | null {
  if (!/^\d{1,2}$/.test(numStr)) return null;
  const n = Number(numStr);
  if (n < 20) return ONES_DICT[n] ?? null;
  const t = Math.floor(n / 10);
  const r = n % 10;
  return r === 0 ? TENS_DICT[t] : `${TENS_DICT[t]}${ONES_DICT[r]}`;
}

export function stripDiacritics(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function checkMultiWordEquivalenceMatch(twoWordsInput: string, target: string): boolean {
  const parts = stripDiacritics(twoWordsInput)
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .map((p) => p.replace(/[^a-z0-9']/g, ""))
    .filter(Boolean);
  if (parts.length !== 2) return false;

  const cleanTarget = stripDiacritics(target)
    .toLowerCase()
    .replace(/[^a-z0-9'/\-\p{L}]/gu, "");

  // 1. Two words forming a hyphenated or slash token (e.g. "high speed" <-> "high-speed", "ci cd" <-> "CI/CD")
  if (cleanTarget.includes("-") || cleanTarget.includes("/")) {
    const joined = parts.join("");
    const targetJoined = cleanTarget.replace(/[-/]/g, "");
    if (joined && joined === targetJoined) return true;
  }

  // 2. Two words expanding a contraction token (e.g. "do not" <-> "don't", "i will" <-> "I'll")
  const targetNoHyphen = cleanTarget.replace(/[^a-z0-9']/g, "");
  const mapped = EQUIVALENCE_MAP[cleanTarget] || EQUIVALENCE_MAP[targetNoHyphen];
  if (mapped && mapped.length === 2 && mapped[0] === parts[0] && mapped[1] === parts[1]) {
    return true;
  }

  // 3. Two words forming a two-digit number (e.g. "thirty five" <-> "35")
  const joined = parts.join("");
  const targetNumWords = twoDigitNumberWords(targetNoHyphen);
  if (targetNumWords && targetNumWords === joined) {
    return true;
  }

  return false;
}

export function checkEquivalenceMatch(input: string, target: string): boolean {
  const normIn = stripDiacritics(input).toLowerCase().replace(/[^a-z0-9'&%\p{L}]/gu, "");
  const normTarget = stripDiacritics(target).toLowerCase().replace(/[^a-z0-9'&%\p{L}]/gu, "");

  if (normIn === normTarget) return true;

  // Direct clean check
  const cIn = input.toLowerCase().replace(/[^a-z0-9'&%\p{L}]/gu, "");
  const cTarget = target.toLowerCase().replace(/[^a-z0-9'&%\p{L}]/gu, "");

  if (cIn === cTarget) return true;

  // Dynamic integer <-> hyphenated English number word match (e.g. "35" <-> "thirty-five" / "thirtyfive")
  const inNumWords = twoDigitNumberWords(cIn);
  const targetNumWords = twoDigitNumberWords(cTarget);
  if ((inNumWords && inNumWords === normTarget) || (targetNumWords && targetNumWords === normIn)) {
    return true;
  }

  // Guard polarity inversions: affirmative auxiliary verbs must never match negative contractions (e.g. "will" != "won't")
  const NEGATIVE_CONTRACTION_POS_GUARD: Record<string, Set<string>> = {
    wont: new Set(["will"]),
    "won't": new Set(["will"]),
    didnt: new Set(["did"]),
    "didn't": new Set(["did"]),
    isnt: new Set(["is"]),
    "isn't": new Set(["is"]),
    arent: new Set(["are"]),
    "aren't": new Set(["are"]),
    wasnt: new Set(["was"]),
    "wasn't": new Set(["was"]),
    werent: new Set(["were"]),
    "weren't": new Set(["were"]),
    havent: new Set(["have"]),
    "haven't": new Set(["have"]),
    hasnt: new Set(["has"]),
    "hasn't": new Set(["has"]),
    hadnt: new Set(["had"]),
    "hadn't": new Set(["had"]),
    wouldnt: new Set(["would"]),
    "wouldn't": new Set(["would"]),
    couldnt: new Set(["could"]),
    "couldn't": new Set(["could"]),
    shouldnt: new Set(["should"]),
    "shouldn't": new Set(["should"]),
    mustnt: new Set(["must"]),
    "mustn't": new Set(["must"]),
    neednt: new Set(["need"]),
    "needn't": new Set(["need"]),
  };

  if (
    NEGATIVE_CONTRACTION_POS_GUARD[cIn]?.has(cTarget) ||
    NEGATIVE_CONTRACTION_POS_GUARD[cTarget]?.has(cIn)
  ) {
    return false;
  }

  // Check map
  const mapped = EQUIVALENCE_MAP[cIn] || EQUIVALENCE_MAP[normIn];
  if (mapped && (mapped.includes(cTarget) || mapped.includes(normTarget))) return true;

  const targetMapped = EQUIVALENCE_MAP[cTarget] || EQUIVALENCE_MAP[normTarget];
  if (targetMapped && (targetMapped.includes(cIn) || targetMapped.includes(normIn))) return true;

  // Match equivalent canonical forms (e.g. "can't" <-> "cannot" <-> "cant" both normalizing to "can not")
  if (mapped && targetMapped && mapped.join(" ") === targetMapped.join(" ")) return true;

  return false;
}

export const MIN_DICTATION_XP_ACCURACY_RATIO = 0.5;

export function isEligibleForDictationXp(
  matchedCount: number,
  totalCount: number
): boolean {
  if (
    !Number.isFinite(matchedCount) ||
    !Number.isFinite(totalCount) ||
    totalCount <= 0 ||
    matchedCount < 0
  ) {
    return false;
  }
  return matchedCount / totalCount >= MIN_DICTATION_XP_ACCURACY_RATIO;
}

// 4. Zero-Asset Synthetic Dopamine Audio Feedback (Web Audio API)
export function playSyntheticAudioFeedback(
  type: "correct" | "sentence_complete" | "incorrect" | "near_miss"
) {
  if (typeof window === "undefined") return;

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();

    if (type === "correct") {
      // Gentle, pleasant pop/click (880Hz -> 1200Hz soft chime)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } else if (type === "near_miss") {
      // Distinct soft amber nudge (440Hz -> 554Hz gentle double chime)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(554.37, ctx.currentTime + 0.1);

      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } else if (type === "sentence_complete") {
      // Sparkling Major Chord Arpeggio (C5 -> E5 -> G5 -> C6)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.06);

        gain.gain.setValueAtTime(0.15, ctx.currentTime + idx * 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.06 + 0.28);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.06);
        osc.stop(ctx.currentTime + idx * 0.06 + 0.3);
      });
    } else if (type === "incorrect") {
      // Gentle, low thud (180Hz -> 90Hz, non-intrusive)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    }
  } catch {
    // Graceful fallback if AudioContext blocked by browser autoplay policy
  }
}

// 5. SessionStorage Draft Autosave
export function saveSentenceDraft(lessonId: string, sentenceIndex: number, text: string) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(`xp_draft_${lessonId}_${sentenceIndex}`, text);
  } catch {}
}

export function loadSentenceDraft(lessonId: string, sentenceIndex: number): string {
  if (typeof window === "undefined") return "";
  try {
    return sessionStorage.getItem(`xp_draft_${lessonId}_${sentenceIndex}`) || "";
  } catch {
    return "";
  }
}

export function clearSentenceDraft(lessonId: string, sentenceIndex: number) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(`xp_draft_${lessonId}_${sentenceIndex}`);
  } catch {}
}
