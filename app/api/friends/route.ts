import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import {
  buildCommunityErrorResponse,
  claimDailyFriendPairXpTx,
  COMMUNITY_NO_STORE_HEADERS,
} from "@/features/community/utils/communityServerReward";

export const dynamic = "force-dynamic";

// GET /api/friends - Get list of accepted friends
export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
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

    return NextResponse.json(
      { success: true, data: friendsList },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể tải danh sách bạn bè.");
  }
}

// POST /api/friends - Send or mutually accept a friend request
export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (isRateLimited(`friends_post_${userId}`, 20, 60_000)) {
      return NextResponse.json(
        { error: "Bạn gửi lời mời quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { receiverId } = body as { receiverId?: unknown };

    if (typeof receiverId !== "string" || !receiverId.trim()) {
      return NextResponse.json(
        { error: "Receiver ID is required" },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (receiverId === userId) {
      return NextResponse.json(
        { error: "Cannot add yourself as a friend" },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const txResult = await prisma.$transaction(async (tx) => {
      const receiverExists = await tx.profile.findUnique({
        where: { id: receiverId },
        select: { id: true },
      });

      if (!receiverExists) {
        return { kind: "not_found" } as const;
      }

      const existingFriendship = await tx.friendship.findFirst({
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
          return {
            kind: "already_friends",
            data: existingFriendship,
          } as const;
        }

        if (existingFriendship.senderId === receiverId && existingFriendship.status === "PENDING") {
          const updatedMany = await tx.friendship.updateMany({
            where: { id: existingFriendship.id, status: "PENDING" },
            data: { status: "ACCEPTED" },
          });
          const updated = await tx.friendship.findUnique({
            where: { id: existingFriendship.id },
          });

          if (updatedMany.count !== 1) {
            return { kind: "already_friends", data: updated ?? existingFriendship } as const;
          }

          const reward = await claimDailyFriendPairXpTx(tx, userId, userId, receiverId);
          return {
            kind: "accepted",
            data: updated,
            xpAwarded: reward.xpAwarded,
            profile: reward.profile,
          } as const;
        }

        return {
          kind: "already_pending",
          data: existingFriendship,
        } as const;
      }

      const newFriendship = await tx.friendship.create({
        data: {
          senderId: userId,
          receiverId,
          status: "PENDING",
        },
      });

      return {
        kind: "created",
        data: newFriendship,
      } as const;
    });

    if (txResult.kind === "not_found") {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (txResult.kind === "already_friends") {
      return NextResponse.json(
        {
          success: true,
          message: "Already friends",
          data: txResult.data,
          xpAwarded: 0,
        },
        { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (txResult.kind === "accepted") {
      if (txResult.xpAwarded > 0) {
        invalidateDashboardCache(userId);
      }
      return NextResponse.json(
        {
          success: true,
          message: "Request accepted",
          data: txResult.data,
          xpAwarded: txResult.xpAwarded,
          profile: txResult.profile,
        },
        { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (txResult.kind === "already_pending") {
      return NextResponse.json(
        {
          success: true,
          message: "Friend request already pending",
          data: txResult.data,
          xpAwarded: 0,
        },
        { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Friend request sent",
        data: txResult.data,
        xpAwarded: 0,
      },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể gửi lời mời kết bạn lúc này.");
  }
}

// DELETE /api/friends - Remove a friend / reject or cancel request
export async function DELETE(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (isRateLimited(`friends_delete_${userId}`, 20, 60_000)) {
      return NextResponse.json(
        { error: "Bạn thao tác quá nhanh. Vui lòng đợi giây lát." },
        { status: 429, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const { searchParams } = new URL(request.url);
    const friendId = searchParams.get("friendId");

    if (!friendId) {
      return NextResponse.json(
        { error: "Friend ID is required" },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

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
        { status: 404, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    await prisma.friendship.delete({
      where: { id: friendship.id },
    });

    return NextResponse.json(
      { success: true, message: "Friendship removed" },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể hủy kết bạn lúc này.");
  }
}