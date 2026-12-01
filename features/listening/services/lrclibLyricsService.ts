/**
 * LRCLIB Open Synced Lyrics Engine - Auto Subtitle Generator for YouTube Music & Acoustic Videos
 * Fetches time-synced lyrics ([mm:ss.xx] lines) from open LRCLIB database and translates to Vietnamese.
 * Also supports auto-stitching lyrics for compilation videos (Music Mix / Acoustic Compilation with Tracklists in description).
 */

import { RawSubtitleItem } from "@/features/listening/services/youtubeSubtitleService";
import { decodeXmlEntities, extractDictationWord } from "@/features/listening/services/youtubeSubtitleParser";

export interface LrclibLyricResponse {
  id: number;
  name: string;
  artistName: string;
  albumName?: string;
  duration?: number;
  syncedLyrics?: string; // "[00:12.34] Lyric line..."
  plainLyrics?: string;
}

/**
 * Clean video title to extract song name & artist name
 * Example: "Rick Astley - Never Gonna Give You Up (Official Music Video)" -> title="Never Gonna Give You Up", artist="Rick Astley"
 */
export function parseArtistAndTrackFromTitle(videoTitle: string, authorName?: string): { trackName: string; artistName?: string } {
  if (!videoTitle) return { trackName: "" };

  const clean = videoTitle
    .replace(/[\(\[\{].*?[\)\]\}]/g, "") // Remove (Official Video), [MV], etc.
    .replace(/\|\s*.*/g, "") // Remove trailing | comments
    .replace(/ft\..*/i, "")
    .replace(/feat\..*/i, "")
    .trim();

  // Check if title has "Artist - Track"
  if (clean.includes("-")) {
    const parts = clean.split("-");
    const artistName = parts[0].trim();
    const trackName = parts.slice(1).join("-").trim();
    if (trackName.length > 0 && artistName.length > 0) {
      return { trackName, artistName };
    }
  }

  // Fallback: use clean title as trackName and authorName as artistName
  const artistName = authorName ? authorName.replace(/VEVO|Official|Topic|Radio/gi, "").trim() : undefined;
  return { trackName: clean, artistName };
}

/**
 * Parse Synced LRC format string into RawSubtitleItem[] array with exact millisecond timestamps
 * Format: [mm:ss.xx] Lyric text
 * Supports optional maxAllowedEndTimeSec to prevent lyrics bleeding into next song in compilations.
 */
export function parseLrcContent(
  lrcText: string,
  timeOffsetSec: number = 0,
  maxAllowedEndTimeSec?: number
): RawSubtitleItem[] {
  if (!lrcText || !lrcText.includes("[")) return [];

  const lines = lrcText.split("\n");
  const rawItems: { startTime: number; textEn: string }[] = [];

  const lrcRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]\s*(.*)/;

  for (const line of lines) {
    const match = lrcRegex.exec(line.trim());
    if (match) {
      const mins = parseInt(match[1], 10);
      const secs = parseInt(match[2], 10);
      const msPart = match[3];
      const ms = msPart.length === 2 ? parseInt(msPart, 10) * 10 : parseInt(msPart, 10);

      const startTime = parseFloat((timeOffsetSec + mins * 60 + secs + ms / 1000).toFixed(3));
      const textEn = decodeXmlEntities(match[4].trim());

      if (textEn && textEn.length > 0 && !isNaN(startTime)) {
        // Skip lyrics starting at or after next track start
        if (maxAllowedEndTimeSec && startTime >= maxAllowedEndTimeSec) {
          continue;
        }
        rawItems.push({ startTime, textEn });
      }
    }
  }

  if (rawItems.length === 0) return [];

  rawItems.sort((a, b) => a.startTime - b.startTime);

  // Calculate durations and endTimes with maxAllowedEndTimeSec capping
  const result: RawSubtitleItem[] = [];
  for (let i = 0; i < rawItems.length; i++) {
    const item = rawItems[i];
    const nextItem = rawItems[i + 1];
    let duration: number;

    if (nextItem) {
      const gap = parseFloat((nextItem.startTime - item.startTime).toFixed(3));
      duration = Math.min(gap, 6.0); // Cap line duration at 6s max
    } else {
      duration = 4.0;
    }

    duration = Math.max(0.8, parseFloat(duration.toFixed(3)));
    let endTime = parseFloat((item.startTime + duration).toFixed(3));

    if (maxAllowedEndTimeSec && endTime > maxAllowedEndTimeSec) {
      endTime = maxAllowedEndTimeSec;
    }

    if (endTime > item.startTime) {
      result.push({
        startTime: item.startTime,
        endTime,
        textEn: item.textEn,
        textVn: "", // Will be filled by auto-translation
        dictationWord: extractDictationWord(item.textEn),
      });
    }
  }

  return result;
}

