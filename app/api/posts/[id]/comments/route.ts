import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import {
  buildCommunityErrorResponse,
  COMMUNITY_NO_STORE_HEADERS,
} from "@/features/community/utils/communityServerReward";

export { POST } from "../comment/route";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const { searchParams } = new URL(request.url);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "10", 10) || 10, 1), 30);
    const rawSkip = searchParams.get("skip");
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10) || 1, 1);
    const skip =
      rawSkip !== null ? Math.max(parseInt(rawSkip, 10) || 0, 0) : (page - 1) * limit;

    const postExists = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!postExists) {
      return NextResponse.json(
        { success: false, error: "Post not found" },
        { status: 404, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: "asc" },
      skip,
      take: limit,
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

    const formattedComments = comments.map((c) => {
      const commentAuthorName = c.user.fullName || c.user.username || "Học viên XP";
      const commentDbAvatar =
        (c.user as any).avatarUrl || (c.user as any).imageUrl || (c.user as any).avatar;
      const commentAvatar =
        commentDbAvatar ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(commentAuthorName)}&background=0059bb&color=fff`;

      return {
        id: c.id,
        author: commentAuthorName,
        avatarEmoji: c.user.avatarEmoji || "👤",
        avatar: commentAvatar,
        authorAvatar: commentAvatar,
        content: c.content,
        createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : undefined,
      };
    });

    return NextResponse.json(
      {
        success: true,
        data: formattedComments,
        skip,
        limit,
        hasMore: comments.length === limit,
      },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể tải thêm bình luận lúc này.");
  }
}
