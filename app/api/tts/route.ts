import { NextRequest, NextResponse } from "next/server";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";

export const runtime = "nodejs";

/**
 * Universal Mobile-Safe TTS Proxy Route.
 * Streams clean MP3 audio to mobile browsers without CORS, Referer, or 403 Forbidden blocking.
 */
// In-Memory TTS Audio Buffer Cache with max 500 items to prevent repeated network hops
const ttsBufferCache = new Map<string, { buffer: ArrayBuffer; timestamp: number }>();
const inFlightTtsMap = new Map<string, Promise<ArrayBuffer>>();
const MAX_TTS_CACHE_ITEMS = 500;
const TTS_CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Serve audio/mpeg with full HTTP Byte-Range (206 Partial Content) & Content-Length support.
 * Required by iOS WebKit / AVPlayer and Android Chrome <audio> elements for direct streaming.
 */
function buildAudioRangeResponse(
  req: NextRequest,
  buffer: ArrayBuffer,
  cacheStatus: string
): NextResponse {
  const totalLength = buffer.byteLength;
  const rangeHeader = req.headers.get("range");
  const baseHeaders: Record<string, string> = {
    "Content-Type": "audio/mpeg",
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
    "X-Cache": cacheStatus,
  };

  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const requestedEnd = match[2] ? Number(match[2]) : totalLength - 1;
      const end = Math.min(totalLength - 1, requestedEnd);

      if (!Number.isFinite(start) || !Number.isFinite(end) || start >= totalLength || start > end) {
        return new NextResponse(null, {
          status: 416,
          headers: {
            ...baseHeaders,
            "Content-Range": `bytes */${totalLength}`,
          },
        });
      }

      const chunk = buffer.slice(start, end + 1);
      return new NextResponse(chunk, {
        status: 206,
        headers: {
          ...baseHeaders,
          "Content-Range": `bytes ${start}-${end}/${totalLength}`,
          "Content-Length": String(chunk.byteLength),
        },
      });
    }
  }

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Length": String(totalLength),
    },
  });
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const text = searchParams.get("text") || searchParams.get("q") || "";
    const rawLang = searchParams.get("lang") || searchParams.get("tl") || "en-US";

    const cleanText = text.slice(0, 300).trim();
    if (!cleanText) {
      return NextResponse.json({ error: "Missing text parameter" }, { status: 400 });
    }

    // Normalize language code (e.g. en-US, en-GB, en-AU)
    let lang = "en";
    if (rawLang.toLowerCase().includes("gb") || rawLang.toLowerCase().includes("uk")) {
      lang = "en-GB";
    } else if (rawLang.toLowerCase().includes("au")) {
      lang = "en-AU";
    } else {
      lang = "en-US";
    }

    const cacheKey = `${lang}:${cleanText.toLowerCase()}`;

    // 1. Check in-memory buffer cache (0ms instant response)
    const cached = ttsBufferCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < TTS_CACHE_TTL_MS) {
      return buildAudioRangeResponse(req, cached.buffer, "HIT");
    }

    // 2. In-flight request coalescing
    if (inFlightTtsMap.has(cacheKey)) {
      const inFlightBuffer = await inFlightTtsMap.get(cacheKey)!;
      return buildAudioRangeResponse(req, inFlightBuffer, "IN_FLIGHT_COALESCED");
    }

    // 3. Fetch from Google TTS with customized desktop User-Agent to avoid mobile 403 blocking
    const fetchTtsAudio = async (): Promise<ArrayBuffer> => {
      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(cleanText)}&tl=${lang}&client=tw-ob`;

      const response = await fetch(ttsUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Referer: "https://translate.google.com/",
        },
        signal: AbortSignal.timeout(8_000),
      });

      if (!response.ok) {
        // Fallback with simpler lang parameter if regional code failed
        const fallbackUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(cleanText)}&tl=en&client=tw-ob`;
        const fallbackRes = await fetch(fallbackUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            Referer: "https://translate.google.com/",
          },
          signal: AbortSignal.timeout(8_000),
        });

        if (!fallbackRes.ok) {
          throw new Error("TTS upstream error");
        }

        return await fallbackRes.arrayBuffer();
      }

      return await response.arrayBuffer();
    };

    const ttsPromise = fetchTtsAudio();
    inFlightTtsMap.set(cacheKey, ttsPromise);

    let audioBuffer: ArrayBuffer;
    try {
      audioBuffer = await ttsPromise;
    } finally {
      inFlightTtsMap.delete(cacheKey);
    }

    // Cache the audio buffer in memory with size limit
    if (ttsBufferCache.size >= MAX_TTS_CACHE_ITEMS) {
      const oldestKey = ttsBufferCache.keys().next().value;
      if (oldestKey) ttsBufferCache.delete(oldestKey);
    }
    ttsBufferCache.set(cacheKey, { buffer: audioBuffer, timestamp: Date.now() });

    return buildAudioRangeResponse(req, audioBuffer, "MISS");
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tổng hợp âm thanh đọc văn bản lúc này.") },
      { status: 500 }
    );
  }
}
