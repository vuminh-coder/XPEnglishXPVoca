import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  resolveApiErrorStatus,
} from "@/infrastructure/database/dbErrors";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { consumeDailyCounterQuota } from "@/infrastructure/security/telemetryGuard";
import { sanitizeInput } from "@/infrastructure/security/validation";
import { getLocalDateString } from "@/shared/utils/dateUtils";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const MAX_ROOM_MESSAGE_LENGTH = 1000;
const MAX_AI_QUERY_LENGTH = 400;
const MAX_DAILY_ROOM_AI_PROMPTS = 15;
const GEMINI_TIMEOUT_MS = 15_000;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: roomId } = await params;

    // SECURITY: Verify caller is authenticated and is a member/creator of private rooms
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const room = await prisma.studyRoom.findUnique({
      where: { id: roomId },
      select: { id: true, isPrivate: true, createdById: true },
    });

    if (!room) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (room.isPrivate && room.createdById !== userId) {
      const membership = await prisma.studyRoomMember.findUnique({
        where: { roomId_userId: { roomId, userId } },
        select: { userId: true },
      });
      if (!membership) {
        return NextResponse.json(
          { success: false, error: "Bạn không phải thành viên phòng này" },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }
    }

    const rawMessages = await prisma.roomMessage.findMany({
      where: { roomId },
      select: {
        id: true,
        roomId: true,
        content: true,
        isAi: true,
        isSystem: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            fullName: true,
            username: true,
            avatarEmoji: true,
            title: true,
            totalXp: true,
          },
        },
      },
      orderBy: { createdAt: "asc" },
      take: 100,
    });

    const messages = rawMessages.map((msg) => ({
      ...msg,
      user: msg.user
        ? {
            id: msg.user.id,
            fullName: msg.user.fullName,
            avatarEmoji: msg.user.avatarEmoji,
            title: msg.user.title,
            totalXp: msg.user.totalXp,
            username: msg.user.id === userId ? msg.user.username : null,
          }
        : null,
    }));

    return NextResponse.json({ success: true, messages }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("GET /api/study-rooms/[id]/messages error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: roomId } = await params;
    const userId = await getAuthenticatedUserId(req);

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (await isDistributedRateLimited(`study_rooms_msg_${userId}`, 20, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn đang gửi tin nhắn quá nhanh. Vui lòng chờ giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await req.json().catch(() => null);
    const rawContent = body?.content;
    if (!rawContent || typeof rawContent !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid content" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const safeContent = sanitizeInput(rawContent.trim()).slice(0, MAX_ROOM_MESSAGE_LENGTH);
    if (!safeContent) {
      return NextResponse.json(
        { success: false, error: "Nội dung tin nhắn không được để trống" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    // Check room exists and verify membership for ALL rooms (creator or joined member)
    const room = await prisma.studyRoom.findUnique({
      where: { id: roomId },
      select: { id: true, isPrivate: true, createdById: true },
    });

    if (!room) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (room.createdById !== userId) {
      const membership = await prisma.studyRoomMember.findUnique({
        where: { roomId_userId: { roomId, userId } },
        select: { userId: true },
      });
      if (!membership) {
        return NextResponse.json(
          { success: false, error: "Bạn cần tham gia phòng học trước khi gửi tin nhắn" },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }
    }

    // Ensure profile exists for user with selective projection
    let profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          id: userId,
          fullName: "Học viên",
          avatarEmoji: "🎓",
        },
        select: { id: true },
      });
    }

    // Save user message with selective projection
    const userMessage = await prisma.roomMessage.create({
      data: {
        roomId,
        userId,
        content: safeContent,
        isAi: false,
        isSystem: false,
      },
      select: {
        id: true,
        roomId: true,
        content: true,
        isAi: true,
        isSystem: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            fullName: true,
            username: true,
            avatarEmoji: true,
            title: true,
            totalXp: true,
          },
        },
      },
    });

    // Check if message summons AI (@AI) with strict rate limit & daily quota
    const isAiTrigger = safeContent.toLowerCase().includes("@ai");
    let aiResponse = null;

    if (isAiTrigger) {
      const apiKey = process.env.GEMINI_API_KEY || "";
      const rlLimited = await isDistributedRateLimited(`study_rooms_ai_rl_${userId}`, 4, 60_000);
      const todayDate = getLocalDateString(new Date());
      const grantedAiTurn = rlLimited
        ? 0
        : await consumeDailyCounterQuota(
            "study_room_ai",
            userId,
            todayDate,
            1,
            MAX_DAILY_ROOM_AI_PROMPTS
          );

      if (rlLimited || grantedAiTurn <= 0) {
        aiResponse = await prisma.roomMessage.create({
          data: {
            roomId,
            userId: null,
            content: rlLimited
              ? "AI Mentor đang xử lý nhiều yêu cầu từ bạn, vui lòng đợi vài giây rồi thử lại nhé."
              : "Bạn đã dùng hết 15 lượt hỏi AI Mentor trong phòng tự học hôm nay. Hẹn gặp lại ngày mai!",
            isAi: true,
            isSystem: false,
          },
        });
      } else if (apiKey) {
        try {
          const query = safeContent
            .replace(/@ai/gi, "")
            .trim()
            .slice(0, MAX_AI_QUERY_LENGTH);
          const prompt = `Bạn là Trợ lý AI Mentor trong Phòng Học Nhóm Tiếng Anh. Hãy trả lời ngắn gọn, truyền cảm hứng và hữu ích cho câu hỏi sau của học viên:\n"${query || "Chào AI, tư vấn mẹo học từ vựng hiệu quả giúp nhóm nhé!"}"`;

          const { GEMINI_MODELS } = await import("@/infrastructure/security/aiGuard");
          let replyText = "Chúc nhóm học tập thật tốt và bứt phá điểm số nhé! 🚀";

          for (const modelName of GEMINI_MODELS) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
            try {
              const res = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
                {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  signal: controller.signal,
                  body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                  }),
                }
              );
              if (!res.ok) {
                if (res.status === 429) break;
                continue;
              }
              const data = await res.json();
              const candidate = data?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (candidate) {
                replyText = candidate;
                break;
              }
            } finally {
              clearTimeout(timeoutId);
            }
          }

          aiResponse = await prisma.roomMessage.create({
            data: {
              roomId,
              userId: null,
              content: replyText,
              isAi: true,
              isSystem: false,
            },
          });
        } catch (err) {
          console.error("AI Room Mentor error:", err);
        }
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: userMessage,
        aiMessage: aiResponse,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("POST /api/study-rooms/[id]/messages error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
