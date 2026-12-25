export type InlineDiffType = "equal" | "del" | "add";

export interface InlineDiffSegment {
  type: InlineDiffType;
  text: string;
  spaceBefore: boolean;
}

interface Token {
  raw: string;
  isClosingPunct: boolean;
  isOpeningPunct: boolean;
}

const CLOSING_PUNCT_RE = /^[.,!?;:)\]}%…”’"']+$/;
const OPENING_PUNCT_RE = /^[(\[{"‘“]+$/;

/**
 * Tokenizes an English sentence into word tokens (keeping apostrophes/hyphens)
 * and individual punctuation tokens so diffs stay crisp at word/punctuation boundaries.
 */
function tokenizeSentence(input: string): Token[] {
  const normalized = input.trim().replace(/\s+/g, " ");
  if (!normalized) return [];

  const matches = normalized.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*|[^\s]/g) || [];
  return matches.map((raw) => ({
    raw,
    isClosingPunct: CLOSING_PUNCT_RE.test(raw),
    isOpeningPunct: OPENING_PUNCT_RE.test(raw),
  }));
}

function shouldInsertSpace(prev: Token | null, curr: Token): boolean {
  if (!prev) return false;
  if (curr.isClosingPunct) return false;
  if (prev.isOpeningPunct) return false;
  return true;
}

/**
 * Computes a compact word-and-punctuation LCS inline diff between the learner's
 * original sentence and the corrected sentence.
 */
export function diffCorrectedSentence(
  original: string,
  corrected: string
): InlineDiffSegment[] {
  const cleanCorrected = corrected.trim().replace(/\s+/g, " ");
  const cleanOriginal = original.trim().replace(/\s+/g, " ");

  if (!cleanCorrected) return [];
  if (!cleanOriginal || cleanOriginal === cleanCorrected) {
    return [{ type: "equal", text: cleanCorrected, spaceBefore: false }];
  }

  const origTokens = tokenizeSentence(cleanOriginal);
  const corrTokens = tokenizeSentence(cleanCorrected);
  const m = origTokens.length;
  const n = corrTokens.length;

  // Guard against unexpectedly huge inputs with a straightforward fallback
  if (m === 0 || n === 0 || m * n > 20000) {
    return [
      { type: "del", text: cleanOriginal, spaceBefore: false },
      { type: "add", text: cleanCorrected, spaceBefore: true },
    ];
  }

  // Standard bottom-up LCS DP table
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0)
  );
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (origTokens[i].raw === corrTokens[j].raw) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  interface RawOp {
    type: InlineDiffType;
    token: Token;
  }

  const ops: RawOp[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (origTokens[i].raw === corrTokens[j].raw) {
      ops.push({ type: "equal", token: corrTokens[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      ops.push({ type: "del", token: origTokens[i] });
      i++;
    } else {
      ops.push({ type: "add", token: corrTokens[j] });
      j++;
    }
  }
  while (i < m) {
    ops.push({ type: "del", token: origTokens[i++] });
  }
  while (j < n) {
    ops.push({ type: "add", token: corrTokens[j++] });
  }

  // Merge contiguous operations of the same kind while tracking natural spacing
  const segments: InlineDiffSegment[] = [];
  let prevRenderedToken: Token | null = null;

  for (const op of ops) {
    const spaceNeeded = shouldInsertSpace(prevRenderedToken, op.token);
    const lastSegment = segments[segments.length - 1];

    if (lastSegment && lastSegment.type === op.type) {
      lastSegment.text += (spaceNeeded ? " " : "") + op.token.raw;
    } else {
      segments.push({
        type: op.type,
        text: op.token.raw,
        spaceBefore: spaceNeeded,
      });
    }
    prevRenderedToken = op.token;
  }

  return segments;
}
