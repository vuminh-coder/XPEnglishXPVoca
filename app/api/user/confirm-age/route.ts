import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma, handlePrismaError } from "@/infrastructure/database/prisma";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { verifySameOriginCsrf } from "@/features/payments/server/security";
import { recordSecurityAuditEvent } from "@/infrastructure/security/auditLog";
import { getTrustedClientIp } from "@/infrastructure/security/validation";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };

export async function POST(req: Request) {
  try {
    if (!verifySameOriginCsrf(req)) {
      return NextResponse.json(
        { success: false, error: "Yêu cầu không hợp lệ (CSRF)." },
        { status: 403, headers: NO_STORE_HEADERS }
      );
    }

    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để xác nhận độ tuổi." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || body.confirmOver16 !== true) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Vui lòng xác nhận bạn từ 16 tuổi trở lên (hoặc đã có sự đồng ý của phụ huynh/người giám hộ).",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const existing = await prisma.profile.findUnique({
      where: { id: userId },
      select: { id: true, role: true, ageConfirmedAt: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy hồ sơ tài khoản." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (existing.ageConfirmedAt) {
      const existingIso =
        existing.ageConfirmedAt instanceof Date
          ? existing.ageConfirmedAt.toISOString()
          : String(existing.ageConfirmedAt);
      return NextResponse.json(
        { success: true, ageConfirmedAt: existingIso },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    const updated = await prisma.profile.update({
      where: { id: userId },
      data: { ageConfirmedAt: new Date() },
      select: { id: true, ageConfirmedAt: true },
    });

    await recordSecurityAuditEvent({
      actorId: userId,
      actorRole: existing.role || "USER",
      action: "AUTH_AGE_CONFIRMED",
      targetType: "Profile",
      targetId: userId,
      reason: "User confirmed >= 16 years old (or guardian consent)",
      ip: getTrustedClientIp(req),
    });

    const ageConfirmedAt =
      updated.ageConfirmedAt instanceof Date
        ? updated.ageConfirmedAt.toISOString()
        : updated.ageConfirmedAt
          ? String(updated.ageConfirmedAt)
          : new Date().toISOString();

    return NextResponse.json(
      { success: true, ageConfirmedAt },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const { error: msg, status } = handlePrismaError(error);
    return NextResponse.json(
      { success: false, error: msg },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
