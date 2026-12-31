import type { SubtitleSentence, YouTubeVideoItem } from "@/stores/videoStore";

export type VideoCategory = YouTubeVideoItem["category"];
export type VideoLevel = YouTubeVideoItem["level"];

export const VALID_VIDEO_CATEGORIES: VideoCategory[] = [
  "Communication",
  "Business",
  "TED Talks",
  "Movies",
  "News",
  "IELTS/TOEIC",
  "General",
];

export const VALID_VIDEO_LEVELS: VideoLevel[] = ["Easy", "Medium", "Hard"];

/**
 * Normalizes duration values like `"00:24:21.120"`, `"00:40:09.983"`, `"15:04"`, or numeric seconds
 * into clean user-facing `"MM:SS"` (under 1 hour) or `"H:MM:SS"` (1 hour+), stripping milliseconds and leading `"00:"`.
 */
export function formatCompactVideoDuration(rawDuration: string | number | null | undefined): string {
  if (typeof rawDuration === "number") {
    if (!Number.isFinite(rawDuration) || rawDuration < 0) return "00:00";
    const totalSecs = Math.floor(rawDuration);
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  const trimmed = String(rawDuration || "").trim();
  if (!trimmed) return "00:00";

  // Match HH:MM:SS(.mmm) or MM:SS(.mmm)
  const hmsMatch = trimmed.match(/^(\d{1,2}):(\d{1,2}):(\d{1,2})(?:\.\d+)?$/);
  if (hmsMatch) {
    const h = parseInt(hmsMatch[1], 10);
    const m = parseInt(hmsMatch[2], 10);
    const s = parseInt(hmsMatch[3], 10);
    if (h > 0) {
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  const msMatch = trimmed.match(/^(\d{1,3}):(\d{1,2})(?:\.\d+)?$/);
  if (msMatch) {
    const totalMins = parseInt(msMatch[1], 10);
    const s = parseInt(msMatch[2], 10);
    if (totalMins >= 60) {
      const h = Math.floor(totalMins / 60);
      const m = totalMins % 60;
      return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    return `${String(totalMins).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  // Strip trailing fractional seconds if unconventional format
  return trimmed.replace(/\.\d+$/, "");
}

export interface VideoClassificationInput {
  videoId?: string;
  title?: string;
  authorName?: string;
  subtitles?: Array<Pick<SubtitleSentence, "textEn" | "startTime" | "endTime">>;
}

export interface VideoClassificationResult {
  category: VideoCategory;
  level: VideoLevel;
}

function sampleSubtitlesText(
  subtitles: VideoClassificationInput["subtitles"] = [],
  maxLines = 24
): string {
  if (!Array.isArray(subtitles) || subtitles.length === 0) return "";
  if (subtitles.length <= maxLines) {
    return subtitles.map((s) => s.textEn || "").join(" ");
  }
  const picks: string[] = [];
  const last = subtitles.length - 1;
  for (let i = 0; i < maxLines; i++) {
    const idx = Math.floor((i * last) / (maxLines - 1));
    picks.push(subtitles[idx]?.textEn || "");
  }
  return picks.join(" ");
}

/**
 * Deterministic multi-signal classifier for category & difficulty level (`Easy | Medium | Hard`)
 * based on title, channel name, speaking rate (WPM), and lexical complexity.
 */
export function classifyVideoDeterministically(
  input: VideoClassificationInput
): VideoClassificationResult {
  const title = (input.title || "").trim();
  const author = (input.authorName || "").trim();
  const sampleText = sampleSubtitlesText(input.subtitles);
  const titleLower = title.toLowerCase();
  const headerCombined = `${title} ${author}`.toLowerCase();
  const fullCombined = `${headerCombined} ${sampleText}`.toLowerCase();

  // 1. Category Classification (ordered specificity + weighted matches)
  let category: VideoCategory = "Communication";

  const categoryMatchers: Array<{
    cat: VideoCategory;
    headerWeight: number;
    headerRe: RegExp;
    bodyRe: RegExp;
  }> = [
    {
      cat: "IELTS/TOEIC",
      headerWeight: 4,
      headerRe: /\b(ielts|toeic|toefl|cambridge|band\s*[5-9]|luyện\s*nghe.*ielts|listening\s*test|academic\s*english|đề\s*thi|mock\s*test)\b/iu,
      bodyRe: /\b(ielts|toeic|toefl|academic|examiner|section\s*[1-4]|part\s*[1-4])\b/i,
    },
    {
      cat: "TED Talks",
      headerWeight: 4,
      headerRe: /\b(ted|tedx|ted-ed|commencement|keynote|stanford|harvard|oxford\s*union|mit\s*open)\b/i,
      bodyRe: /\b(ted\s*talk|tedx|ideas\s*worth\s*spreading|commencement)\b/i,
    },
    {
      cat: "Business",
      headerWeight: 3,
      headerRe: /\b(business|startup|marketing|finance|economy|corporate|leadership|management|entrepreneur|meeting|career|pitch|ceo|sales|negotiate|interview|kinh\s*doanh|công\s*sở)\b/iu,
      bodyRe: /\b(revenue|quarter|stakeholder|strategy|client|deadline|budget|investment|marketing|enterprise)\b/i,
    },
    {
      cat: "News",
      headerWeight: 3,
      headerRe: /\b(news|bbc|cnn|voa|reuters|economist|npr|documentary|breaking|world\s*news|tin\s*tức|thời\s*sự)\b/iu,
      bodyRe: /\b(correspondent|breaking\s*news|government|minister|parliament|inflation|reported\s*today)\b/i,
    },
    {
      cat: "Movies",
      headerWeight: 3,
      headerRe: /\b(movie|film|cinema|trailer|sitcom|series|netflix|episode|drama|comedy|cartoon|phim)\b/iu,
      bodyRe: /\b(season\s*\d+|episode\s*\d+|scene|starring|character|soundtrack)\b/i,
    },
    {
      cat: "Communication",
      headerWeight: 2,
      headerRe: /\b(vlog|chậm\s*rãi|giao\s*tiếp|miêu\s*tả|conversation|daily|everyday|speak|speaking|listening|shadowing|phrase|idiom|travel|street|life|story|podcast|english\s*lesson|học\s*tiếng\s*anh)\b/iu,
      bodyRe: /\b(hey\s*guys|welcome\s*back|today\s*we|everyday\s*english|how\s*you\s*say)\b/i,
    },
  ];

  let bestCat: VideoCategory = "General";
  let bestScore = 0;

  for (const matcher of categoryMatchers) {
    let score = 0;
    const headerMatches = headerCombined.match(new RegExp(matcher.headerRe.source, "giu"));
    if (headerMatches) {
      score += headerMatches.length * matcher.headerWeight;
    }
    const bodyMatches = fullCombined.match(new RegExp(matcher.bodyRe.source, "gi"));
    if (bodyMatches) {
      score += Math.min(4, bodyMatches.length);
    }
    if (score > bestScore) {
      bestScore = score;
      bestCat = matcher.cat;
    }
  }
  category = bestScore > 0 ? bestCat : "General";

  // 2. Difficulty Level Classification (`Easy | Medium | Hard`)
  let difficultyScore = 0;

  if (
    /\b(chậm\s*rãi|slow|beginner|cơ\s*bản|dễ|a1|a2|easy|basic|mất\s*gốc|elementary|kids)\b/iu.test(
      titleLower
    )
  ) {
    difficultyScore -= 2.2;
  }
  if (
    /\b(advanced|nâng\s*cao|khó|c1|c2|native\s*speed|quantum|neuroscience|philosophy|macroeconomics|band\s*[89]|ielts\s*[89])\b/iu.test(
      titleLower
    )
  ) {
    difficultyScore += 2.2;
  }

  const subs = Array.isArray(input.subtitles) ? input.subtitles : [];
  if (subs.length > 0) {
    let totalWords = 0;
    let longWords = 0;
    let totalWordChars = 0;
    let activeDurationSec = 0;

    for (const s of subs) {
      const text = (s.textEn || "").trim();
      const words = text.match(/[A-Za-z]{2,}/g) || [];
      totalWords += words.length;
      for (const w of words) {
        totalWordChars += w.length;
        if (w.length >= 8) longWords++;
      }
      const dur =
        Number.isFinite(s.endTime) && Number.isFinite(s.startTime)
          ? Math.max(0.4, s.endTime - s.startTime)
          : 0;
      activeDurationSec += dur;
    }

    if (totalWords >= 12 && activeDurationSec > 5) {
      const wpm = totalWords / (activeDurationSec / 60);
      if (wpm < 115) difficultyScore -= 1.4;
      else if (wpm > 158) difficultyScore += 1.4;
    }

    if (totalWords >= 12) {
      const avgWordLen = totalWordChars / totalWords;
      const longWordRatio = longWords / totalWords;
      if (avgWordLen < 4.35 && longWordRatio < 0.08) {
        difficultyScore -= 0.7;
      } else if (avgWordLen >= 5.15 || longWordRatio >= 0.16) {
        difficultyScore += 1.1;
      }
    }
  }

  let level: VideoLevel = "Medium";
  if (difficultyScore <= -1.0) {
    level = "Easy";
  } else if (difficultyScore >= 1.5) {
    level = "Hard";
  }

  return { category, level };
}

/**
 * Calls server AI classifier (`POST /api/youtube/classify`) with automatic instant deterministic fallback.
 * Never throws or blocks video import.
 */
export async function classifyVideoWithAiFallback(
  input: VideoClassificationInput
): Promise<VideoClassificationResult> {
  const localFallback = classifyVideoDeterministically(input);

  if (typeof fetch !== "function" || !input.videoId) {
    return localFallback;
  }

  try {
    const sampledSubs = Array.isArray(input.subtitles)
      ? input.subtitles.slice(0, 20).map((s) => ({
          textEn: (s.textEn || "").slice(0, 200),
          startTime: s.startTime,
          endTime: s.endTime,
        }))
      : [];

    const res = await fetch("/api/youtube/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        videoId: input.videoId,
        title: (input.title || "").slice(0, 200),
        authorName: (input.authorName || "").slice(0, 120),
        subtitles: sampledSubs,
      }),
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) return localFallback;
    const data = await res.json();

    const category = VALID_VIDEO_CATEGORIES.includes(data?.category)
      ? (data.category as VideoCategory)
      : localFallback.category;
    const level = VALID_VIDEO_LEVELS.includes(data?.level)
      ? (data.level as VideoLevel)
      : localFallback.level;

    return { category, level };
  } catch {
    return localFallback;
  }
}
