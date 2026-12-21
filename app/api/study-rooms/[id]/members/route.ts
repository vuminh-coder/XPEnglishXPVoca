import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import {
  hashRoomPasscode,
  needsRoomPasscodeUpgrade,
  verifyRoomPasscode,
} from "@/infrastructure/security/roomPasscode";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  resolveApiErrorStatus,
} from "@/infrastructure/database/dbErrors";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const VALID_MEMBER_STATUSES = new Set(["FOCUSING", "RESTING", "OFFLINE"]);

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: roomId } = await params;
    if (!roomId || !roomId.trim()) {
      return NextResponse.json(
        { success: false, error: "Invalid room id" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    if (await isDistributedRateLimited(`study_rooms_members_${userId}`, 25, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn đang thao tác phòng quá nhanh. Vui lòng chờ giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid payload" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const { action, status: rawStatus, passcode } = body;
    const safeStatus =
      typeof rawStatus === "string" && VALID_MEMBER_STATUSES.has(rawStatus)
        ? rawStatus
        : "FOCUSING";

    const room = await prisma.studyRoom.findUnique({
      where: { id: roomId },
      select: {
        id: true,
        isPrivate: true,
        passcode: true,
        maxMembers: true,
        _count: { select: { members: true } },
      },
    });

    if (!room) {
      return NextResponse.json(
        { success: false, error: "Room not found" },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }

    if (action === "join") {
      if (room.isPrivate && room.passcode) {
        if (await isDistributedRateLimited(`study_room_passcode_attempt_${roomId}_${userId}`, 8, 10 * 60_000)) {
          return NextResponse.json(
            { success: false, error: "Bạn đã thử sai mật khẩu phòng quá nhiều lần. Vui lòng thử lại sau." },
            { status: 429, headers: NO_STORE_HEADERS }
          );
        }

        if (!verifyRoomPasscode(String(passcode || ""), room.passcode)) {
          return NextResponse.json(
            { success: false, error: "Mật khẩu phòng không đúng!" },
            { status: 403, headers: NO_STORE_HEADERS }
          );
        }
      }

      const executeJoin = async (db: typeof prisma) => {
        const currentCount =
          typeof db.studyRoomMember?.count === "function"
            ? await db.studyRoomMember.count({ where: { roomId } })
            : room._count?.members ?? 0;

        if (room.maxMembers && currentCount >= room.maxMembers) {
          const existingMember = await db.studyRoomMember.findUnique({
            where: { roomId_userId: { roomId, userId } },
            select: { userId: true },
          });
          if (!existingMember) {
            return { full: true };
          }
        }

        let profile = await db.profile.findUnique({
          where: { id: userId },
          select: { id: true },
        });
        if (!profile) {
          profile = await db.profile.create({
            data: {
              id: userId,
              fullName: "Học viên",
              avatarEmoji: "🎓",
            },
            select: { id: true },
          });
        }

        await db.studyRoomMember.upsert({
          where: {
            roomId_userId: {
              roomId,
              userId,
            },
          },
          update: {
            status: safeStatus,
          },
          create: {
            roomId,
            userId,
            status: safeStatus,
          },
        });
        return { full: false };
      };

      const joinOutcome =
        typeof prisma.$transaction === "function"
          ? await prisma.$transaction(async (tx) => executeJoin(tx as unknown as typeof prisma))
          : await executeJoin(prisma);

      if (joinOutcome.full) {
        return NextResponse.json(
          { success: false, error: "Phòng đã đầy, không thể tham gia!" },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }

      if (
        room.isPrivate &&
        room.passcode &&
        needsRoomPasscodeUpgrade(room.passcode) &&
        typeof prisma.studyRoom?.update === "function"
      ) {
        try {
          await prisma.studyRoom.update({
            where: { id: roomId },
            data: { passcode: hashRoomPasscode(String(passcode || "")) },
            select: { id: true },
          });
        } catch (upgradeError) {
          console.warn("[study-rooms/members] Failed to upgrade room passcode to s2 scrypt:", upgradeError);
        }
      }

      return NextResponse.json(
        { success: true, message: "Joined room" },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (action === "update_status") {
      const existingMember = await prisma.studyRoomMember.findUnique({
        where: { roomId_userId: { roomId, userId } },
        select: { userId: true },
      });
      if (!existingMember) {
        return NextResponse.json(
          { success: false, error: "Bạn chưa tham gia phòng này." },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }

      await prisma.studyRoomMember.update({
        where: {
          roomId_userId: {
            roomId,
            userId,
          },
        },
        data: {
          status: safeStatus,
        },
      });

      return NextResponse.json(
        { success: true, message: "Status updated" },
        { headers: NO_STORE_HEADERS }
      );
    }

    if (action === "leave") {
      if (typeof prisma.studyRoomMember.deleteMany === "function") {
        await prisma.studyRoomMember.deleteMany({
          where: {
            roomId,
            userId,
          },
        });
      } else {
        await prisma.studyRoomMember
          .delete({
            where: {
              roomId_userId: {
                roomId,
                userId,
              },
            },
          })
          .catch(() => {});
      }

      return NextResponse.json(
        { success: true, message: "Left room" },
        { headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: false, error: "Invalid action" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("POST /api/study-rooms/[id]/members error:", error);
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

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: roomId } = await params;

    // SECURITY: Verify caller is authenticated
    const userId = await getAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    // Check if room is private and verify membership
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

    const rawMembers = await prisma.studyRoomMember.findMany({
      where: { roomId },
      select: {
        roomId: true,
        userId: true,
        status: true,
        joinedAt: true,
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
      orderBy: { joinedAt: "asc" },
      take: 50,
    });

    const members = rawMembers.map((m) => ({
      ...m,
      user: m.user
        ? {
            id: m.user.id,
            fullName: m.user.fullName,
            avatarEmoji: m.user.avatarEmoji,
            title: m.user.title,
            totalXp: m.user.totalXp,
            username: m.userId === userId ? m.user.username : null,
          }
        : m.user,
    }));

    return NextResponse.json({ success: true, members }, { headers: NO_STORE_HEADERS });
  } catch (error) {
    console.error("GET /api/study-rooms/[id]/members error:", error);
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
