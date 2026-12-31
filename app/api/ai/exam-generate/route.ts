import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  buildGeminiEndpointUrl,
  buildGeminiRequestInit,
  GEMINI_MODELS,
  getServerGeminiApiKey,
  requireAuthenticatedAiCaller,
} from "@/infrastructure/security/aiGuard";
import { prisma } from "@/infrastructure/database/prisma";
import {
  buildExamErrorResponse,
  EXAM_NO_STORE_HEADERS,
  sanitizePromptField,
  signAiExamSnapshot,
} from "@/features/exam-prep/utils/examServerSecurity";
import { buildCuratedFallbackExamQuestions } from "@/features/exam-prep/utils/aiFallbackExamBuilder";

const GEMINI_TIMEOUT_MS = 15_000;

export async function POST(req: Request) {
  try {
    const authGuard = await requireAuthenticatedAiCaller(req, "ai_exam_generate", 10, 60 * 1000);
    if ("errorResponse" in authGuard) {
      return authGuard.errorResponse;
    }

    const body = await req.json().catch(() => ({}));
    const rawTopic = sanitizePromptField(body?.topic, "Business & International Travel", 80);
    const rawTargetScore = sanitizePromptField(body?.targetScore, "700+", 24);
    const rawExamType = sanitizePromptField(body?.examType, "TOEIC", 24).toUpperCase();
    const safeExamType = rawExamType.includes("IELTS") ? "IELTS" : "TOEIC";
    const parsedCount = Number.parseInt(String(body?.questionCount ?? "20"), 10);
    const safeCount = Number.isFinite(parsedCount)
      ? Math.max(5, Math.min(40, parsedCount))
      : 20;

    const apiKey = getServerGeminiApiKey();
    let parsedData: { title?: string; questions?: any[]; paperType?: string } | null = null;

    if (!apiKey) {
      const curated = buildCuratedFallbackExamQuestions(safeExamType, rawTopic, safeCount);
      parsedData = {
        title: `AI Curated ${safeExamType} Practice - ${rawTopic}`,
        questions: curated.questions,
        paperType: curated.paperType,
      };
    } else {
      const formatInstructions =
        safeExamType === "IELTS"
          ? `Create IELTS Academic Reading & Listening MCQ items grouped around authentic passages ("passageText" >= 80 words for reading sets). Avoid Part 5 blanks.`
          : `Mix TOEIC Part 5 grammar/vocabulary sentences and Part 6/7 workplace passages ("passageText" when Part 6/7).`;
      const prompt = `You are a senior psychometric test developer for ${safeExamType} exams.
Generate a JSON payload containing ${safeCount} distinct, authentic multiple-choice questions on topic "${rawTopic}", target level "${rawTargetScore}".
${formatInstructions}
IMPORTANT QUALITY RULES:
1. Every question MUST be unique (no repeated sentences) with 4 plausible options A/B/C/D of balanced length.
2. Distribute "correctAnswer" fairly across A, B, C, and D (never repeat only A).
3. Include concise Vietnamese "explanation" referencing exact evidence or grammar rules.

Return ONLY valid JSON matching this exact structure (NO MARKDOWN BACKTICKS):
{
  "title": "AI Generated ${safeExamType} Test - ${rawTopic}",
  "questions": [
    {
      "id": "q1",
      "partNumber": ${safeExamType === "IELTS" ? 1 : 5},
      "partTitle": "${safeExamType === "IELTS" ? "Reading Passage 1" : "Part 5: Incomplete Sentences"}",
      "section": "READING",
      "passageText": "${safeExamType === "IELTS" ? "Short academic passage providing verifiable context..." : ""}",
      "questionText": "The management team will review the proposal...",
      "options": [
        { "key": "A", "text": "prior to" },
        { "key": "B", "text": "instead" },
        { "key": "C", "text": "ahead" },
        { "key": "D", "text": "because" }
      ],
      "correctAnswer": "A",
      "explanation": "Lời giải thích chi tiết bằng tiếng Việt..."
    }
  ]
}`;

      for (const modelName of GEMINI_MODELS) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
        try {
          const response = await fetch(
            buildGeminiEndpointUrl(modelName),
            buildGeminiRequestInit(
              apiKey,
              {
                contents: [{ role: "user", parts: [{ text: prompt }] }],
              },
              GEMINI_TIMEOUT_MS,
              controller.signal
            )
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

          const candidate = JSON.parse(cleanJsonText);
          if (candidate && Array.isArray(candidate.questions) && candidate.questions.length > 0) {
            parsedData = {
              title: sanitizePromptField(candidate.title, `AI Generated ${safeExamType} Test`, 140),
              questions: candidate.questions.slice(0, safeCount),
            };
            break;
          }
        } catch {
          // Try next Gemini model
        } finally {
          clearTimeout(timeoutId);
        }
      }
    }

    if (!parsedData || !Array.isArray(parsedData.questions) || parsedData.questions.length === 0) {
      const curatedFallback = buildCuratedFallbackExamQuestions(safeExamType, rawTopic, safeCount);
      if (curatedFallback.questions.length > 0) {
        parsedData = {
          title: `AI Curated ${safeExamType} Practice - ${rawTopic}`,
          questions: curatedFallback.questions,
          paperType: curatedFallback.paperType,
        };
      } else {
        return NextResponse.json(
          { success: false, error: "Không thể khởi tạo đề thi AI lúc này." },
          { status: 502, headers: EXAM_NO_STORE_HEADERS }
        );
      }
    }

    const examId = `ai_exam_${crypto.randomUUID()}`;
    const generatedQuestions = Array.isArray(parsedData.questions) ? parsedData.questions : [];
    const resolvedPaperType =
      parsedData.paperType || (safeExamType === "IELTS" ? "IELTS_READING" : "TOEIC_MINI");
    const safeTitle = sanitizePromptField(
      parsedData.title,
      `AI Generated ${safeExamType} Test - ${rawTopic}`,
      140
    );

    const answerKey: Record<string, string> = {};
    generatedQuestions.forEach((q: any, idx: number) => {
      const qId = typeof q?.id === "string" && q.id.trim() ? q.id.trim() : `ai_q${idx + 1}`;
      const ans = typeof q?.correctAnswer === "string" ? q.correctAnswer.trim().toUpperCase() : "A";
      q.id = qId;
      q.correctAnswer = ["A", "B", "C", "D"].includes(ans) ? ans : "A";
      answerKey[qId] = q.correctAnswer;
    });

    const aiExamToken = signAiExamSnapshot({
      examId,
      userId: authGuard.userId,
      title: safeTitle,
      examType: resolvedPaperType,
      answerKey,
    });

    if (typeof (prisma as any)?.ephemeralState?.upsert === "function") {
      try {
        await prisma.ephemeralState.upsert({
          where: { key: `ai_exam_snapshot:${examId}` },
          create: {
            key: `ai_exam_snapshot:${examId}`,
            valueJson: JSON.stringify({
              examId,
              userId: authGuard.userId,
              title: safeTitle,
              examType: resolvedPaperType,
              answerKey,
            }),
            expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
          },
          update: {
            valueJson: JSON.stringify({
              examId,
              userId: authGuard.userId,
              title: safeTitle,
              examType: resolvedPaperType,
              answerKey,
            }),
            expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
          },
        });
      } catch {
        // Signed aiExamToken remains verifiable when ephemeral table is unavailable in tests
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          examId,
          aiExamToken,
          paperType: resolvedPaperType,
          title: safeTitle,
          questions: generatedQuestions,
        },
      },
      { status: 200, headers: EXAM_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildExamErrorResponse(error, "Không thể khởi tạo đề thi AI lúc này.");
  }
}
