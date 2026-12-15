import crypto from "crypto";
import { NextResponse } from "next/server";
import {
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
    let parsedData: { title?: string; questions?: any[] } | null = null;

    if (!apiKey) {
      parsedData = {
        title: `AI Generated ${safeExamType} Test - ${rawTopic}`,
        questions: Array.from({ length: Math.min(safeCount, 20) }).map((_, idx) => ({
          id: `ai_q${idx + 1}`,
          partNumber: 5,
          partTitle: "Part 5: Incomplete Sentences",
          section: "READING",
          questionText: `Question ${idx + 1}: The management team will review the proposal for ${rawTopic} before final approval.`,
          options: [
            { key: "A", text: "prior to" },
            { key: "B", text: "instead" },
            { key: "C", text: "ahead" },
            { key: "D", text: "because" },
          ],
          correctAnswer: "A",
          explanation:
            "Cụm giới từ 'prior to' + V-ing/N mang nghĩa 'trước khi'. Cấu trúc phù hợp với ngữ cảnh câu hỏi.",
        })),
      };
    } else {
      const prompt = `You are a professional test developer for ${safeExamType} English exams.
Generate a structured JSON containing ${safeCount} authentic multiple-choice exam questions for topic "${rawTopic}", target score "${rawTargetScore}".

Return ONLY valid JSON matching this exact structure (NO MARKDOWN BACKTICKS):
{
  "title": "AI Generated ${safeExamType} Test - ${rawTopic}",
  "questions": [
    {
      "id": "q1",
      "partNumber": 5,
      "partTitle": "Part 5: Incomplete Sentences",
      "section": "READING",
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
            `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: prompt }] }],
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

    if (!parsedData || !Array.isArray(parsedData.questions)) {
      return NextResponse.json(
        { success: false, error: "Không thể khởi tạo đề thi AI lúc này." },
        { status: 502, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    const examId = `ai_exam_${crypto.randomUUID()}`;
    const safeTitle = sanitizePromptField(
      parsedData.title,
      `AI Generated ${safeExamType} Test - ${rawTopic}`,
      140
    );

    const answerKey: Record<string, string> = {};
    parsedData.questions.forEach((q: any, idx: number) => {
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
      examType: safeExamType === "IELTS" ? "IELTS_MINI" : "TOEIC_MINI",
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
              examType: safeExamType === "IELTS" ? "IELTS_MINI" : "TOEIC_MINI",
              answerKey,
            }),
            expiresAt: new Date(Date.now() + 6 * 60 * 60 * 1000),
          },
          update: {
            valueJson: JSON.stringify({
              examId,
              userId: authGuard.userId,
              title: safeTitle,
              examType: safeExamType === "IELTS" ? "IELTS_MINI" : "TOEIC_MINI",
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
          title: safeTitle,
          questions: parsedData.questions,
        },
      },
      { status: 200, headers: EXAM_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildExamErrorResponse(error, "Không thể khởi tạo đề thi AI lúc này.");
  }
}
