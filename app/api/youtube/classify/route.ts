import { NextRequest, NextResponse } from "next/server";
import { GEMINI_MODELS } from "@/shared/constants/aiEngine";
import {
  buildGeminiEndpointUrl,
  buildGeminiRequestInit,
  checkConversationalAiRateLimit,
  getServerGeminiApiKey,
} from "@/infrastructure/security/aiGuard";
import { consumeDailyCounterQuota } from "@/infrastructure/security/telemetryGuard";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { sanitizeInput } from "@/infrastructure/security/validation";
import {
  classifyVideoDeterministically,
  VALID_VIDEO_CATEGORIES,
  VALID_VIDEO_LEVELS,
  type VideoCategory,
  type VideoLevel,
} from "@/features/myvideo/utils/videoMetadataHelper";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const VALID_VIDEO_ID_RE = /^[A-Za-z0-9_-]{4,50}$/;
const MAX_DAILY_CLASSIFY_AI = 60;

export async function POST(req: NextRequest) {
  try {
    const rate = await checkConversationalAiRateLimit(
      req,
      "youtube_classify",
      25,
      30,
      60_000
    );
    if (rate.rateLimitedResponse) return rate.rateLimitedResponse;

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Payload JSON không hợp lệ." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const rawVideoId = typeof body?.videoId === "string" ? body.videoId.trim() : "";
    const videoId = VALID_VIDEO_ID_RE.test(rawVideoId) ? rawVideoId : "";
    const title = sanitizeInput(String(body?.title || "")).slice(0, 200);
    const authorName = sanitizeInput(String(body?.authorName || "")).slice(0, 120);
    const subtitles = Array.isArray(body?.subtitles) ? body.subtitles.slice(0, 24) : [];

    if (!videoId && !title) {
      return NextResponse.json(
        { error: "Thiếu thông tin video để phân loại." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const deterministic = classifyVideoDeterministically({
      videoId,
      title,
      authorName,
      subtitles,
    });

    const apiKey = getServerGeminiApiKey() || "";
    const dailyAllowed =
      apiKey && rate.authenticatedId
        ? (await consumeDailyCounterQuota(
            "youtube_classify_ai",
            rate.authenticatedId,
            getLocalDateString(new Date()),
            1,
            MAX_DAILY_CLASSIFY_AI
          )) > 0
        : false;

    if (apiKey && dailyAllowed) {
      const excerpt = subtitles
        .slice(0, 15)
        .map((s: any) => String(s?.textEn || "").trim().slice(0, 180))
        .filter(Boolean)
        .join("\n");

      const prompt = `Classify this English learning YouTube video into EXACTLY ONE category and ONE difficulty level.
Allowed categories: ${VALID_VIDEO_CATEGORIES.join(", ")}
Allowed levels: ${VALID_VIDEO_LEVELS.join(", ")}
Guidelines:
- "Easy": slow/clear learner-oriented speech (<120 WPM), A1-A2 everyday expressions, or beginner vlogs.
- "Medium": B1-B2 everyday conversation, interviews, talks, or standard IELTS listening practice.
- "Hard": >155 WPM native fast speech, C1-C2 academic lectures, dense technical/philosophical/news discourse.
Return ONLY valid JSON: {"category":"...","level":"..."}

Title: ${JSON.stringify(title)}
Channel: ${JSON.stringify(authorName)}
Transcript Excerpt:
${excerpt}`;

      for (const modelName of GEMINI_MODELS) {
        try {
          const res = await fetch(
            buildGeminiEndpointUrl(modelName),
            buildGeminiRequestInit(
              apiKey,
              {
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: {
                  temperature: 0.1,
                  maxOutputTokens: 120,
                  responseMimeType: "application/json",
                },
              },
              4000
            )
          );
          if (res.status === 429) break;
          if (!res.ok) continue;

          const data = await res.json();
          const rawText: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!rawText) continue;

          const cleaned = rawText
            .trim()
            .replace(/^```json/i, "")
            .replace(/^```/i, "")
            .replace(/```$/i, "")
            .trim();
          const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
          if (!jsonMatch) continue;

          const parsed = JSON.parse(jsonMatch[0]);
          const category = VALID_VIDEO_CATEGORIES.includes(parsed?.category)
            ? (parsed.category as VideoCategory)
            : deterministic.category;
          const level = VALID_VIDEO_LEVELS.includes(parsed?.level)
            ? (parsed.level as VideoLevel)
            : deterministic.level;

          return NextResponse.json(
            { success: true, category, level, source: "ai" },
            { headers: NO_STORE_HEADERS }
          );
        } catch {
          continue;
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        category: deterministic.category,
        level: deterministic.level,
        source: "heuristic",
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: true, category: "General", level: "Medium", source: "fallback" },
      { headers: NO_STORE_HEADERS }
    );
  }
}
