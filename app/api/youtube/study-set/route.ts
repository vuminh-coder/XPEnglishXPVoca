import { NextRequest, NextResponse } from "next/server";
import type {
  GeneratedFlashcard,
  GeneratedQuiz,
  VideoStudySetResponse,
} from "@/shared/types";
import { GEMINI_MODELS } from "@/shared/constants/aiEngine";
import { buildGeminiEndpointUrl, buildGeminiRequestInit } from "@/infrastructure/security/aiGuard";
import { sanitizeInput } from "@/infrastructure/security/validation";
import { consumeDailyCounterQuota } from "@/infrastructure/security/telemetryGuard";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import {
  generateHeuristicStudySet,
  sampleSubtitlesEvenly,
  type StudySetSubtitleInput,
} from "@/features/myvideo/services/videoStudySetHelpers";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const VALID_VIDEO_ID_RE = /^[A-Za-z0-9_-]{4,50}$/;
const MAX_DAILY_STUDY_SET_AI = 25;

export type { GeneratedFlashcard, GeneratedQuiz, VideoStudySetResponse };

export const maxDuration = 60;

function normalizeValidatedQuizItem(q: any, videoId: string, idx: number) {
  const rawOptions = Array.isArray(q?.options)
    ? q.options.map((o: any) => String(o ?? "").trim()).filter(Boolean)
    : [];
  const options =
    rawOptions.length >= 2
      ? rawOptions.slice(0, 4)
      : ["Option A", "Option B", "Option C", "Option D"];
  while (options.length < 4) {
    options.push(`Choice ${options.length + 1}`);
  }
  const rawIndex =
    typeof q?.correctAnswerIndex === "number" && Number.isFinite(q.correctAnswerIndex)
      ? Math.floor(q.correctAnswerIndex)
      : 0;
  const correctAnswerIndex = Math.max(0, Math.min(options.length - 1, rawIndex));
  return {
    id: q?.id || `qz_${videoId}_${idx + 1}`,
    question: String(q?.question || "Chọn đáp án đúng nhất theo ngữ cảnh video:"),
    options,
    correctAnswerIndex,
    explanation: String(q?.explanation || ""),
  };
}

