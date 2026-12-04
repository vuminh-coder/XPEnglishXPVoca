import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { calculateLevelAndTitle } from "@/shared/utils/xp";
import { safeApiErrorMessage, sanitizeInput } from "@/infrastructure/security/validation";
import { isRateLimited } from "@/infrastructure/security/rateLimit";

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "15", 10), 50);
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const skip = (page - 1) * limit;
    const tagFilter = searchParams.get("tag");

    // Build filter condition
    const whereCondition = tagFilter ? { vocabTags: { has: tagFilter } } : {};

    // High-speed SELECT query filtering down columns (includes avatarUrl so real photos render)
    const posts = await prisma.post.findMany({
      where: whereCondition,
      select: {
        id: true,
        content: true,
        vocabTags: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            fullName: true,
            username: true,
            avatarEmoji: true,
            avatarUrl: true,
            title: true,
          },
        },
        comments: {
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
          orderBy: {
            createdAt: "asc",
          },
          take: 10,
        },
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    });

    // Batch check likes status for current user if authenticated
    let likedPostIdsSet = new Set<string>();
    if (userId && posts.length > 0) {
      const postIds = posts.map((p) => p.id);
      const userLikes = await prisma.like.findMany({
        where: {
          userId,
          postId: { in: postIds },
        },
        select: { postId: true },
      });
      likedPostIdsSet = new Set(userLikes.map((l) => l.postId));
    }

    // Format output with zero overhead
    const formattedPosts = posts.map((post) => {
      const authorName = post.user.fullName || post.user.username || "Học viên XP";
      const dbAvatar = (post.user as any).avatarUrl || (post.user as any).imageUrl || (post.user as any).avatar;
      const authorAvatar = dbAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=0059bb&color=fff`;

      return {
        id: post.id,
        author: authorName,
        avatarEmoji: post.user.avatarEmoji || "🦉",
        avatar: authorAvatar,
        authorAvatar: authorAvatar,
        meta: new Date(post.createdAt).toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }) + " · " + (post.user.title || "Member"),
        content: post.content,
        vocabTags: post.vocabTags,
        likes: post._count.likes,
        commentsCount: post._count.comments,
        liked: likedPostIdsSet.has(post.id),
        comments: post.comments.map((c) => {
          const commentAuthorName = c.user.fullName || c.user.username || "Học viên XP";
          const commentDbAvatar = (c.user as any).avatarUrl || (c.user as any).imageUrl || (c.user as any).avatar;
          const commentAvatar = commentDbAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(commentAuthorName)}&background=0059bb&color=fff`;

          return {
            id: c.id,
            author: commentAuthorName,
            avatarEmoji: c.user.avatarEmoji || "👤",
            avatar: commentAvatar,
            authorAvatar: commentAvatar,
            content: c.content,
          };
        }),
      };
    });

    return NextResponse.json({
      success: true,
      data: formattedPosts,
      page,
      limit,
      hasMore: posts.length === limit,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải bảng tin cộng đồng.") },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (isRateLimited(`create_post_${userId}`, 5, 10 * 60_000)) {
      return NextResponse.json(
        { error: "Bạn đang đăng bài quá nhanh. Vui lòng đợi ít phút trước khi đăng tiếp." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    const cleanContent = sanitizeInput(content.trim().slice(0, 2000));
    if (!cleanContent) {
      return NextResponse.json({ error: "Nội dung bài viết không hợp lệ." }, { status: 400 });
    }

    // Auto extract #Hashtags from post text
    const hashtagRegex = /#[\wÀ-ỹ]+/g;
    const extractedTags = cleanContent.match(hashtagRegex) || [];
    const uniqueTags: string[] = Array.from(new Set(extractedTags)).slice(0, 10);

    // Cap rewarded posts per day to 3 to prevent post-spam XP farming
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const { post, updatedProfile, xpAwarded } = await prisma.$transaction(async (tx) => {
      const profile = await tx.profile.findUnique({
        where: { id: userId },
        select: { id: true, totalXp: true, level: true },
      });
      if (!profile) throw new Error("Profile not found");

      const postsTodayCount =
        typeof (tx.post as any)?.count === "function"
          ? await tx.post.count({
              where: { userId, createdAt: { gte: startOfToday } },
            })
          : 0;
      const postXpReward = postsTodayCount < 3 ? 20 : 0;

      const post = await tx.post.create({
        data: {
          userId,
          content: cleanContent,
          vocabTags: uniqueTags as any,
        },
        select: {
          id: true,
          content: true,
          vocabTags: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              fullName: true,
              username: true,
              avatarEmoji: true,
              avatarUrl: true,
              title: true,
            },
          },
        },
      });

      if (postXpReward <= 0) {
        return { post, updatedProfile: profile, xpAwarded: 0 };
      }

      // Atomic increment & level recalculation in a single update
      const newTotalXp = profile.totalXp + postXpReward;
      const { level: newLevel, title: newTitle } = calculateLevelAndTitle(
        newTotalXp,
        profile.level
      );
      const updatedProfile = await tx.profile.update({
        where: { id: userId },
        data: { totalXp: newTotalXp, level: newLevel, title: newTitle },
        select: { id: true, totalXp: true, level: true, title: true },
      });

      return { post, updatedProfile, xpAwarded: postXpReward };
    });

    // Invalidate dashboard and analytics cache so new XP is reflected immediately
    invalidateDashboardCache(userId);

    const authorName = post.user?.fullName || post.user?.username || "Học viên XP";
    const dbAvatar = (post.user as any)?.avatarUrl || (post.user as any)?.imageUrl || (post.user as any)?.avatar;
    const authorAvatar = dbAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=0059bb&color=fff`;

    const formattedPost = {
      id: post.id,
      author: authorName,
      avatarEmoji: post.user?.avatarEmoji || "🦉",
      avatar: authorAvatar,
      authorAvatar: authorAvatar,
      meta: "Vừa xong · " + (post.user?.title || "Member"),
      content: post.content,
      vocabTags: post.vocabTags,
      likes: 0,
      commentsCount: 0,
      liked: false,
      comments: [],
      xpAwarded,
      profile: updatedProfile,
    };

    return NextResponse.json({ success: true, data: formattedPost });
  } catch (error: any) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể đăng bài viết lúc này.") },
      { status: 500 }
    );
  }
}
