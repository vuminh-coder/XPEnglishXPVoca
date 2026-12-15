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

// GET /api/friends/requests - Get incoming and outgoing pending friend requests
export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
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

    return NextResponse.json(
      {
        success: true,
        data: {
          incoming: formattedIncoming,
          outgoing: formattedOutgoing,
        },
      },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể tải danh sách lời mời kết bạn.");
  }
}

// POST /api/friends/requests - Accept or Decline a pending request
export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (isRateLimited(`friend_requests_${userId}`, 30, 60_000)) {
      return NextResponse.json(
        { error: "Bạn thao tác quá nhanh. Vui lòng thử lại sau giây lát." },
        { status: 429, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { requestId, action } = body as { requestId?: unknown; action?: unknown };

    if (typeof requestId !== "string" || !requestId.trim() || typeof action !== "string") {
      return NextResponse.json(
        { error: "Request ID and action are required" },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (action !== "ACCEPT" && action !== "DECLINE") {
      return NextResponse.json(
        { error: "Invalid action. Must be ACCEPT or DECLINE" },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const txResult = await prisma.$transaction(async (tx) => {
      const friendship = await tx.friendship.findUnique({
        where: { id: requestId },
        select: { id: true, senderId: true, receiverId: true, status: true },
      });

      if (!friendship) {
        return { kind: "not_found" } as const;
      }

      if (friendship.receiverId !== userId) {
        return { kind: "forbidden" } as const;
      }

      if (action === "DECLINE") {
        await tx.friendship.delete({
          where: { id: requestId },
        });
        return { kind: "declined" } as const;
      }

      if (friendship.status !== "PENDING") {
        return { kind: "already_accepted", data: friendship } as const;
      }

      const updatedMany = await tx.friendship.updateMany({
        where: { id: requestId, receiverId: userId, status: "PENDING" },
        data: { status: "ACCEPTED" },
      });

      const updated = await tx.friendship.findUnique({
        where: { id: requestId },
      });

      if (updatedMany.count !== 1) {
        return { kind: "already_accepted", data: updated ?? friendship } as const;
      }

      const reward = await claimDailyFriendPairXpTx(
        tx,
        userId,
        friendship.senderId,
        friendship.receiverId
      );

      return {
        kind: "accepted",
        data: updated,
        xpAwarded: reward.xpAwarded,
        profile: reward.profile,
      } as const;
    });

    if (txResult.kind === "not_found") {
      return NextResponse.json(
        { error: "Friend request not found" },
        { status: 404, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (txResult.kind === "forbidden") {
      return NextResponse.json(
        { error: "Unauthorized to process this request" },
        { status: 403, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (txResult.kind === "declined") {
      return NextResponse.json(
        { success: true, message: "Request declined", xpAwarded: 0 },
        { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (txResult.kind === "already_accepted") {
      return NextResponse.json(
        {
          success: true,
          message: "Request already accepted",
          data: txResult.data,
          xpAwarded: 0,
        },
        { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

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
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể xử lý lời mời kết bạn lúc này.");
  }
}