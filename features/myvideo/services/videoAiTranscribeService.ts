/**
 * AI Transcript Alignment & Bilingual Subtitle Builder
 * NOTE: Never fabricates/hallucinates subtitles from a video's title alone.
 * Requires an authentic `rawTranscript` pasted by the learner (or external ASR text),
 * preserves real YouTube transcript drawer timestamps (`0:05`, `[0:05]`, `1:02:15`) when present,
 * otherwise aligns deterministically or via Gemini, and normalizes + translates EN->VI cleanly.
 */

import {
  extractDictationWord,
  formatTimestampMs,
} from "@/features/listening/services/youtubeSubtitleParser";
import {
  normalizeSubtitlePipeline,
  NormalizedCue,
} from "@/features/listening/services/subtitleNormalizer";
import { translateMissingVietnameseBatch } from "@/features/listening/services/subtitleTranslateHelper";
import { SERVER_SUBTITLE_TRANSLATE_OPTIONS } from "@/features/listening/services/serverSubtitleTranslator";
import { GEMINI_MODELS } from "@/shared/constants/aiEngine";
import { buildGeminiEndpointUrl, buildGeminiRequestInit } from "@/infrastructure/security/aiGuard";

export interface AiGeneratedSubtitleItem {
  id: number;
  start: string;
  end: string;
  duration: number;
  english: string;
  vietnamese: string;
  dictationWord: string;
  startSeconds: number;
  isAiGenerated?: boolean;
}

export interface GenerateAiSubtitlesParams {
  videoId: string;
  videoTitle: string;
  authorName?: string;
  rawTranscript?: string;
  durationSeconds?: number;
}

export class RawTranscriptRequiredError extends Error {
  code = "RAW_TRANSCRIPT_REQUIRED";
  constructor(
    message = "Video không có phụ đề CC khả dụng. Vui lòng dán nội dung transcript hoặc tải lên file .srt / .vtt thật của video để căn chỉnh phụ đề."
  ) {
    super(message);
    this.name = "RawTranscriptRequiredError";
  }
}

function parseClockToSeconds(clockStr: string): number | null {
  const parts = clockStr.trim().split(":").map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
  if (parts.length === 2) {
    const [m, s] = parts;
    if (s >= 60) return null;
    return m * 60 + s;
  }
  if (parts.length === 3) {
    const [h, m, s] = parts;
    if (m >= 60 || s >= 60) return null;
    return h * 3600 + m * 60 + s;
  }
  return null;
}

/**
 * Extracts real timestamps from YouTube "Show transcript" copy-paste formats:
 * - Standalone clock line: `0:05\nWelcome back`
 * - Prefixed clock line: `[0:05] Welcome back` / `0:05 Welcome back`
 */
export function parseTimestampedTranscriptCues(rawTranscript: string): NormalizedCue[] | null {
  const lines = rawTranscript
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return null;

  const standaloneClockRe = /^[\[(]?(\d{1,2}:\d{2}(?::\d{2})?)[\])]?$/;
  const prefixedClockRe = /^[\[(]?(\d{1,2}:\d{2}(?::\d{2})?)[\])]?(?:\s+[-–:]?\s*|\s+)(.+)$/;

  const entries: { startTime: number; text: string }[] = [];
  let pendingStart: number | null = null;

  for (const line of lines) {
    const standaloneMatch = line.match(standaloneClockRe);
    if (standaloneMatch) {
      const sec = parseClockToSeconds(standaloneMatch[1]);
      if (sec !== null) {
        pendingStart = sec;
        continue;
      }
    }

    const prefixedMatch = line.match(prefixedClockRe);
    if (prefixedMatch) {
      const sec = parseClockToSeconds(prefixedMatch[1]);
      const text = prefixedMatch[2].trim();
      if (sec !== null && text) {
        entries.push({ startTime: sec, text });
        pendingStart = null;
        continue;
      }
    }

    if (pendingStart !== null) {
      entries.push({ startTime: pendingStart, text: line });
      pendingStart = null;
    } else if (entries.length > 0) {
      entries[entries.length - 1].text = `${entries[entries.length - 1].text} ${line}`.trim();
    }
  }

  if (entries.length < 2) return null;

  const cues: NormalizedCue[] = [];
  for (let i = 0; i < entries.length; i++) {
    const startTime = parseFloat(entries[i].startTime.toFixed(3));
    const nextStart = i + 1 < entries.length ? entries[i + 1].startTime : null;
    const rawGap = nextStart !== null && nextStart > startTime ? nextStart - startTime : 3.8;
    const duration = parseFloat(Math.min(10.0, Math.max(0.8, rawGap)).toFixed(3));
    const endTime = parseFloat((startTime + duration).toFixed(3));

    cues.push({
      startTime,
      endTime,
      duration,
      textEn: entries[i].text,
    });
  }

  return cues;
}

