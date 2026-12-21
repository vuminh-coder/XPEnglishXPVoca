import { NextRequest, NextResponse } from "next/server";
import {
  buildGeminiEndpointUrl,
  buildGeminiRequestInit,
  GEMINI_MODELS,
  getServerGeminiApiKey,
  requireAuthenticatedAiCaller,
} from "@/infrastructure/security/aiGuard";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";

export async function POST(req: NextRequest) {
  try {
    const GEMINI_API_KEY = getServerGeminiApiKey();
    const authGuard = await requireAuthenticatedAiCaller(req, "ai_ui_critique", 5, 60 * 1000);
    if ("errorResponse" in authGuard) {
      return authGuard.errorResponse;
    }

    const body = await req.json().catch(() => ({}));
    const safeRoute = typeof body?.route === "string" ? body.route.trim().slice(0, 200) : "General App";
    const parsedRating = Number(body?.rating);
    const safeRating = Number.isFinite(parsedRating) ? Math.min(5, Math.max(1, Math.round(parsedRating))) : 5;
    const safeCategory = typeof body?.category === "string" ? body.category.trim().slice(0, 100) : "General";
    const safeComments = typeof body?.comments === "string" ? body.comments.trim().slice(0, 2_000) : "No comments provided.";

    const prompt = `You are a Senior Product Designer & UI/UX Specialist. You need to provide an honest, constructive, and structured design critique of a web page on our English learning app.

User Feedback details:
- Page Route/URL: "${safeRoute || "General App"}"
- User Rating: ${safeRating}/5 stars
- Category of Feedback: "${safeCategory || "General"}"
- User's Written Comments: "${safeComments || "No comments provided."}"

Apply the following UI/UX guidelines to your critique:
1. Spacing: Related elements should be grouped closely, unrelated elements further away.
2. Form Fields: External/floating labels should be used, complete box borders (no underlines only), clear placeholders.
3. Loading States: skeleton loading instead of generic loaders.
4. Button Hierarchy: Only one primary CTA per view, distinct secondary/ghost buttons.
5. Content overload: Long text needs "Read more".
6. Visual hierarchy: Key stats should be large and emphasized.
7. Mobile/Thumb zone: Crucial actions placed near the bottom.

Generate a structured critique in Vietnamese. Return ONLY a valid JSON object in this exact format:
{
  "score": "A-" (or A, B+, B, C, etc. based on the comments and rating),
  "summary": "Tóm tắt ngắn gọn tình trạng giao diện của trang này.",
  "pros": [
    "Điểm tốt 1",
    "Điểm tốt 2"
  ],
  "cons": [
    "Điểm cần cải thiện 1",
    "Điểm cần cải thiện 2"
  ],
  "recommendations": [
    "Khuyến nghị cụ thể 1",
    "Khuyến nghị cụ thể 2"
  ]
}

Ensure the response is ONLY the JSON string. Do not include markdown code blocks, backticks, or any other wrapper.`;

    let parsed: Record<string, unknown> | null = null;
    for (const modelName of GEMINI_MODELS) {
      const res = await fetch(
        buildGeminiEndpointUrl(modelName),
        buildGeminiRequestInit(GEMINI_API_KEY, {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
          },
        })
      );

      if (!res.ok) {
        console.warn(`Gemini UI critique (${modelName}) status:`, res.status);
        if (res.status === 429) break;
        continue;
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
        break;
      }
    }

    if (!parsed) {
      return NextResponse.json({ error: "AI service unavailable" }, { status: 502 });
    }

    return NextResponse.json(parsed);
  } catch (error) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể phân tích đánh giá giao diện lúc này.") },
      { status: 500 }
    );
  }
}
