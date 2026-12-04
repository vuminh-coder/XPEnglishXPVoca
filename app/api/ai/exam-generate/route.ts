import { NextResponse } from "next/server";
import {
  GEMINI_MODELS,
  getServerGeminiApiKey,
  requireAuthenticatedAiCaller,
} from "@/infrastructure/security/aiGuard";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";

export async function POST(req: Request) {
  try {
    const authGuard = await requireAuthenticatedAiCaller(req, "ai_exam_generate", 10, 60 * 1000);
    if ("errorResponse" in authGuard) {
      return authGuard.errorResponse;
    }

    const body = await req.json();
    const { topic = "Business & International Travel", targetScore = "700+", questionCount = 20, examType = "TOEIC" } = body;

    const apiKey = getServerGeminiApiKey();

    // Fallback response if API Key is not set
    if (!apiKey) {
      return NextResponse.json({
        success: true,
        data: {
          title: `AI Generated ${examType} Test - ${topic}`,
          questions: Array.from({ length: Math.min(questionCount, 20) }).map((_, idx) => ({
            id: `ai_q${idx + 1}`,
            partNumber: 5,
            partTitle: "Part 5: Incomplete Sentences",
            section: "READING",
            questionText: `Question ${idx + 1}: The management team will review the proposal for ${topic} before final approval.`,
            options: [
              { key: "A", text: "prior to" },
              { key: "B", text: "instead" },
              { key: "C", text: "ahead" },
              { key: "D", text: "because" }
            ],
            correctAnswer: "A",
            explanation: "Cụm giới từ 'prior to' + V-ing/N mang nghĩa 'trước khi'. Cấu trúc phù hợp với ngữ cảnh câu hỏi."
          }))
        }
      });
    }

    const prompt = `You are a professional test developer for ${examType} English exams.
Generate a structured JSON containing ${questionCount} authentic multiple-choice exam questions for topic "${topic}", target score "${targetScore}".

Return ONLY valid JSON matching this exact structure (NO MARKDOWN BACKTICKS):
{
  "title": "AI Generated ${examType} Test - ${topic}",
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

    let parsedData = null;

    for (const modelName of GEMINI_MODELS) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }]
            })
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
        if (parsedData && parsedData.questions) break;
      } catch {
        // Try next model
      }
    }

    if (!parsedData) {
      throw new Error("Could not parse AI generated exam response.");
    }

    return NextResponse.json({
      success: true,
      data: parsedData
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể khởi tạo đề thi AI lúc này.") },
      { status: 500 }
    );
  }
}