export async function POST(req: NextRequest) {
  try {
    const { getServerGeminiApiKey, requireAuthenticatedAiCaller } = await import(
      "@/infrastructure/security/aiGuard"
    );
    const guard = await requireAuthenticatedAiCaller(
      req,
      "youtube_study_set",
      12,
      60_000
    );
    if ("errorResponse" in guard) return guard.errorResponse;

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
    const videoTitle = sanitizeInput(String(body?.videoTitle || "English Lesson")).slice(0, 200);
    const subtitles = Array.isArray(body?.subtitles)
      ? (body.subtitles as StudySetSubtitleInput[])
      : [];

    if (!videoId || subtitles.length === 0) {
      return NextResponse.json(
        { error: "Dữ liệu video hoặc phụ đề không hợp lệ" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Distribute up to 60 sampled lines evenly across long transcripts before sending to Gemini
    const sampledSubs = sampleSubtitlesEvenly(subtitles, 60).map((s) => ({
      ...s,
      textEn: typeof s?.textEn === "string" ? s.textEn.trim().slice(0, 250) : "",
    }));
    const transcriptText = sampledSubs
      .map((s, idx) => `[${idx + 1}] ${s.textEn}`)
      .join("\n")
      .slice(0, 12_000);

    const apiKey = getServerGeminiApiKey() || "";
    const dailyAiAllowed = apiKey
      ? (await consumeDailyCounterQuota(
          "youtube_study_set_ai",
          guard.userId,
          getLocalDateString(new Date()),
          1,
          MAX_DAILY_STUDY_SET_AI
        )) > 0
      : false;

    if (apiKey && dailyAiAllowed) {
      const systemPrompt = `You are an elite bilingual English Pedagogy and Lexicography AI Assistant.
Your task is to analyze the provided YouTube English video transcript and generate a high-impact Vocabulary Study Set (Flashcards) and Comprehension Quizzes.

INSTRUCTIONS:
1. Extract exactly 8 to 12 KEY VOCABULARY ITEMS (words, phrasal verbs, idioms, or academic collocations) that are most valuable for English learners from the transcript.
2. For each vocabulary item, provide:
   - "word": The headword or phrase (capitalized first letter).
   - "phonetic": Accurate IPA pronunciation with stress marks (e.g., "/kənˌvɜːrˈseɪʃən/").
   - "pos": Part of speech (e.g., "noun", "phrasal verb", "verb", "adjective", "idiom").
   - "definitionVn": Concise, highly accurate Vietnamese definition tailored to the video context.
   - "contextSentence": The exact or lightly polished sentence from the video transcript where this word appears.
   - "contextTranslation": Natural, fluent Vietnamese translation of the context sentence.
   - "memoryTip": A short practical tip, common collocation, or memory hook (in Vietnamese).
3. Create 3 to 5 COMPREHENSION & VOCABULARY QUIZZES based directly on the video transcript:
   - "question": A challenging but fair question in Vietnamese or English testing understanding of a video point or word meaning.
   - "options": An array of EXACTLY 4 plausible answer choices.
   - "correctAnswerIndex": The zero-based index of the correct choice (0, 1, 2, or 3).
   - "explanation": Clear Vietnamese explanation referencing the transcript.
4. Provide a 2-sentence SUMMARY of the video topic in English and Vietnamese.

STRICT JSON OUTPUT FORMAT (Return ONLY raw JSON, without markdown formatting or code fences):
{
  "summary": {
    "en": "Short English summary of the video content.",
    "vn": "Tóm tắt ngắn gọn nội dung video bằng Tiếng Việt."
  },
  "flashcards": [
    {
      "id": "fc_1",
      "word": "Word",
      "phonetic": "/.../",
      "pos": "noun",
      "definitionVn": "Nghĩa tiếng Việt",
      "contextSentence": "Sentence from video.",
      "contextTranslation": "Bản dịch câu.",
      "memoryTip": "Mẹo ghi nhớ hoặc cụm từ đi kèm."
    }
  ],
  "quizzes": [
    {
      "id": "qz_1",
      "question": "Câu hỏi trắc nghiệm?",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctAnswerIndex": 0,
      "explanation": "Giải thích chi tiết tại sao đúng."
    }
  ]
}`;

      const userPrompt = `VIDEO TITLE: ${JSON.stringify(videoTitle || "English Lesson")}
TRANSCRIPT EXCERPTS:
${transcriptText}

Generate the comprehensive study set with 8-12 flashcards and 3-5 quizzes now.`;

      const modelsToTry = GEMINI_MODELS;

      for (const modelName of modelsToTry) {
        try {
          const geminiRes = await fetch(
            buildGeminiEndpointUrl(modelName),
            buildGeminiRequestInit(
              apiKey,
              {
                contents: [{ role: "user", parts: [{ text: userPrompt }] }],
                systemInstruction: { parts: [{ text: systemPrompt }] },
                generationConfig: {
                  temperature: 0.4,
                  maxOutputTokens: 3000,
                  responseMimeType: "application/json",
                },
              },
              8000
            )
          );

          if (geminiRes.status === 429) break;
          if (geminiRes.ok) {
            const data = await geminiRes.json();
            let text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (text) {
              text = text.trim().replace(/^```json/i, "").replace(/^```/i, "").replace(/```$/i, "").trim();
              const jsonMatch = text.match(/\{[\s\S]*\}/);
              if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                if (Array.isArray(parsed.flashcards) && parsed.flashcards.length > 0) {
                  return NextResponse.json(
                    {
                      summary: parsed.summary || {
                        en: `Study set generated for "${videoTitle}".`,
                        vn: `Bộ bài học và flashcard tạo từ video "${videoTitle}".`,
                      },
                      flashcards: parsed.flashcards.map((f: any, idx: number) => ({
                        id: f.id || `fc_${videoId}_${idx + 1}`,
                        word: f.word || "Word",
                        phonetic: f.phonetic || "/.../",
                        pos: f.pos || "vocabulary",
                        definitionVn: f.definitionVn || "Nghĩa tiếng Việt",
                        contextSentence: f.contextSentence || "",
                        contextTranslation: f.contextTranslation || "",
                        memoryTip: f.memoryTip || "",
                      })),
                      quizzes: Array.isArray(parsed.quizzes)
                        ? parsed.quizzes.map((q: any, idx: number) =>
                            normalizeValidatedQuizItem(q, videoId, idx)
                          )
                        : [],
                      totalWords: parsed.flashcards.length,
                      sourceVideoId: videoId,
                    } as VideoStudySetResponse,
                    { headers: NO_STORE_HEADERS }
                  );
                }
              }
            }
          }
        } catch (mErr) {
          console.warn(`Gemini study-set model ${modelName} failed:`, mErr);
        }
      }
    }

    // Heuristic fallback if Gemini fails, quota reached, or API key missing
    const fallbackSet = generateHeuristicStudySet(videoId, videoTitle, sampledSubs);
    return NextResponse.json(fallbackSet, { headers: NO_STORE_HEADERS });
  } catch (error: unknown) {
    const { DB_UNAVAILABLE_MESSAGE } = await import("@/infrastructure/database/dbErrors");
    const {
      isDatabaseUnavailableError,
      safeApiErrorMessage,
      resolveApiErrorStatus,
    } = await import("@/infrastructure/database/prisma");
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Lỗi nội bộ khi tạo bộ bài học từ video.") },
      { status: resolveApiErrorStatus(error, 500), headers: NO_STORE_HEADERS }
    );
  }
}
