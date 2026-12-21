import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { recordSecurityAuditEvent } from "@/infrastructure/security/auditLog";
import { getTrustedClientIp } from "@/infrastructure/security/validation";
import {
  EXPORT_SECTIONS,
  MAX_EXPORT_PAYLOAD_BYTES,
  buildPersonalDataExport,
  parseExportSection,
} from "@/features/account/services/exportUserData";

const EXPORT_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
};

export async function GET(req: NextRequest) {
  try {
    const rawSection = req.nextUrl?.searchParams?.get("section");
    const section = parseExportSection(rawSection);
    if (!section) {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_EXPORT_SECTION",
          allowedSections: EXPORT_SECTIONS,
          error: `Tham số ?section không hợp lệ. Các giá trị hợp lệ: ${EXPORT_SECTIONS.join(", ")}.`,
        },
        { status: 400, headers: EXPORT_NO_STORE_HEADERS }
      );
    }

    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Vui lòng đăng nhập để xuất dữ liệu cá nhân." },
        { status: 401, headers: EXPORT_NO_STORE_HEADERS }
      );
    }

    if (await isDistributedRateLimited(`user_export_hr:${userId}:${section}`, 3, 60 * 60 * 1000)) {
      return NextResponse.json(
        {
          success: false,
          error: "Bạn đã xuất nhóm dữ liệu này tối đa 3 lần trong giờ qua. Vui lòng thử lại sau hoặc tải nhóm khác bằng tham số ?section=.",
        },
        {
          status: 429,
          headers: {
            ...EXPORT_NO_STORE_HEADERS,
            "Retry-After": "3600",
          },
        }
      );
    }

    const result = await buildPersonalDataExport(userId, section);
    if (!result.found) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy hồ sơ người dùng." },
        { status: 404, headers: EXPORT_NO_STORE_HEADERS }
      );
    }

    if (result.oversized || !result.json) {
      return NextResponse.json(
        {
          success: false,
          code: "EXPORT_PAYLOAD_TOO_LARGE",
          section,
          truncated: true,
          truncatedSections: result.truncatedSections ?? [],
          allowedSections: EXPORT_SECTIONS,
          error: `Dung lượng nhóm "${section}" vượt quá giới hạn ${Math.round(MAX_EXPORT_PAYLOAD_BYTES / (1024 * 1024))}MB. Vui lòng tải riêng từng nhóm bằng tham số ?section=.`,
        },
        { status: 413, headers: EXPORT_NO_STORE_HEADERS }
      );
    }

    await recordSecurityAuditEvent({
      actorId: userId,
      actorRole: result.role || "USER",
      action: "AUTH_DATA_EXPORTED",
      targetType: "Profile",
      targetId: userId,
      reason: `User exported personal data JSON (section=${section})`,
      ip: getTrustedClientIp(req),
      metadata: {
        section,
        byteLength: result.byteLength ?? 0,
        truncated: Boolean(result.truncated),
        truncatedSections: result.truncatedSections ?? [],
      },
    });

    const filenameSuffix = section === "all" ? "" : `-${section}`;
    const truncatedHeaderValue = (result.truncatedSections ?? []).join(",");

    return new NextResponse(result.json, {
      status: 200,
      headers: {
        ...EXPORT_NO_STORE_HEADERS,
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="xp-english-data-export${filenameSuffix}.json"`,
        "X-Export-Section": section,
        "X-Export-Truncated": result.truncated ? "true" : "false",
        ...(truncatedHeaderValue
          ? { "X-Export-Truncated-Sections": truncatedHeaderValue }
          : {}),
      },
    });
  } catch (error) {
    console.error("GET /api/user/export Error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: EXPORT_NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { success: false, error: "Không thể xuất dữ liệu lúc này. Vui lòng thử lại sau." },
      { status: 500, headers: EXPORT_NO_STORE_HEADERS }
    );
  }
}
