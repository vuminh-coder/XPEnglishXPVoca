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
    const authGuard = await requireAuthenticatedAiCaller(req, "ai_exam_explain", 15, 60 * 1000);
    if ("errorResponse" in authGuard) {
      return authGuard.errorResponse;
    }

    const body = await req.json().catch(() => ({}));
    const safeQuestionText = sanitizePromptField(body?.questionText, "", 1000);
    if (!safeQuestionText) {
      return NextResponse.json(
        { success: false, error: "Thiếu dữ liệu câu hỏi để giải thích." },
        { status: 400, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    const safeOptions = Array.isArray(body?.options) ? body.options.slice(0, 8) : [];
    const safeCorrectAnswer = sanitizePromptField(body?.correctAnswer, "A", 8);
    const safeUserAnswer = sanitizePromptField(body?.userAnswer, "", 8);
    const safePassageText = sanitizePromptField(body?.passageText, "", 3000);
    const safeTranscriptText = sanitizePromptField(body?.transcriptText, "", 3000);
    const safeExplanation = sanitizePromptField(body?.explanation, "", 1500);
    const safeExamType = sanitizePromptField(body?.examType, "TOEIC", 30);

    const apiKey = getServerGeminiApiKey();

    if (!apiKey) {
      return NextResponse.json(
        {
          success: true,
          data: {
            coreReason:
              safeExplanation ||
              `Đáp án chính xác là ${safeCorrectAnswer} theo đúng cấu trúc ngữ pháp và ngữ cảnh bài thi.`,
            trapAnalysis: "Các phương án khác là bẫy từ đồng âm hoặc trả lời sai trọng tâm câu hỏi.",
            keyVocabulary: [
              { word: "crucial", type: "adj", meaning: "quan trọng, cốt lõi" },
              { word: "implement", type: "verb", meaning: "triển khai, thực hiện" },
            ],
            grammarTip:
              "Hãy chú ý từ khóa chỉ thời gian và chủ ngữ để loại trừ nhanh các phương án gây nhiễu.",
          },
        },
        { status: 200, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    const prompt = `Bạn là Chuyên gia Luyện thi ${safeExamType} và Giảng viên Ngôn ngữ Anh hàng đầu.
Hãy phân tích cực kỳ chuyên sâu và chi tiết câu hỏi thi sau đây bằng Tiếng Việt:

- Đề bài: "${safeQuestionText}"
${safePassageText ? `- Đoạn văn / Ngữ cảnh: "${safePassageText}"` : ""}
${safeTranscriptText ? `- Lời thoại / Transcript: "${safeTranscriptText}"` : ""}
- Các lựa chọn: ${JSON.stringify(safeOptions)}
- Đáp án ĐÚNG: "${safeCorrectAnswer}"
- Đáp án Thí sinh đã chọn: "${safeUserAnswer || "Chưa chọn (Bỏ qua)"}"
- Lời giải gốc: "${safeExplanation}"

Hãy trả về DUY NHẤT một chuỗi JSON hợp lệ (KHÔNG CÓ DẤU BACKTICKS \`\`\`json):
{
  "coreReason": "Giải thích chi tiết vì sao đáp án đúng là chính xác nhất dựa trên dẫn chứng cụ thể trong bài...",
  "trapAnalysis": "Phân tích cụ thể bẫy đề thi và lý do vì sao từng phương án sai lại gây nhầm lẫn...",
  "keyVocabulary": [
    { "word": "Từ vựng 1", "type": "noun/verb/adj", "meaning": "Nghĩa tiếng Việt và ví dụ" },
    { "word": "Từ vựng 2", "type": "noun/verb/adj", "meaning": "Nghĩa tiếng Việt và ví dụ" }
  ],
  "grammarTip": "Mẹo làm bài hoặc công thức ngữ pháp độc quyền giúp nhớ lâu dạng câu này."
}`;

    let parsedData = null;

    for (const modelName of GEMINI_MODELS) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 1000,
              responseMimeType: "application/json",
            },
          }),
          signal: controller.signal,
        });

        if (response.status === 429) break;
        if (response.ok) {
          const resJson = await response.json();
          const rawText = resJson.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
          const cleanedText = rawText.replace(/^```json\s*/, "").replace(/\s*```$/, "").trim();
          parsedData = JSON.parse(cleanedText);
          break;
        }
      } catch {
        console.warn(`Model ${modelName} failed for exam explain, trying next...`);
      } finally {
        clearTimeout(timeoutId);
      }
    }

    if (!parsedData) {
      parsedData = {
        coreReason: safeExplanation || `Đáp án đúng là ${safeCorrectAnswer}.`,
        trapAnalysis: "Phân tích bẫy: Cần chú ý kỹ từ khóa và loại trừ đáp án gây nhiễu.",
        keyVocabulary: [{ word: "key term", type: "noun", meaning: "thuật ngữ trọng tâm" }],
        grammarTip: "Ghi nhớ cấu trúc ngữ pháp và mẹo nhận diện nhanh.",
      };
    }

    return NextResponse.json(
      { success: true, data: parsedData },
      { status: 200, headers: EXAM_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildExamErrorResponse(error, "Lỗi xử lý phân tích AI.");
  }
}
