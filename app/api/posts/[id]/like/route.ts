import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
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

    if (isRateLimited(`post_like_${userId}`, 40, 60_000)) {
      return NextResponse.json(
        { error: "Bạn thao tác thích bài viết quá nhanh. Vui lòng thử lại sau giây lát." },
        { status: 429, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const { id: postId } = await params;

    // Check if the post exists with selective projection
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return NextResponse.json(
        { error: "Post not found" },
        { status: 404, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    // Toggle like with selective projection
    const existingLike = await prisma.like.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
      select: { postId: true },
    });

    let liked = false;
    if (existingLike) {
      await prisma.like.delete({
        where: {
          postId_userId: {
            postId,
            userId,
          },
        },
      });
      liked = false;
    } else {
      await prisma.like.create({
        data: {
          postId,
          userId,
        },
      });
      liked = true;
    }

    // Count new likes
    const likesCount = await prisma.like.count({
      where: { postId },
    });

    return NextResponse.json(
      { success: true, data: { liked, likesCount } },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: any) {
    // Gracefully handle double-click race condition (P2002 unique constraint on like)
    if (error?.code === "P2002") {
      const { id: postId } = await params;
      const likesCount = await prisma.like.count({ where: { postId } }).catch(() => 0);
      return NextResponse.json(
        { success: true, data: { liked: true, likesCount } },
        { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }
    return buildCommunityErrorResponse(error, "Không thể tương tác bài viết lúc này.");
  }
}
