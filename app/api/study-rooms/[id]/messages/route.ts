import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: roomId } = await params;

    // SECURITY: Verify caller is authenticated and is a member/creator of this room
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check room exists and verify membership for private rooms
    const room = await prisma.studyRoom.findUnique({
      where: { id: roomId },
      select: { id: true, isPrivate: true, createdById: true },
    });

    if (!room) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404 }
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
          { status: 403 }
        );
      }
    }

    const messages = await prisma.roomMessage.findMany({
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

    return NextResponse.json({ success: true, messages });
  } catch (error) {
    console.error("GET /api/study-rooms/[id]/messages error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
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
        { status: 401 }
      );
    }

    const { content } = await req.json();
    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { success: false, error: "Invalid content" },
        { status: 400 }
      );
    }

    // Check room exists and verify membership for private rooms (mirrors GET guard)
    const room = await prisma.studyRoom.findUnique({
      where: { id: roomId },
      select: { id: true, isPrivate: true, createdById: true },
    });

    if (!room) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404 }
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
          { status: 403 }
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
        content,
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

    // Check if message summons AI (@AI)
    const isAiTrigger = content.toLowerCase().includes("@ai");
    let aiResponse = null;

    if (isAiTrigger) {
      const query = content.replace(/@ai/gi, "").trim();
      const apiKey = process.env.GEMINI_API_KEY || "";

      if (apiKey) {
        try {
          const prompt = `Bạn là Trợ lý AI Mentor trong Phòng Học Nhóm Tiếng Anh. Hãy trả lời ngắn gọn, truyền cảm hứng và hữu ích cho câu hỏi sau của học viên:\n"${query || "Chào AI, tư vấn mẹo học từ vựng hiệu quả giúp nhóm nhé!"}"`;

          const { GEMINI_MODELS } = await import("@/infrastructure/security/aiGuard");
          let replyText = "Chúc nhóm học tập thật tốt và bứt phá điểm số nhé! 🚀";

          for (const modelName of GEMINI_MODELS) {
            const res = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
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

    return NextResponse.json({
      success: true,
      message: userMessage,
      aiMessage: aiResponse,
    });
  } catch (error) {
    console.error("POST /api/study-rooms/[id]/messages error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
