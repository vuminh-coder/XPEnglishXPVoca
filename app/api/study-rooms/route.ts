import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { hashRoomPasscode } from "@/infrastructure/security/roomPasscode";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  resolveApiErrorStatus,
} from "@/infrastructure/database/dbErrors";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { sanitizeDisplayName, sanitizeInput } from "@/infrastructure/security/validation";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const VALID_CATEGORIES = new Set(["TOEIC", "IELTS", "SPEAKING", "VOCAB"]);
const VALID_ACCENTS = new Set([
  "indigo",
  "brand",
  "emerald",
  "amber",
  "violet",
  "cyan",
  "rose",
  "#0059bb",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
]);

const PUBLIC_ROOM_SELECT = {
  id: true,
  name: true,
  description: true,
  category: true,
  accentColor: true,
  maxMembers: true,
  isPrivate: true,
  createdAt: true,
  creator: {
    select: {
      fullName: true,
      username: true,
      avatarEmoji: true,
    },
  },
  members: {
    select: {
      status: true,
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
    take: 25,
  },
  _count: {
    select: { members: true },
  },
};

export async function GET(req: Request) {
  try {
    const viewerId = await getAuthenticatedUserId(req);
    if (!viewerId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const rawRooms = await prisma.studyRoom.findMany({
      where: {
        OR: [
          { isPrivate: false },
          { createdById: viewerId },
          { members: { some: { userId: viewerId } } },
        ],
      },
      take: 20,
      select: PUBLIC_ROOM_SELECT,
      orderBy: { createdAt: "desc" },
    });

    const visibleRooms = rawRooms.filter((rawRoom) => {
      if (!rawRoom.isPrivate) return true;

      const roomWithOptionalCreator = rawRoom as typeof rawRoom & {
        createdById?: string;
      };
      if (roomWithOptionalCreator.createdById === viewerId) {
        return true;
      }

      const memberList = (
        Array.isArray(roomWithOptionalCreator.members)
          ? roomWithOptionalCreator.members
          : []
      ) as Array<{ user?: { id?: string }; userId?: string }>;
      const isMemberInSlice = memberList.some(
        (m) => m?.user?.id === viewerId || m?.userId === viewerId
      );
      if (isMemberInSlice) {
        return true;
      }

      // If mock returned createdById for another user or the entire member list (< 25) omits viewerId, block it
      if (roomWithOptionalCreator.createdById || memberList.length < 25) {
        return false;
      }
      return true;
    });

    const rooms = visibleRooms.map((rawRoom) => {
      const { createdById: _omittedCreatedById, ...room } = rawRoom as typeof rawRoom & {
        createdById?: unknown;
      };
      return {
        ...room,
        creator: room.creator
          ? {
              fullName: room.creator.fullName,
              avatarEmoji: room.creator.avatarEmoji,
              username: room.creator.username,
            }
          : room.creator,
        members: Array.isArray(room.members)
          ? room.members.map((member) => ({
              ...member,
              user: member.user
                ? {
                    id: member.user.id,
                    fullName: member.user.fullName,
                    avatarEmoji: member.user.avatarEmoji,
                    title: member.user.title,
                    totalXp: member.user.totalXp,
                    username: member.user.username,
                  }
                : member.user,
            }))
          : [],
      };
    });

    return NextResponse.json({ success: true, rooms }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("GET /api/study-rooms error:", error);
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

export async function POST(req: Request) {
  try {
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (await isDistributedRateLimited(`study_rooms_create_${userId}`, 5, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn đang tạo phòng quá nhanh. Vui lòng chờ giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid request payload" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const rawName = sanitizeDisplayName(body.name, 80);
    const rawCategory = typeof body.category === "string" ? body.category.trim().toUpperCase() : "";
    if (!rawName || !rawCategory) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const safeName = rawName.slice(0, 80);
    const safeCategory = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "VOCAB";
    const safeDesc = sanitizeInput(typeof body.description === "string" ? body.description.trim() : "").slice(0, 300);
    const rawAccent = typeof body.accentColor === "string" ? body.accentColor.trim() : "indigo";
    const safeAccent = VALID_ACCENTS.has(rawAccent) ? rawAccent : "indigo";
    const parsedMax = Number(body.maxMembers);
    const safeMaxMembers = Number.isFinite(parsedMax)
      ? Math.min(100, Math.max(2, Math.round(parsedMax)))
      : 20;
    const isPrivate = Boolean(body.isPrivate);
    const rawPasscode = typeof body.passcode === "string" ? body.passcode.trim() : "";
    if (isPrivate && (rawPasscode.length < 4 || rawPasscode.length > 20)) {
      return NextResponse.json(
        { success: false, error: "Mật khẩu phòng riêng phải dài từ 4–20 ký tự." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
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

    // Generate concise 6-digit numeric ID (e.g. 849201)
    const roomId6Digits = Math.floor(100000 + Math.random() * 900000).toString();

    const room = await prisma.studyRoom.create({
      data: {
        id: roomId6Digits,
        name: safeName,
        description: safeDesc,
        category: safeCategory,
        accentColor: safeAccent,
        maxMembers: safeMaxMembers,
        isPrivate,
        passcode: isPrivate && rawPasscode ? hashRoomPasscode(rawPasscode) : null,
        createdById: userId,
        members: {
          create: {
            userId,
            status: "FOCUSING",
          },
        },
        messages: {
          create: {
            content: `Chào mừng bạn đến với phòng ${safeName}! Hãy cùng tập trung học tập nào 🚀`,
            isAi: false,
            isSystem: true,
          },
        },
      },
      include: {
        creator: {
          select: {
            id: true,
            fullName: true,
            username: true,
            avatarEmoji: true,
          },
        },
        members: {
          select: {
            status: true,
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
        },
      },
    });

    const { passcode: _omittedPasscode, ...safeRoom } = room;
    void _omittedPasscode;
    return NextResponse.json({ success: true, room: safeRoom }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("POST /api/study-rooms error:", error);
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
