import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { isAuthenticatedUserId, resolveCanonicalLessonId } from "@/features/listening/utils/lessonIdHelper";

const REPORT_TTL_MS = 90 * 24 * 60 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId || !isAuthenticatedUserId(userId)) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (
      isRateLimited(`listening_report_${userId}`, 20, 60 * 1000) ||
      (await isDistributedRateLimited(`listening_report_${userId}`, 20, 60 * 1000))
    ) {
      return NextResponse.json(
        { success: false, error: "Bạn thao tác quá nhanh. Vui lòng chờ giây lát." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON payload" }, { status: 400 });
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: "Invalid report payload" }, { status: 400 });
    }

    const payload = body as Record<string, unknown>;
    const trimmedLessonId =
      typeof payload.lessonId === "string" ? payload.lessonId.trim() : "";
    if (!trimmedLessonId || trimmedLessonId.length > 200) {
      return NextResponse.json(
        { success: false, error: "Thiếu hoặc sai định dạng lessonId" },
        { status: 400 }
      );
    }

    const sentenceIndex = payload.sentenceIndex;
    if (
      typeof sentenceIndex !== "number" ||
      !Number.isInteger(sentenceIndex) ||
      sentenceIndex < 0 ||
      sentenceIndex > 10_000
    ) {
      return NextResponse.json(
        { success: false, error: "Chỉ số câu (sentenceIndex) không hợp lệ" },
        { status: 400 }
      );
    }

    const trimmedReason =
      typeof payload.reason === "string" ? payload.reason.trim() : "";
    if (!trimmedReason || trimmedReason.length > 100) {
      return NextResponse.json(
        { success: false, error: "Vui lòng chọn lý do báo cáo hợp lệ" },
        { status: 400 }
      );
    }

    if (
      payload.description !== undefined &&
      payload.description !== null &&
      typeof payload.description !== "string"
    ) {
      return NextResponse.json(
        { success: false, error: "Mô tả chi tiết phải là chuỗi ký tự" },
        { status: 400 }
      );
    }

    const trimmedDescription =
      typeof payload.description === "string" ? payload.description.trim() : "";
    if (trimmedDescription.length > 2000) {
      return NextResponse.json(
        { success: false, error: "Mô tả chi tiết tối đa 2000 ký tự" },
        { status: 400 }
      );
    }

    const canonicalLessonId = resolveCanonicalLessonId(trimmedLessonId) || trimmedLessonId;
    const hash = crypto
      .createHash("sha256")
      .update(`${userId}:${canonicalLessonId}:${sentenceIndex}`)
      .digest("hex")
      .slice(0, 32);
    const key = `listening_report:${hash}`;
    const createdAt = new Date().toISOString();
    const expiresAt = new Date(Date.now() + REPORT_TTL_MS);

    const reportRecord = {
      id: key,
      userId,
      lessonId: trimmedLessonId,
      canonicalLessonId,
      sentenceIndex,
      reason: trimmedReason,
      description: trimmedDescription,
      status: "OPEN",
      createdAt,
    };

    await prisma.ephemeralState.upsert({
      where: { key },
      update: {
        valueJson: JSON.stringify(reportRecord),
        expiresAt,
      },
      create: {
        key,
        valueJson: JSON.stringify(reportRecord),
        expiresAt,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: key,
        lessonId: trimmedLessonId,
        canonicalLessonId,
        sentenceIndex,
        reason: trimmedReason,
        description: trimmedDescription,
        status: "OPEN",
        createdAt,
      },
      message: "Đã ghi nhận báo cáo lỗi câu thành công.",
    });
  } catch (error) {
    const prismaErr = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: prismaErr.error },
      { status: prismaErr.status }
    );
  }
}
