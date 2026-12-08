/**
 * Shared media resolver for Listening (Dictation) and Shadowing studios.
 * Single source of truth for deciding whether a lesson is played through a
 * YouTube embed or through sentence-level TTS audio.
 *
 * Client-safe: no DB / Prisma dependencies.
 */
import { extractYouTubeVideoId } from "./videoUrlHelper";
import { MOCK_VIDEO_LESSONS } from "@/features/listening/data/videoCatalogMockData";

const VIDEO_ID_PREFIX_REGEX = /^(?:vid_|yt_|video_|mov_|youtube_)/i;

export interface VideoIdentifierLessonLike {
  id?: string | null;
  slug?: string | null;
  externalId?: string | null;
  isVideo?: boolean;
  sourceType?: string | null;
  audioUrl?: string | null;
  audio_url?: string | null;
  youtubeUrl?: string | null;
  videoMetadata?: { externalId?: string | null; sourceType?: string | null } | null;
}

/**
 * Canonical, circular-dependency-free detector for whether a lesson ID and/or
 * lesson metadata represents a Video/YouTube lesson rather than an Audio/TTS lesson.
 * Avoids false positives on 11-char audio lesson IDs (e.g. "listen_0001").
 */
export function isVideoLessonIdentifier(
  lessonId?: string | null,
  lesson?: VideoIdentifierLessonLike | null
): boolean {
  const strId = lessonId ? String(lessonId).trim() : "";
  const effectiveId = strId || (lesson?.id ? String(lesson.id).trim() : "");

  if (effectiveId) {
    if (VIDEO_ID_PREFIX_REGEX.test(effectiveId)) return true;
    if (effectiveId.includes("youtube.com") || effectiveId.includes("youtu.be")) return true;
    if (
      MOCK_VIDEO_LESSONS.some(
        (v) =>
          v.id === effectiveId ||
          v.slug === effectiveId ||
          v.externalId === effectiveId
      )
    ) {
      return true;
    }
  }

  if (!lesson) return false;
  if (lesson.isVideo === true) return true;
  if (lesson.videoMetadata) return true;
  if (lesson.sourceType === "YOUTUBE") return true;

  if (lesson.slug || lesson.externalId) {
    const lSlug = lesson.slug ? String(lesson.slug).trim() : "";
    const lExt = lesson.externalId ? String(lesson.externalId).trim() : "";
    if (lExt && extractYouTubeVideoId(lExt)) return true;
    if (
      MOCK_VIDEO_LESSONS.some(
        (v) =>
          (lSlug && v.slug === lSlug) ||
          (lExt && v.externalId === lExt)
      )
    ) {
      return true;
    }
  }

  const mediaUrl = String(
    lesson.youtubeUrl || lesson.audioUrl || lesson.audio_url || ""
  ).trim();
  if (!mediaUrl) return false;
  if (mediaUrl.includes("youtube.com") || mediaUrl.includes("youtu.be")) return true;
  return Boolean(extractYouTubeVideoId(mediaUrl));
}

export interface LessonMediaInfo {
  /** True when the lesson should be rendered with the YouTube cinema frame. */
  isVideoLesson: boolean;
  /** 11-char YouTube video id, or null for audio/TTS lessons. */
  youtubeId: string | null;
  /** Value to hand to `VideoCinemaFrame.sourceUrlOrId`. */
  sourceUrlOrId: string;
}

/**
 * Resolves media info from any lesson-like object (DB lesson, mock lesson,
 * mapped video lesson). Accepts both `audioUrl` and legacy `audio_url`.
 */
export function resolveLessonMedia(lesson: any): LessonMediaInfo {
  if (!lesson) {
    return { isVideoLesson: false, youtubeId: null, sourceUrlOrId: "" };
  }

  const audioUrl: string = lesson.youtubeUrl || lesson.audioUrl || lesson.audio_url || "";
  const externalId: string = lesson.videoMetadata?.externalId || lesson.externalId || "";
  const explicitVideoHint = Boolean(
    lesson.isVideo || lesson.videoMetadata || lesson.sourceType === "YOUTUBE"
  );
  const sourceUrlOrId: string = audioUrl || externalId || lesson.id || "";

  const youtubeId = extractYouTubeVideoId(
    audioUrl || externalId || (explicitVideoHint ? lesson.id || "" : "")
  );

  const isVideoLesson = Boolean(
    isVideoLessonIdentifier(lesson.id, lesson) ||
      explicitVideoHint ||
      audioUrl.includes("youtube.com") ||
      audioUrl.includes("youtu.be") ||
      youtubeId
  );

  return { isVideoLesson, youtubeId, sourceUrlOrId: String(sourceUrlOrId) };
}

/**
 * Returns the active (possibly merged) sentence used for playback, scoring
 * and rendering. Merging concatenates text/translation/IPA and extends the
 * end time to the next sentence so video playback covers both segments.
 */
export function buildEffectiveSentence<
  T extends {
    text: string;
    startTime?: number;
    endTime?: number;
    duration?: number;
    ipa?: string;
    ipaUs?: string;
    ipaUk?: string;
    vietnamese?: string;
    translation?: string;
  },
>(sentence: T | null, nextSentence: T | null, isMergedWithNext: boolean): (T & { duration?: number }) | null {
  if (!sentence) return null;
  if (!isMergedWithNext || !nextSentence) return sentence;

  const combinedText = `${sentence.text} ${nextSentence.text}`;
  const combinedVn = `${sentence.vietnamese || sentence.translation || ""} ${
    nextSentence.vietnamese || nextSentence.translation || ""
  }`.trim();
  const sIpa = (sentence.ipa || sentence.ipaUs || sentence.ipaUk || "").trim();
  const nIpa = (nextSentence.ipa || nextSentence.ipaUs || nextSentence.ipaUk || "").trim();
  const stripSlashes = (val: string) => val.replace(/^\/+|\/+$/g, "").trim();
  const combinedIpa =
    sIpa && nIpa
      ? `/${stripSlashes(sIpa)} ${stripSlashes(nIpa)}/`
      : sIpa || nIpa || undefined;
  const start = sentence.startTime ?? 0;
  const combinedEndTime = nextSentence.endTime || (sentence.endTime ?? start) + 3;
  const sWords = (sentence as any).wordTimings;
  const nWords = (nextSentence as any).wordTimings;
  const combinedWordTimings =
    Array.isArray(sWords) && sWords.length > 0 && Array.isArray(nWords) && nWords.length > 0
      ? [...sWords, ...nWords]
      : undefined;

  return {
    ...sentence,
    text: combinedText,
    vietnamese: combinedVn,
    translation: combinedVn,
    ipa: combinedIpa,
    endTime: combinedEndTime,
    duration: Math.max(3, combinedEndTime - start),
    wordTimings: combinedWordTimings,
  };
}
