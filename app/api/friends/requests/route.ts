import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";

// GET /api/friends/requests - Get incoming and outgoing pending friend requests
export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [incoming, outgoing] = await Promise.all([
      prisma.friendship.findMany({
        where: {
          receiverId: userId,
          status: "PENDING",
        },
        take: 50,
        orderBy: { createdAt: "desc" },
        include: {
          sender: {
            select: {
              id: true,
              fullName: true,
              username: true,
              level: true,
              totalXp: true,
              avatarEmoji: true,
              avatarUrl: true,
            },
          },
        },
      }),
      prisma.friendship.findMany({
        where: {
          senderId: userId,
          status: "PENDING",
        },
        take: 50,
        orderBy: { createdAt: "desc" },
        include: {
          receiver: {
            select: {
              id: true,
              fullName: true,
              username: true,
              level: true,
              totalXp: true,
              avatarEmoji: true,
              avatarUrl: true,
            },
          },
        },
      }),
    ]);

    const formattedIncoming = incoming.map((req) => {
      const authorName = req.sender.fullName || req.sender.username || "Học viên XP";
      const dbAvatar = (req.sender as any).avatarUrl || (req.sender as any).imageUrl || (req.sender as any).avatar;
      const avatarImage = dbAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=0059bb&color=fff`;

      return {
        id: req.id,
        senderId: req.sender.id,
        sender: {
          id: req.sender.id,
          fullName: authorName,
          username: req.sender.username || "user",
          level: req.sender.level,
          xp: req.sender.totalXp,
          avatarEmoji: req.sender.avatarEmoji || "🦉",
          avatar: avatarImage,
          avatarUrl: avatarImage,
          imageUrl: avatarImage,
        },
      };
    });

    const formattedOutgoing = outgoing.map((req) => {
      const authorName = req.receiver.fullName || req.receiver.username || "Học viên XP";
      const dbAvatar = (req.receiver as any).avatarUrl || (req.receiver as any).imageUrl || (req.receiver as any).avatar;
      const avatarImage = dbAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=0059bb&color=fff`;

      return {
        id: req.id,
        receiverId: req.receiver.id,
        receiver: {
          id: req.receiver.id,
          fullName: authorName,
          username: req.receiver.username || "user",
          level: req.receiver.level,
          xp: req.receiver.totalXp,
          avatarEmoji: req.receiver.avatarEmoji || "🦉",
          avatar: avatarImage,
          avatarUrl: avatarImage,
          imageUrl: avatarImage,
        },
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        incoming: formattedIncoming,
        outgoing: formattedOutgoing,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải danh sách lời mời kết bạn.") },
      { status: 500 }
    );
  }
}

// POST /api/friends/requests - Accept or Decline a pending request
export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { requestId, action } = body; // action is 'ACCEPT' or 'DECLINE'

    if (!requestId || !action) {
      return NextResponse.json(
        { error: "Request ID and action are required" },
        { status: 400 }
      );
    }

    const friendship = await prisma.friendship.findUnique({
      where: { id: requestId },
      select: { id: true, receiverId: true },
    });

    if (!friendship) {
      return NextResponse.json(
        { error: "Friend request not found" },
        { status: 404 }
      );
    }

    // Verify current user is authorized (must be the receiver to accept/decline)
    if (friendship.receiverId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized to process this request" },
        { status: 403 }
      );
    }

    if (action === "ACCEPT") {
      const updated = await prisma.friendship.update({
        where: { id: requestId },
        data: { status: "ACCEPTED" },
      });
      return NextResponse.json({ success: true, message: "Request accepted", data: updated });
    } else if (action === "DECLINE") {
      await prisma.friendship.delete({
        where: { id: requestId },
      });
      return NextResponse.json({ success: true, message: "Request declined" });
    } else {
      return NextResponse.json(
        { error: "Invalid action. Must be ACCEPT or DECLINE" },
        { status: 400 }
      );
    }
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể xử lý lời mời kết bạn lúc này.") },
      { status: 500 }
    );
  }
}