/**
 * Strict Compilation Timeline Validator & Sanitizer
 * Ensures no overlapping lines, strict chronological sorting, and valid start/end bounds.
 */
export function validateAndSanitizeCompilationLyrics(
  items: RawSubtitleItem[],
  maxVideoDurationSec?: number
): RawSubtitleItem[] {
  if (!Array.isArray(items) || items.length === 0) return [];

  // Sort by startTime
  const sorted = [...items].sort((a, b) => a.startTime - b.startTime);
  const sanitized: RawSubtitleItem[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const current = { ...sorted[i] };
    const next = sorted[i + 1];

    // Ensure startTime < endTime
    if (current.endTime <= current.startTime) {
      current.endTime = parseFloat((current.startTime + 2.5).toFixed(3));
    }

    // Prevent overlap into next line's startTime
    if (next && current.endTime > next.startTime) {
      const maxAllowedEnd = parseFloat((next.startTime - 0.05).toFixed(3));
      if (maxAllowedEnd > current.startTime) {
        current.endTime = maxAllowedEnd;
      }
    }

    // Clamp against maxVideoDuration if available
    if (maxVideoDurationSec && current.endTime > maxVideoDurationSec) {
      if (current.startTime >= maxVideoDurationSec) continue; // Skip lines starting after video ended
      current.endTime = maxVideoDurationSec;
    }

    current.duration = parseFloat((current.endTime - current.startTime).toFixed(3));
    sanitized.push(current);
  }

  return sanitized;
}

/**
 * Helper to fetch lyrics for a single track item in a compilation video.
 * Enforces isSafeLrclibCandidate so timestamped chapters never hallucinate random songs.
 */
