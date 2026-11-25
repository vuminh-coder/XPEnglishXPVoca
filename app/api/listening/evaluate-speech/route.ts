import { NextResponse } from "next/server";
import { evaluateShadowingSpeech } from "@/features/shadowing/utils/speechEvaluator";

export async function POST(request: Request) {
  try {
    let targetText = "";
    let recognizedText = "";
    let durationSec = 5;

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = await request.json();
      targetText = body.targetText || "";
      recognizedText = body.recognizedText || "";
      durationSec = Number(body.durationSec) || 5;
    } else {
      const formData = await request.formData();
      targetText = (formData.get("targetText") as string) || "";
      recognizedText = (formData.get("recognizedText") as string) || "";
      durationSec = Number(formData.get("durationSec")) || 5;
    }

    if (!targetText) {
      return NextResponse.json({ success: false, error: "Thiếu targetText" }, { status: 400 });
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
