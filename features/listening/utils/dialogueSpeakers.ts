import type { TranscriptSentence } from "./listeningParser";

const GENERIC_SPEAKER_NAMES = new Set(["", "speaker", "narrator", "voice", "host"]);

/**
 * Normalizes a sentence speaker label, returning null for generic monologues
 * ("Speaker", "Narrator", blank) so dialogues and monologues are clearly distinguished.
 */
export function normalizeDialogueSpeakerName(speaker?: string | null): string | null {
  const raw = typeof speaker === "string" ? speaker.trim() : "";
  if (!raw || GENERIC_SPEAKER_NAMES.has(raw.toLowerCase())) {
    return null;
  }
  return raw;
}

/**
 * Extracts ordered unique character speakers from a transcript.
 * Returns at least 2 entries only when the lesson is a genuine multi-speaker dialogue.
 */
export function extractDistinctDialogueSpeakers(
  transcript?: Array<Pick<TranscriptSentence, "speaker">> | null
): string[] {
  if (!Array.isArray(transcript) || transcript.length === 0) return [];
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const item of transcript) {
    const name = normalizeDialogueSpeakerName(item?.speaker);
    if (name && !seen.has(name)) {
      seen.add(name);
      ordered.push(name);
    }
  }
  return ordered;
}

/**
 * Resolves a deterministic TTS speakerIndex by character identity:
 * - Multi-speaker dialogues map each named character consistently to voice 0, 1, 2...
 * - Single-speaker monologues stay on voice 0 rather than alternating gender every line.
 */
export function resolveSpeakerVoiceIndex(
  transcript: Array<Pick<TranscriptSentence, "speaker">> | undefined | null,
  sentenceIndex: number
): number {
  const speakers = extractDistinctDialogueSpeakers(transcript);
  if (speakers.length < 2) {
    return 0;
  }
  const speakerName = normalizeDialogueSpeakerName(transcript?.[sentenceIndex]?.speaker);
  if (speakerName) {
    const charIdx = speakers.indexOf(speakerName);
    if (charIdx >= 0) return charIdx;
  }
  return Math.max(0, sentenceIndex) % speakers.length;
}
