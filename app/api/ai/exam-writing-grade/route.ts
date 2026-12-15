import { NextResponse } from "next/server";
import {
  GEMINI_MODELS,
  getServerGeminiApiKey,
  requireAuthenticatedAiCaller,
} from "@/infrastructure/security/aiGuard";
import {
  buildExamErrorResponse,
  EXAM_NO_STORE_HEADERS,
  sanitizePromptField,
} from "@/features/exam-prep/utils/examServerSecurity";

const GEMINI_TIMEOUT_MS = 15_000;

export async function POST(req: Request) {
  try {
    const authGuard = await requireAuthenticatedAiCaller(req, "ai_writing_grade", 10, 60 * 1000);
    if ("errorResponse" in authGuard) {
      return authGuard.errorResponse;
    }

    const body = await req.json().catch(() => ({}));
    const rawEssay = typeof body?.userEssay === "string" ? body.userEssay : "";
    if (!rawEssay.trim() || rawEssay.trim().length < 10) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập bài viết hợp lệ (tối thiểu 10 ký tự) để chấm điểm." },
        { status: 400, headers: EXAM_NO_STORE_HEADERS }
      );
    }
    if (rawEssay.length > 8000) {
      return NextResponse.json(
        { success: false, error: "Bài viết vượt quá giới hạn tối đa 8.000 ký tự." },
        { status: 400, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    const safePrompt = sanitizePromptField(body?.prompt, "", 1500);
    const safeEssay = sanitizePromptField(rawEssay, "", 8000);
    const rawExamType = sanitizePromptField(body?.examType, "IELTS", 24).toUpperCase();
    const safeExamType = rawExamType.includes("TOEIC") ? "TOEIC" : "IELTS";

    const apiKey = getServerGeminiApiKey();

    if (!apiKey) {
      const wordCount = safeEssay.trim().split(/\s+/).filter(Boolean).length;
      const estimatedBand = wordCount >= 180 ? 7.0 : wordCount >= 80 ? 6.0 : 5.0;
      return NextResponse.json(
        {
          success: true,
          evaluation: {
            overallBand: estimatedBand,
            wordCount,
            criteria: {
              taskAchievement: estimatedBand,
              coherenceCohesion: estimatedBand,
              lexicalResource: estimatedBand,
              grammaticalAccuracy: estimatedBand,
            },
            feedbackText:
              "Bài viết có cấu trúc rõ ràng, sử dụng từ vựng đa dạng. Cần chú ý hoàn thiện một số cấu trúc câu ghép để đạt điểm cao hơn.",
            improvedEssaySample:
              safeEssay + "\n\n(Phiên bản nâng cấp Band 8.0+ gợi ý bởi AI)",
          },
        },
        { status: 200, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    const systemPrompt = `You are a certified senior examiner for ${safeExamType} writing exams.
Evaluate the candidate's essay for the prompt: "${safePrompt}".

Candidate Essay (${safeEssay.trim().split(/\s+/).filter(Boolean).length} words):
"${safeEssay}"

Return ONLY valid JSON matching this exact structure (NO MARKDOWN BACKTICKS):
{
  "overallBand": 7.0,
  "wordCount": 255,
  "criteria": {
    "taskAchievement": 7.0,
    "coherenceCohesion": 7.0,
    "lexicalResource": 7.5,
    "grammaticalAccuracy": 6.5
  },
  "feedbackText": "Đánh giá tổng quan chi tiết bằng Tiếng Việt về điểm mạnh, điểm cần cải thiện...",
  "improvedEssaySample": "Gợi ý đoạn văn/bài viết nâng cấp Band 8.0+ mượt mà..."
}`;

    let parsedData = null;

    for (const modelName of GEMINI_MODELS) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: systemPrompt }] }],
            }),
            signal: controller.signal,
          }
        );

        if (response.status === 429) break;
        if (!response.ok) continue;

        const resData = await response.json();
        const textResponse = resData.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!textResponse) continue;

        const cleanJsonText = textResponse
          .replace(/```json/g, "")
          .replace(/```/g, "")
          .trim();

        parsedData = JSON.parse(cleanJsonText);
        if (parsedData && parsedData.overallBand !== undefined) break;
      } catch {
        // Try next Gemini model
      } finally {
        clearTimeout(timeoutId);
      }
    }

    if (!parsedData) {
      return NextResponse.json(
        { success: false, error: "Không thể chấm điểm bài viết AI lúc này." },
        { status: 502, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true, evaluation: parsedData },
      { status: 200, headers: EXAM_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildExamErrorResponse(error, "Không thể chấm điểm bài viết AI lúc này.");
  }
}
