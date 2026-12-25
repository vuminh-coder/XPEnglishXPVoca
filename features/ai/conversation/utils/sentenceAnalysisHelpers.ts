/**
 * Shared pure helpers for normalizing, validating, and formatting
 * AI sentence-analysis feedback and natural-phrasing rewrites.
 */

export function normalizeComparableEnglish(text?: string): string {
  if (!text) return "";
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function stripSurroundingQuotes(raw?: string): string {
  if (!raw) return "";
  return raw
    .trim()
    .replace(/^["'“”]+|["'“”]+$/g, "")
    .trim();
}

/**
 * Returns true when `candidate` looks like a conversational tutor reply directed AT the
 * learner instead of a rewrite of the learner's own sentence in the same POV.
 */
export function isReplyLikeBetterPhrasing(
  userText: string,
  candidate?: string,
  aiReply?: string,
  correctedText?: string
): boolean {
  const cleaned = stripSurroundingQuotes(candidate);
  if (!cleaned || cleaned.length < 4) return true;

  const normUser = normalizeComparableEnglish(userText);
  const normCandidate = normalizeComparableEnglish(cleaned);
  if (!normCandidate || normCandidate === normUser) return true;

  // Reject if virtually identical to correctedText (>85% token overlap)
  const normCorrected = normalizeComparableEnglish(correctedText);
  if (normCorrected) {
    if (normCandidate === normCorrected) return true;
    const wordsC = normCorrected.split(" ").filter(Boolean);
    const wordsB = normCandidate.split(" ").filter(Boolean);
    const setC = new Set(wordsC);
    const shared = wordsB.filter((w) => setC.has(w)).length;
    const overlapRatio = shared / Math.max(wordsC.length, wordsB.length, 1);
    if (overlapRatio > 0.85) return true;
  }

  // Reject if duplicating the AI tutor's conversational reply
  const normReply = normalizeComparableEnglish(aiReply);
  if (normReply && (normCandidate === normReply || normReply.includes(normCandidate))) {
    return true;
  }

  // Reject common conversational bot replies / empathy addressed back to the user
  if (
    /^(could you share a bit more|can you provide more context|i'd love to order a fresh garden salad|i totally (know|get|understand) that feeling|(yeah|oh),?\s*i totally (know|get|understand) that feeling|that sounds (so\s+)?(awesome|great|tough|hard|exhausting|fun|interesting)|i('m| am) sorry to hear|glad to hear|good for you|what makes you|how do you feel|why don't you)/i.test(
      cleaned
    )
  ) {
    return true;
  }

  // Reject obvious 1st-person -> 2nd-person POV flips (tutor addressing "you")
  const userHasFirstPerson = /\b(i|i'm|i've|i'd|i'll|my|me|we|our)\b/i.test(userText);
  const userHasSecondPerson = /\b(you|your|you're|you've|you'd|you'll)\b/i.test(userText);
  const candidateHasSecondPerson = /\b(you|your|you're|you've|you'd|you'll)\b/i.test(cleaned);
  const correctedHasSecondPerson = /\b(you|your|you're|you've|you'd|you'll)\b/i.test(
    correctedText || ""
  );
  if (
    userHasFirstPerson &&
    !userHasSecondPerson &&
    candidateHasSecondPerson &&
    !correctedHasSecondPerson
  ) {
    return true;
  }

  // Reject tutor follow-up questions generated for a learner statement
  const trimmedUser = userText.trim();
  const userIsQuestion =
    trimmedUser.endsWith("?") ||
    /^(what|why|how|when|where|who|which|do|does|did|is|are|was|were|can|could|would|will|have|has)\b/i.test(
      trimmedUser
    );
  if (!userIsQuestion && cleaned.endsWith("?")) {
    return true;
  }

  return false;
}

/**
 * Merges sentence-analysis feedback and grammar-correction explanation into
 * one concise line without duplicating overlapping guidance.
 */
export function mergeFeedbackAndExplanation(
  feedback?: string,
  explanation?: string
): string {
  const cleanFeedback = (feedback || "").trim();
  const cleanExplanation = (explanation || "")
    .replace(/^\((.*)\)$/, "$1")
    .trim();

  if (!cleanFeedback && !cleanExplanation) return "";
  if (!cleanFeedback) return cleanExplanation;
  if (!cleanExplanation) return cleanFeedback;

  const stripPunct = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();

  const normF = stripPunct(cleanFeedback);
  const normE = stripPunct(cleanExplanation);

  if (!normF) return cleanExplanation;
  if (!normE || normF === normE || normF.includes(normE)) return cleanFeedback;
  if (normE.includes(normF)) return cleanExplanation;

  const wordsF = normF.split(" ").filter((w) => w.length > 2);
  const setE = new Set(normE.split(" ").filter((w) => w.length > 2));
  const shared = wordsF.filter((w) => setE.has(w)).length;
  if (wordsF.length > 0 && shared / wordsF.length >= 0.55) {
    return cleanExplanation.length >= cleanFeedback.length
      ? cleanExplanation
      : cleanFeedback;
  }

  const left = cleanFeedback.replace(/[.!?]+$/, "");
  const lowerRight = cleanExplanation.charAt(0).toLowerCase() + cleanExplanation.slice(1);
  return `${left} — ${lowerRight}`;
}

/**
 * Picks the clearest explanation and caps it strictly at a single sentence
 * for compact Messenger-style inline fix cards.
 */
export function extractSingleSentenceExplanation(
  explanation?: string,
  feedback?: string
): string {
  const cleanExpl = (explanation || "").replace(/^\((.*)\)$/, "$1").trim();
  const cleanFb = (feedback || "").trim();
  const primary = cleanExpl || cleanFb;
  if (!primary) return "";

  const parts = primary
    .split(/(?<=[.!?])\s+(?=[\p{Lu}'"(])/u)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts[0] || primary;
}
