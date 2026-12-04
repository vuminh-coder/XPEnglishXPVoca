import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage, sanitizeInput } from "@/infrastructure/security/validation";
import { isRateLimited } from "@/infrastructure/security/rateLimit";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (isRateLimited(`post_comment_${userId}`, 15, 60_000)) {
      return NextResponse.json(
        { error: "Bạn đang bình luận quá nhanh. Vui lòng thử lại sau giây lát." },
        { status: 429 }
      );
    }

    const { id: postId } = await params;
    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const cleanContent = sanitizeInput(content.trim().slice(0, 1000));
    if (!cleanContent) {
      return NextResponse.json({ error: "Nội dung bình luận không hợp lệ." }, { status: 400 });
    }

    // Check if post exists with selective projection
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Create comment with selective projection on user (including avatarUrl)
    const comment = await prisma.comment.create({
      data: {
        postId,
        userId,
        content: cleanContent,
      },
      select: {
        id: true,
        content: true,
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

    const commentAuthorName = comment.user.fullName || comment.user.username || "Học viên XP";
    const commentDbAvatar = (comment.user as any).avatarUrl || (comment.user as any).imageUrl || (comment.user as any).avatar;
    const commentAvatar = commentDbAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(commentAuthorName)}&background=0059bb&color=fff`;

    const formattedComment = {
      id: comment.id,
      author: commentAuthorName,
      avatarEmoji: comment.user.avatarEmoji || "👤",
      avatar: commentAvatar,
      authorAvatar: commentAvatar,
      content: comment.content,
    };

    return NextResponse.json({ success: true, data: formattedComment });
  } catch (error: any) {
    console.error("POST /api/posts/[id]/comment error:", error);
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể gửi bình luận lúc này.") },
      { status: 500 }
    );
  }
}
