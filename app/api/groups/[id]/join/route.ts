import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { memoryCache } from "@/infrastructure/cache/memoryCache";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import {
  buildCommunityErrorResponse,
  COMMUNITY_NO_STORE_HEADERS,
} from "@/features/community/utils/communityServerReward";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (isRateLimited(`group_join_${userId}`, 20, 60_000)) {
      return NextResponse.json(
        { error: "Bạn thao tác tham gia/rời nhóm quá nhanh. Vui lòng thử lại sau giây lát." },
        { status: 429, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const { id: groupId } = await params;

    const txResult = await prisma.$transaction(async (tx) => {
      // Check if group exists with selective count projection (no member rows in memory)
      const group = await tx.group.findUnique({
        where: { id: groupId },
        select: {
          id: true,
          maxMembers: true,
          _count: {
            select: { members: true },
          },
        },
      });

      if (!group) {
        return { kind: "not_found" } as const;
      }

      const existingMember = await tx.groupMember.findUnique({
        where: {
          groupId_userId: {
            groupId,
            userId,
          },
        },
        select: { groupId: true },
      });

      let joined = false;
      if (existingMember) {
        await tx.groupMember.delete({
          where: {
            groupId_userId: {
              groupId,
              userId,
            },
          },
        });
        joined = false;
      } else {
        if (group._count.members >= group.maxMembers) {
          return { kind: "full" } as const;
        }

        try {
          await tx.groupMember.create({
            data: {
              groupId,
              userId,
              role: "MEMBER",
            },
          });
          joined = true;
        } catch (createErr: unknown) {
          if ((createErr as { code?: unknown })?.code === "P2002") {
            joined = true;
          } else {
            throw createErr;
          }
        }
      }

      const memberCount = await tx.groupMember.count({
        where: { groupId },
      });

      return { kind: "ok", joined, memberCount } as const;
    });

    if (txResult.kind === "not_found") {
      return NextResponse.json(
        { error: "Group not found" },
        { status: 404, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (txResult.kind === "full") {
      return NextResponse.json(
        { error: "Nhóm đã đạt số lượng thành viên tối đa!" },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    memoryCache.invalidatePattern(`group_stats:${groupId}:`);

    return NextResponse.json(
      {
        success: true,
        data: {
          joined: txResult.joined,
          memberCount: txResult.memberCount,
        },
      },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể cập nhật tham gia nhóm lúc này.");
  }
}