function scaleCuesToDuration(cues: NormalizedCue[], durationSeconds?: number): NormalizedCue[] {
  if (!durationSeconds || !Number.isFinite(durationSeconds) || durationSeconds < 15 || cues.length < 4) {
    return cues;
  }
  const totalWords = cues.reduce((sum, c) => sum + c.textEn.split(/\s+/).filter(Boolean).length, 0);
  if (totalWords < 40) return cues;

  const lastEnd = cues[cues.length - 1].endTime;
  const targetSpan = Math.max(10, durationSeconds - 1.0);
  const ratio = targetSpan / Math.max(1, lastEnd);
  if (ratio >= 0.85 && ratio <= 1.15) return cues;

  const clampedRatio = Math.min(2.2, Math.max(0.55, ratio));
  let cursor = 0.5;
  return cues.map((cue) => {
    const scaledDur = parseFloat(
      Math.min(8.5, Math.max(1.4, cue.duration * clampedRatio)).toFixed(3)
    );
    const startTime = parseFloat(cursor.toFixed(3));
    const endTime = parseFloat((startTime + scaledDur).toFixed(3));
    cursor = endTime + 0.12;
    return {
      ...cue,
      startTime,
      endTime,
      duration: scaledDur,
    };
  });
}

/**
 * Deterministically segments authentic raw transcript text into natural sentences
 * with proportional spoken timestamps (~2.4 words/sec) and batch EN->VI translation.
 */
async function buildDeterministicAlignedSubtitles(
  rawTranscript: string,
  durationSeconds?: number
): Promise<AiGeneratedSubtitleItem[]> {
  const timestampedCues = parseTimestampedTranscriptCues(rawTranscript);
  if (timestampedCues) {
    const normalized = normalizeSubtitlePipeline(timestampedCues, []);
    const translated = await translateMissingVietnameseBatch(
      normalized,
      SERVER_SUBTITLE_TRANSLATE_OPTIONS
    );
    return translated.map((item, idx) => ({
      id: idx + 1,
      start: formatTimestampMs(item.startTime),
      end: formatTimestampMs(item.endTime),
      duration: item.duration,
      english: item.textEn,
      vietnamese: item.textVn,
      dictationWord: extractDictationWord(item.textEn),
      startSeconds: item.startTime,
      isAiGenerated: false,
    }));
  }

  const cleanedLines = rawTranscript
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split(/\n+/)
    .map((line) => line.replace(/^\[\d{1,2}:\d{2}(?::\d{2})?\]\s*/, "").trim())
    .filter((line) => line.length > 0);

  const sentenceChunks: string[] = [];
  for (const line of cleanedLines) {
    const parts = line
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const part of parts) {
      const words = part.split(/\s+/).filter(Boolean);
      if (words.length <= 16) {
        sentenceChunks.push(part);
      } else {
        for (let i = 0; i < words.length; i += 12) {
          sentenceChunks.push(words.slice(i, i + 12).join(" "));
        }
      }
    }
  }

  let cursor = 0.5;
  const rawCues: NormalizedCue[] = sentenceChunks.map((textEn) => {
    const wordCount = Math.max(2, textEn.split(/\s+/).filter(Boolean).length);
    const dur = parseFloat(Math.min(7.5, Math.max(1.8, wordCount / 2.4)).toFixed(3));
    const startTime = parseFloat(cursor.toFixed(3));
    const endTime = parseFloat((startTime + dur).toFixed(3));
    cursor = endTime + 0.15;
    return {
      startTime,
      endTime,
      duration: dur,
      textEn,
    };
  });

  const scaledCues = scaleCuesToDuration(rawCues, durationSeconds);
  const normalized = normalizeSubtitlePipeline(scaledCues, []);
  const translated = await translateMissingVietnameseBatch(
    normalized,
    SERVER_SUBTITLE_TRANSLATE_OPTIONS
  );

  return translated.map((item, idx) => ({
    id: idx + 1,
    start: formatTimestampMs(item.startTime),
    end: formatTimestampMs(item.endTime),
    duration: item.duration,
    english: item.textEn,
    vietnamese: item.textVn,
    dictationWord: extractDictationWord(item.textEn),
    startSeconds: item.startTime,
    isAiGenerated: true,
  }));
}

