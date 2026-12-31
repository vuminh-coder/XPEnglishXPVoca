import { extractYouTubeVideoId } from "@/features/listening/utils/videoUrlHelper";

export const MYVIDEO_BASE_PATH = "/myvideo";
export const MYVIDEO_WATCH_PATH = "/myvideo/watch";

const VALID_MYVIDEO_ID_RE = /^[A-Za-z0-9_-]{4,50}$/;

/**
 * Validates and normalizes a videoId candidate from `?v=...` URL query params.
 */
export function sanitizeMyVideoQueryId(raw: string | null | undefined): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const extracted = extractYouTubeVideoId(trimmed);
  if (extracted && VALID_MYVIDEO_ID_RE.test(extracted)) {
    return extracted;
  }

  return VALID_MYVIDEO_ID_RE.test(trimmed) ? trimmed : null;
}

/**
 * Builds the canonical watch URL (`/myvideo/watch?v=<videoId>`).
 */
export function buildMyVideoWatchUrl(videoId: string): string {
  const cleanId = sanitizeMyVideoQueryId(videoId) || videoId.trim();
  return `${MYVIDEO_WATCH_PATH}?v=${encodeURIComponent(cleanId)}`;
}

/**
 * Reads the active video ID from `window.location.search` (`?v=...`) when in browser.
 */
export function readMyVideoIdFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search || "");
    return sanitizeMyVideoQueryId(params.get("v"));
  } catch {
    return null;
  }
}

/**
 * Updates browser address bar without triggering a full route remount/reload.
 * Uses `pushState` for user-initiated switches so browser Back works across videos,
 * and `replaceState` for fallback / deletion transitions.
 */
export function syncBrowserMyVideoUrl(
  videoId: string | null | undefined,
  mode: "push" | "replace" = "push"
): void {
  if (typeof window === "undefined" || !window.history) return;

  try {
    const cleanId = videoId ? sanitizeMyVideoQueryId(videoId) : null;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    const targetUrl = cleanId ? buildMyVideoWatchUrl(cleanId) : MYVIDEO_BASE_PATH;

    if (!cleanId && !window.location.pathname.startsWith(MYVIDEO_BASE_PATH)) {
      return;
    }
    if (currentUrl === targetUrl) return;

    if (mode === "replace") {
      window.history.replaceState(null, "", targetUrl);
    } else {
      window.history.pushState(null, "", targetUrl);
    }
  } catch {
    // Ignore SecurityError in opaque origins during headless tests
  }
}