async function fetchSingleTrackLyrics(
  track: {
    startSec: number;
    nextTrackStartSec?: number;
    rawTitle: string;
  },
  authorName?: string
): Promise<{ songItems: RawSubtitleItem[]; title: string }> {
  try {
    if (!track.rawTitle || NON_MUSIC_TITLE_RE.test(track.rawTitle)) {
      return { songItems: [], title: track.rawTitle };
    }

    const trackDuration =
      typeof track.nextTrackStartSec === "number" && track.nextTrackStartSec > track.startSec
        ? track.nextTrackStartSec - track.startSec
        : undefined;

    const searchUrl = `https://lrclib.net/api/search?q=${encodeURIComponent(track.rawTitle)}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const lrcRes = await fetch(searchUrl, {
      headers: { "User-Agent": "XP-Voca-Music-Lyrics-Engine/1.0" },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (lrcRes.ok) {
      const results: LrclibLyricResponse[] = await lrcRes.json();
      if (Array.isArray(results) && results.length > 0) {
        const best = results.find((r) =>
          isSafeLrclibCandidate(r, track.rawTitle, authorName, trackDuration)
        );
        if (best && best.syncedLyrics) {
          const maxAllowedEndTimeSec = track.nextTrackStartSec ? track.nextTrackStartSec - 0.2 : undefined;
          const songItems = parseLrcContent(best.syncedLyrics, track.startSec, maxAllowedEndTimeSec);
          if (songItems.length > 0) {
            return { songItems, title: track.rawTitle };
          }
        }
      }
    }
  } catch {}
  return { songItems: [], title: track.rawTitle };
}

/**
 * Concurrency-limited parallel batch execution
 */
export async function batchFetchConcurrency<T, R>(
  items: T[],
  concurrencyLimit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += concurrencyLimit) {
    const chunk = items.slice(i, i + concurrencyLimit);
    const chunkResults = await Promise.all(chunk.map((item) => fn(item)));
    results.push(...chunkResults);
  }
  return results;
}

const MUSIC_SIGNAL_RE =
  /\b(music|song|songs|mix|lofi|playlist|acoustic|lyrics?|album|chill|hits|soundtrack|ost|mv|official audio|official video|music video|cover|ballad|pop|rock|jazz|vevo|feat|ft\.|nhạc|bài hát|tuyển tập)\b/i;

const CHAPTER_STOP_TITLE_RE =
  /^(intro|introduction|outro|conclusion|summary|overview|setup|installation|chapter\s+\d+|part\s+\d+|lesson\s+\d+|q\s*&\s*a|demo|recap)$/i;

/**
 * Fetch and stitch LRCLIB lyrics for YouTube Compilation Videos (Music Mixes with Tracklists in description)
 * Uses 4x Parallel Batch Fetching and validates every candidate via isSafeLrclibCandidate.
 */
export async function fetchCompilationTracklistLyrics(
  videoId: string,
  videoTitle?: string,
  authorName?: string
): Promise<RawSubtitleItem[]> {
  if (!videoId) return [];
  if (videoTitle && NON_MUSIC_TITLE_RE.test(videoTitle)) return [];

  try {
    // Fetch description via YouTube Innertube API (bypasses Google consent HTML blocks)
    let desc = "";
    try {
      const innertubeRes = await fetch("https://www.youtube.com/youtubei/v1/player", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        },
        body: JSON.stringify({
          videoId,
          context: { client: { clientName: "WEB", clientVersion: "2.20240501.00.00", hl: "en", gl: "US" } },
        }),
        signal: AbortSignal.timeout(4000),
        cache: "no-store",
      });

      if (innertubeRes.ok) {
        const innertubeData = await innertubeRes.json();
        desc = innertubeData?.videoDetails?.shortDescription || "";
      }
    } catch {}

    if (!desc) {
      const watchRes = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
        signal: AbortSignal.timeout(4000),
      });

      if (watchRes.ok) {
        const html = await watchRes.text();
        const descMatch =
          /"shortDescription"\s*:\s*"([\s\S]*?)"\s*,\s*"(?:isCrawlable|author)/.exec(html) ||
          /"description"\s*:\s*\{\s*"simpleText"\s*:\s*"([\s\S]*?)"/.exec(html);

        if (descMatch && descMatch[1]) {
          desc = descMatch[1].replace(/\\n/g, "\n").replace(/\\"/g, '"');
        }
      }
    }

    if (!desc) return [];

    const timestampRegex = /(\d{1,2}:\d{2}(?::\d{2})?)\s*[-:]?\s*([^\n]+)/g;
    const rawTracks: { startSec: number; rawTitle: string }[] = [];
    let m: RegExpExecArray | null;

    while ((m = timestampRegex.exec(desc)) !== null) {
      const timeStr = m[1];
      const parts = timeStr.split(":").map(Number);
      let seconds = 0;
      if (parts.length === 3) seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
      else if (parts.length === 2) seconds = parts[0] * 60 + parts[1];

      const rawTitle = m[2]
        .replace(/^\d+[\.\)]\s*/, "") // Remove track numbering "1. "
        .replace(/-\s*Helions.*/i, "")
        .replace(/-\s*Official.*/i, "")
        .trim();

      if (rawTitle.length > 2) {
        rawTracks.push({ startSec: seconds, rawTitle });
      }
    }

    if (rawTracks.length < 2) return [];

    // Guard against regular video chapter timestamps (e.g. "00:00 Intro", "05:10 Setup")
    const artistDashCount = rawTracks.filter((t) => /\s[-–]\s/.test(t.rawTitle)).length;
    const chapterNoiseCount = rawTracks.filter((t) => CHAPTER_STOP_TITLE_RE.test(t.rawTitle)).length;
    const hasTitleMusicHint = MUSIC_SIGNAL_RE.test(`${videoTitle || ""} ${authorName || ""}`);
    if (chapterNoiseCount >= 2 && !hasTitleMusicHint && artistDashCount < 2) {
      return [];
    }
    if (!hasTitleMusicHint && artistDashCount < 2) {
      return [];
    }

    // Attach nextTrackStartSec for song boundary capping
    const tracks = rawTracks.map((t, idx) => ({
      ...t,
      nextTrackStartSec: rawTracks[idx + 1] ? rawTracks[idx + 1].startSec : undefined,
    }));

    console.log(`[Compilation Lyrics Engine] Extracted ${tracks.length} timestamped tracklist items for video ${videoId}!`);

    const stitchedItems: RawSubtitleItem[] = [];

    // Parallel batch fetching with concurrency limit = 4 (processes ALL tracks in ~2s)
    const fetchedResults = await batchFetchConcurrency(tracks, 4, (t) =>
      fetchSingleTrackLyrics(t, authorName)
    );

    let tracksWithLyrics = 0;
    for (const res of fetchedResults) {
      if (res.songItems.length > 0) {
        tracksWithLyrics++;
        stitchedItems.push(...res.songItems);
        console.log(`[Compilation Engine] Added ${res.songItems.length} lyrics lines starting for "${res.title}"`);
      }
    }

    if (stitchedItems.length > 0) {
      const validated = validateAndSanitizeCompilationLyrics(stitchedItems);
      console.log(`[Compilation Lyrics Engine] SUCCESS! Track coverage: ${tracksWithLyrics}/${tracks.length} | Lyrics coverage: ${validated.length} lines for video ${videoId}!`);
      return validated;
    }
  } catch (err: any) {
    console.warn("[Compilation Lyrics Engine] Warning:", err?.message || err);
  }

  return [];
}

const NON_MUSIC_TITLE_RE =
  /\b(6 minute english|bbc learning english|ted talk|ted-ed|tedx|ielts|toeic|toefl|commencement|speech|lecture|podcast|interview|documentary|tutorial|grammar|lesson|listening practice|news|pronunciation|vocabulary|course|deep dive|coding|programming|developer|framework|python|javascript|typescript|react|nextjs|keynote|conference|seminar|webinar|explained|guide|review|unboxing|vlog)\b|\|\s*TED\b|\bTED\s*:/i;

const GENERIC_QUERY_STOP_WORDS = new Set([
  "video", "youtube", "english", "tieng", "anh", "hoc", "official", "lyric", "lyrics",
  "audio", "music", "mv", "hd", "4k", "full", "cover", "live", "version", "ft", "feat",
  "the", "and", "for", "with", "from", "a", "an", "of", "in", "on", "to",
]);

function normalizeTokenSet(input: string): Set<string> {
  return new Set(
    input
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 2 && !GENERIC_QUERY_STOP_WORDS.has(w))
  );
}

/**
 * Rejects placeholder/educational titles and ensures LRCLIB result actually matches the requested track & duration.
 */
export function isSafeLrclibCandidate(
  candidate: LrclibLyricResponse,
  videoTitle: string,
  authorName?: string,
  durationSeconds?: number
): boolean {
  if (!candidate || !candidate.syncedLyrics || candidate.syncedLyrics.length <= 50) {
    return false;
  }

  if (durationSeconds && durationSeconds > 30 && typeof candidate.duration === "number" && candidate.duration > 0) {
    const allowedDelta = Math.max(45, durationSeconds * 0.35);
    if (Math.abs(candidate.duration - durationSeconds) > allowedDelta) {
      return false;
    }
  }

  const queryTokens = normalizeTokenSet(`${videoTitle} ${authorName || ""}`);
  const candTokens = normalizeTokenSet(`${candidate.name || ""} ${candidate.artistName || ""}`);
  if (queryTokens.size === 0 || candTokens.size === 0) {
    return false;
  }

  let matched = 0;
  for (const tok of candTokens) {
    if (queryTokens.has(tok)) matched++;
  }

  // Require strong overlap with returned song name tokens specifically
  const songTokens = normalizeTokenSet(candidate.name || "");
  if (songTokens.size === 0) return false;
  let songMatched = 0;
  for (const tok of songTokens) {
    if (queryTokens.has(tok)) songMatched++;
  }

  return songMatched / songTokens.size >= 0.6 && matched >= Math.min(2, queryTokens.size);
}

/**
 * Clean compilation title by removing Vietnamese filler words to extract potential English track names
 */
export function cleanCompilationVideoTitle(rawTitle: string): string[] {
  if (!rawTitle) return [];
  const clean = rawTitle
    .replace(/(những bài hát|bài hát|nhạc chill|nhạc english|tik tok|nhẹ nhàng|tuyển tập|hay nhất|lofi|spotify|acoustic|học tiếng anh|tiếng anh|nổi tiếng trên|youtube|album|full album|cover|audio|lyric|lyrics|official|video)/gi, " ")
    .replace(/[\(\[\{\|\}\]\)]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const candidates: string[] = [];
  if (clean.length >= 3 && normalizeTokenSet(clean).size > 0) {
    candidates.push(clean);
  }

  const parts = rawTitle
    .split(/[-–|,]/)
    .map((p) => p.replace(/(những bài hát|nhạc|tik tok|spotify|acoustic|học tiếng anh|tiếng anh|youtube|nổi tiếng)/gi, "").trim())
    .filter((p) => p.length > 3 && normalizeTokenSet(p).size > 0);

  parts.forEach((p) => {
    if (!candidates.includes(p)) candidates.push(p);
  });

  return candidates;
}

/**
 * Fetch Synced Lyrics from LRCLIB Open API for a music video
 */
export async function fetchLrclibSyncedLyrics(
  videoTitle: string,
  authorName?: string,
  videoId?: string,
  durationSeconds?: number
): Promise<RawSubtitleItem[]> {
  if (!videoTitle || videoTitle.trim().toLowerCase() === "video học tiếng anh youtube") {
    return [];
  }

  if (NON_MUSIC_TITLE_RE.test(videoTitle)) {
    return [];
  }

  // 1. Compilation Video Tracklist Description Fallback Engine (only for genuine music/mix signals)
  const hasCompilationMusicSignal =
    MUSIC_SIGNAL_RE.test(`${videoTitle} ${authorName || ""}`) || /\s[-–]\s/.test(videoTitle);
  if (videoId && hasCompilationMusicSignal) {
    const compilationLyrics = await fetchCompilationTracklistLyrics(videoId, videoTitle, authorName);
    if (compilationLyrics.length > 0) {
      return compilationLyrics;
    }
  }

  const { trackName, artistName } = parseArtistAndTrackFromTitle(videoTitle, authorName);
  if (normalizeTokenSet(videoTitle).size === 0) {
    return [];
  }

  const searchQueries: string[] = [];

  if (trackName && normalizeTokenSet(trackName).size > 0) {
    searchQueries.push(artistName ? `${trackName} ${artistName}` : trackName);
  }

  // Also add cleaned title candidates
  const cleanCandidates = cleanCompilationVideoTitle(videoTitle);
  cleanCandidates.forEach((cand) => {
    if (!searchQueries.includes(cand)) searchQueries.push(cand);
  });

  // 2. Single Song Search API across query candidates (validated strictly against title/artist/duration)
  for (const searchQuery of searchQueries.slice(0, 3)) {
    try {
      const searchUrl = `https://lrclib.net/api/search?q=${encodeURIComponent(searchQuery)}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const res = await fetch(searchUrl, {
        headers: { "User-Agent": "XP-Voca-Music-Lyrics-Engine/1.0" },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const results: LrclibLyricResponse[] = await res.json();
        if (Array.isArray(results) && results.length > 0) {
          const best = results.find((r) => isSafeLrclibCandidate(r, videoTitle, authorName, durationSeconds));
          if (best && best.syncedLyrics) {
            const parsed = parseLrcContent(best.syncedLyrics);
            if (parsed.length > 0) {
              console.log(`[LRCLIB Search Engine] Successfully fetched ${parsed.length} timed lyrics for "${searchQuery}"!`);
              return parsed;
            }
          }
        }
      }
    } catch (e: any) {
      console.warn("[LRCLIB Search Engine] Fetch warning:", e?.message || e);
    }
  }

  return [];
}