function splitTranscriptIntoChunks(raw: string, maxChars = 5500, maxChunks = 3): string[] {
  if (raw.length <= maxChars) return [raw];
  const chunks: string[] = [];
  let cursor = 0;
  while (cursor < raw.length && chunks.length < maxChunks) {
    let end = Math.min(raw.length, cursor + maxChars);
    if (end < raw.length) {
      const nl = raw.lastIndexOf("\n", end);
      const period = raw.lastIndexOf(". ", end);
      const space = raw.lastIndexOf(" ", end);
      const splitAt = Math.max(nl, period > cursor + 200 ? period + 1 : -1, space > cursor + 200 ? space : -1);
      if (splitAt > cursor + 200) end = splitAt;
    }
    const piece = raw.slice(cursor, end).trim();
    if (piece) chunks.push(piece);
    cursor = end;
  }
  return chunks;
}

export async function generateAiSubtitlesForVideo({
  videoId,
  videoTitle,
  authorName = "YouTube Creator",
  rawTranscript,
  durationSeconds,
}: GenerateAiSubtitlesParams): Promise<AiGeneratedSubtitleItem[]> {
  void videoId;
  const cleanTranscript = rawTranscript?.trim() || "";
  if (cleanTranscript.length < 10) {
    throw new RawTranscriptRequiredError();
  }

  // Prefer exact genuine YouTube transcript drawer timestamps whenever pasted
  const timestampedCues = parseTimestampedTranscriptCues(cleanTranscript);
  if (timestampedCues) {
    const normalized = normalizeSubtitlePipeline(timestampedCues, []);
    const translated = await translateMissingVietnameseBatch(
      normalized,
      SERVER_SUBTITLE_TRANSLATE_OPTIONS
    );
    return translated.map((item, idx) => ({
      id: idx + 1,
      start: formatTimestampMs(item.startTime),
      end: formatTimestampMs(item.endTime),
      duration: item.duration,
      english: item.textEn,
      vietnamese: item.textVn,
      dictationWord: extractDictationWord(item.textEn),
      startSeconds: item.startTime,
      isAiGenerated: false,
    }));
  }

  const { getServerGeminiApiKey } = await import("@/infrastructure/security/aiGuard");
  const apiKey = getServerGeminiApiKey() || "";
  if (apiKey) {
    const chunks = splitTranscriptIntoChunks(cleanTranscript, 5500, 3);
    const consumedLen = chunks.join(" ").length;
    const remainderText = cleanTranscript.length > consumedLen + 50 ? cleanTranscript.slice(consumedLen).trim() : "";

    const modelsToTry = GEMINI_MODELS;
    let runningTime = 0.5;
    const allCues: NormalizedCue[] = [];
    const allVnPairs: { startTime: number; endTime: number; textVn: string }[] = [];
    let geminiSucceeded = true;

    for (const chunk of chunks) {
      const prompt = `You are an expert bilingual speech and subtitle alignment engine.
Convert the following authentic raw transcript into a clean, synchronized bilingual subtitle timeline for English language learners. Do NOT invent extra dialogue not present in the transcript.

Video Title: "${videoTitle}"
Author: "${authorName}"
Raw Transcript:
"${chunk}"

Requirements:
1. Preserve the exact wording from the transcript; divide only at natural sentence/clause boundaries (max 15 words per cue).
2. Assign realistic progressive timestamps (startTime starting at ${runningTime.toFixed(1)}, duration 1.8 to 7.0 seconds proportional to word count, non-overlapping).
3. Provide accurate natural Vietnamese translations for each sentence.
4. Output strictly a JSON array:
[
  {
    "startTime": ${runningTime.toFixed(1)},
    "duration": 3.8,
    "english": "Exact sentence from transcript.",
    "vietnamese": "Bản dịch tiếng Việt chuẩn xác."
  }
]`;

      let chunkAligned = false;
      for (const modelName of modelsToTry) {
        try {
          const res = await fetch(
            buildGeminiEndpointUrl(modelName),
            buildGeminiRequestInit(
              apiKey,
              {
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                  temperature: 0.1,
                  maxOutputTokens: 4000,
                  responseMimeType: "application/json",
                },
              },
              12000
            )
          );

          if (res.ok) {
            const data = await res.json();
            const rawJsonText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
            if (rawJsonText) {
              const cleanedText = rawJsonText.trim().replace(/^```(?:json)?|```$/g, "").trim();
              const parsed = JSON.parse(cleanedText);
              if (Array.isArray(parsed) && parsed.length > 0) {
                for (const item of parsed) {
                  const textEn = String(item?.english || "").trim();
                  if (!textEn) continue;
                  const candidateStart =
                    typeof item.startTime === "number" ? parseFloat(item.startTime.toFixed(3)) : runningTime;
                  const startSec = Math.max(runningTime, candidateStart);
                  const dur =
                    typeof item.duration === "number"
                      ? Math.max(1.2, parseFloat(item.duration.toFixed(3)))
                      : 3.5;
                  const endSec = parseFloat((startSec + dur).toFixed(3));
                  runningTime = endSec + 0.15;

                  allCues.push({ startTime: startSec, endTime: endSec, duration: dur, textEn });
                  const vnText = String(item?.vietnamese || "").trim();
                  if (vnText) {
                    allVnPairs.push({ startTime: startSec, endTime: endSec, textVn: vnText });
                  }
                }
                chunkAligned = true;
                break;
              }
            }
          }
        } catch (e: any) {
          console.warn(`[Gemini AI Transcribe] ${modelName} warning:`, e?.message || e);
        }
      }

      if (!chunkAligned) {
        geminiSucceeded = false;
        break;
      }
    }

    if (geminiSucceeded && allCues.length > 0) {
      if (remainderText.length >= 10) {
        const tailAligned = await buildDeterministicAlignedSubtitles(remainderText);
        for (const t of tailAligned) {
          const startSec = parseFloat(runningTime.toFixed(3));
          const dur = Math.max(1.2, t.duration);
          const endSec = parseFloat((startSec + dur).toFixed(3));
          runningTime = endSec + 0.15;
          allCues.push({ startTime: startSec, endTime: endSec, duration: dur, textEn: t.english });
          if (t.vietnamese) {
            allVnPairs.push({ startTime: startSec, endTime: endSec, textVn: t.vietnamese });
          }
        }
      }

      const scaled = scaleCuesToDuration(allCues, durationSeconds);
      const normalized = normalizeSubtitlePipeline(scaled, allVnPairs);
      const withVn = await translateMissingVietnameseBatch(
        normalized,
        SERVER_SUBTITLE_TRANSLATE_OPTIONS
      );
      return withVn.map((item, idx) => ({
        id: idx + 1,
        start: formatTimestampMs(item.startTime),
        end: formatTimestampMs(item.endTime),
        duration: item.duration,
        english: item.textEn,
        vietnamese: item.textVn,
        dictationWord: extractDictationWord(item.textEn),
        startSeconds: item.startTime,
        isAiGenerated: true,
      }));
    }
  }

  return await buildDeterministicAlignedSubtitles(cleanTranscript, durationSeconds);
}
