import { NextResponse } from "next/server";
import { evaluateShadowingSpeech } from "@/features/shadowing/utils/speechEvaluator";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { getTrustedClientIp } from "@/infrastructure/security/validation";

const MAX_TARGET_TEXT_CHARS = 600;
const MAX_RECOGNIZED_TEXT_CHARS = 1000;

export async function POST(request: Request) {
  try {
    const clientIp = getTrustedClientIp(request);
    if (await isDistributedRateLimited(`evaluate_speech_${clientIp}`, 30, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn thao tác chấm phát âm quá nhanh. Vui lòng thử lại sau." },
        { status: 429 }
      );
    }

    let targetText = "";
    let recognizedText = "";
    let durationSec = 5;

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = await request.json();
      targetText = typeof body?.targetText === "string" ? body.targetText : "";
      recognizedText = typeof body?.recognizedText === "string" ? body.recognizedText : "";
      durationSec = Number(body?.durationSec) || 5;
    } else {
      const formData = await request.formData();
      targetText = (formData.get("targetText") as string) || "";
      recognizedText = (formData.get("recognizedText") as string) || "";
      durationSec = Number(formData.get("durationSec")) || 5;
    }

    if (!targetText.trim()) {
      return NextResponse.json({ success: false, error: "Thiếu targetText" }, { status: 400 });
    }

    if (targetText.length > MAX_TARGET_TEXT_CHARS || recognizedText.length > MAX_RECOGNIZED_TEXT_CHARS) {
      return NextResponse.json(
        { success: false, error: "Văn bản vượt quá độ dài tối đa cho phép." },
        { status: 400 }
      );
    }

    const data = evaluateShadowingSpeech({
      targetText,
      recognizedText,
      durationSec,
    });

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Real AI Speech Evaluation Error:", error);
    return NextResponse.json({ success: false, error: "Lỗi xử lý đánh giá phát âm AI" }, { status: 500 });
  }
}
