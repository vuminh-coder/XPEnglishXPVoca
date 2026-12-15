import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { getAppStartOfToday } from "@/shared/utils/dateUtils";
import {
  applySocialProfileXpTx,
  buildCommunityErrorResponse,
  COMMENT_XP_REWARD,
  COMMUNITY_NO_STORE_HEADERS,
  MAX_COMMENT_REWARDS_PER_DAY,
  sanitizeSocialText,
} from "@/features/community/utils/communityServerReward";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (isRateLimited(`post_comment_${userId}`, 15, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn đang bình luận quá nhanh. Vui lòng thử lại sau giây lát." },
        { status: 429, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const { id: postId } = await params;
    const body = await request.json().catch(() => ({}));
    const { content } = body as { content?: unknown };

    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json(
        { success: false, error: "Content is required" },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const cleanContent = sanitizeSocialText(content, 1000, false);
    if (!cleanContent) {
      return NextResponse.json(
        { success: false, error: "Nội dung bình luận không hợp lệ." },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const startOfToday = getAppStartOfToday();

    const txResult = await prisma.$transaction(async (tx) => {
      const post = await tx.post.findUnique({
        where: { id: postId },
        select: { id: true },
      });
      if (!post) {
        return { notFound: true } as const;
      }

      const commentsTodayCount =
        typeof (tx.comment as any)?.count === "function"
          ? await tx.comment.count({
              where: {
                userId,
                createdAt: { gte: startOfToday },
              },
            })
          : 0;

      const rewardCandidate = commentsTodayCount < MAX_COMMENT_REWARDS_PER_DAY ? COMMENT_XP_REWARD : 0;

      const comment = await tx.comment.create({
        data: {
          postId,
          userId,
          content: cleanContent,
        },
        select: {
          id: true,
          content: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatarEmoji: true,
              avatarUrl: true,
            },
          },
        },
      });

      const updatedProfile =
        rewardCandidate > 0 ? await applySocialProfileXpTx(tx, userId, rewardCandidate) : null;

      return {
        notFound: false,
        comment,
        xpAwarded: updatedProfile ? rewardCandidate : 0,
        profile: updatedProfile,
      } as const;
    });

    if (txResult.notFound) {
      return NextResponse.json(
        { success: false, error: "Post not found" },
        { status: 404, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (txResult.xpAwarded > 0) {
      invalidateDashboardCache(userId);
    }

    const comment = txResult.comment;
    const commentAuthorName = comment.user.fullName || comment.user.username || "Học viên XP";
    const commentDbAvatar =
      (comment.user as any).avatarUrl || (comment.user as any).imageUrl || (comment.user as any).avatar;
    const commentAvatar =
      commentDbAvatar ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(commentAuthorName)}&background=0059bb&color=fff`;

    const formattedComment = {
      id: comment.id,
      author: commentAuthorName,
      avatarEmoji: comment.user.avatarEmoji || "👤",
      avatar: commentAvatar,
      authorAvatar: commentAvatar,
      content: comment.content,
      timeAgo: "Vừa xong",
    };

    return NextResponse.json(
      {
        success: true,
        data: formattedComment,
        xpAwarded: txResult.xpAwarded,
        profile: txResult.profile,
      },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    console.error("POST /api/posts/[id]/comment error:", error);
    return buildCommunityErrorResponse(error, "Không thể gửi bình luận lúc này.");
  }
}
