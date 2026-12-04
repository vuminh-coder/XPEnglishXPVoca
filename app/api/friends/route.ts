import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";

// GET /api/friends - Get list of accepted friends
export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const friendships = await prisma.friendship.findMany({
      where: {
        OR: [
          { senderId: userId, status: "ACCEPTED" },
          { receiverId: userId, status: "ACCEPTED" },
        ],
      },
      take: 100,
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
    });

    const friendsList = friendships.map((f) => {
      const friend = f.senderId === userId ? f.receiver : f.sender;
      const authorName = friend.fullName || friend.username || "Học viên XP";
      const dbAvatar = (friend as any).avatarUrl || (friend as any).imageUrl || (friend as any).avatar;
      const avatarImage = dbAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=0059bb&color=fff`;

      return {
        id: friend.id,
        fullName: authorName,
        username: friend.username || "user",
        level: friend.level,
        xp: friend.totalXp,
        avatarEmoji: friend.avatarEmoji || "🦉",
        avatar: avatarImage,
        avatarUrl: avatarImage,
        imageUrl: avatarImage,
      };
    });

    return NextResponse.json({ success: true, data: friendsList });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải danh sách bạn bè.") },
      { status: 500 }
    );
  }
}

// POST /api/friends - Send or accept a friend request
export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { receiverId } = body;

    if (!receiverId) {
      return NextResponse.json(
        { error: "Receiver ID is required" },
        { status: 400 }
      );
    }

    if (receiverId === userId) {
      return NextResponse.json(
        { error: "Cannot add yourself as a friend" },
        { status: 400 }
      );
    }

    // Check if the receiver profile exists with selective projection
    const receiverExists = await prisma.profile.findUnique({
      where: { id: receiverId },
      select: { id: true },
    });

    if (!receiverExists) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Check existing friendships with selective projection
    const existingFriendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: userId, receiverId },
          { senderId: receiverId, receiverId: userId },
        ],
      },
      select: {
        id: true,
        senderId: true,
        receiverId: true,
        status: true,
      },
    });

    if (existingFriendship) {
      if (existingFriendship.status === "ACCEPTED") {
        return NextResponse.json({
          success: true,
          message: "Already friends",
          data: existingFriendship,
        });
      }

      // If existing is sent by the other user, accept it
      if (existingFriendship.senderId === receiverId && existingFriendship.status === "PENDING") {
        const updated = await prisma.friendship.update({
          where: { id: existingFriendship.id },
          data: { status: "ACCEPTED" },
        });
        return NextResponse.json({ success: true, message: "Request accepted", data: updated });
      }

      return NextResponse.json({
        success: true,
        message: "Friend request already pending",
        data: existingFriendship,
      });
    }

    // Create a new pending friendship
    const newFriendship = await prisma.friendship.create({
      data: {
        senderId: userId,
        receiverId,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Friend request sent",
      data: newFriendship,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể gửi lời mời kết bạn lúc này.") },
      { status: 500 }
    );
  }
}

// DELETE /api/friends - Remove a friend / reject or cancel request
export async function DELETE(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const friendId = searchParams.get("friendId");

    if (!friendId) {
      return NextResponse.json(
        { error: "Friend ID is required" },
        { status: 400 }
      );
    }

    // Find friendship with selective projection
    const friendship = await prisma.friendship.findFirst({
      where: {
        OR: [
          { senderId: userId, receiverId: friendId },
          { senderId: friendId, receiverId: userId },
        ],
      },
      select: { id: true },
    });

    if (!friendship) {
      return NextResponse.json(
        { error: "Friendship not found" },
        { status: 404 }
      );
    }

    await prisma.friendship.delete({
      where: { id: friendship.id },
    });

    return NextResponse.json({ success: true, message: "Friendship removed" });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể hủy kết bạn lúc này.") },
      { status: 500 }
    );
  }
}