import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { extractYouTubeVideoId } from "@/features/listening/services/videoIngestionService";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import { sanitizeInput } from "@/infrastructure/security/validation";
import { findVideoLessonByKey } from "@/features/listening/data/curatedVideoCatalog";

function getCanonicalVideoKey(url: string): string {
  return extractYouTubeVideoId(url) || url;
}

export async function POST(req: NextRequest) {
  try {
    const authenticatedUserId = await getAuthenticatedUserId(req);
    if (!authenticatedUserId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Vui lòng đăng nhập để gửi yêu cầu bài học." },
        { status: 401 }
      );
    }

    if (await isDistributedRateLimited(`video_request_post_${authenticatedUserId}`, 10, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn thao tác gửi yêu cầu quá nhanh. Vui lòng thử lại sau." },
        { status: 429 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Dữ liệu JSON không hợp lệ" },
        { status: 400 }
      );
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: "Dữ liệu yêu cầu không hợp lệ" },
        { status: 400 }
      );
    }

    const { youtubeUrl, topicCategory, notes } = body as {
      youtubeUrl?: string;
      topicCategory?: string;
      notes?: string;
    };

    if (typeof youtubeUrl !== "string" || !youtubeUrl.trim()) {
      return NextResponse.json(
        { success: false, error: "Vui lòng nhập đường dẫn YouTube hợp lệ" },
        { status: 400 }
      );
    }

    const videoId = extractYouTubeVideoId(youtubeUrl);
    if (!videoId) {
      return NextResponse.json(
        { success: false, error: "Không tìm thấy mã video YouTube từ đường dẫn đã nhập" },
        { status: 400 }
      );
    }

    // Check if video already exists in DB or curated mock catalog
    const existingLesson =
      (await prisma.videoLesson.findFirst({
        where: { externalId: videoId },
        select: { id: true, title: true, slug: true },
      })) ??
      (() => {
        const mock = findVideoLessonByKey(videoId);
        return mock ? { id: mock.id, title: mock.title, slug: mock.slug } : null;
      })();

    if (existingLesson) {
      return NextResponse.json({
        success: true,
        alreadyExists: true,
        message: "Video này đã có sẵn trong kho bài học!",
        lesson: existingLesson,
      });
    }

    const canonicalYoutubeUrl = `https://www.youtube.com/watch?v=${videoId}`;

    // Check recent pending request for this video
    const recentRequest = await prisma.lessonRequest.findFirst({
      where: {
        youtubeUrl: { contains: videoId },
        status: { in: ["PENDING", "PROCESSING"] },
      },
      select: {
        id: true,
        youtubeUrl: true,
        topicCategory: true,
        status: true,
        createdAt: true,
        userId: true,
      },
    });

    const existingProfile = await prisma.profile.findUnique({
      where: { id: authenticatedUserId },
      select: { id: true },
    });

    if (recentRequest) {
      // Allow distinct authenticated profiled users to contribute a community vote row
      if (existingProfile && recentRequest.userId !== existingProfile.id) {
        const existingUserVote = await prisma.lessonRequest.findFirst({
          where: {
            youtubeUrl: { contains: videoId },
            userId: existingProfile.id,
            status: { in: ["PENDING", "PROCESSING"] },
          },
          select: { id: true },
        });
        if (!existingUserVote) {
          await prisma.lessonRequest.create({
            data: {
              youtubeUrl: canonicalYoutubeUrl,
              topicCategory:
                (typeof topicCategory === "string" ? topicCategory.trim().slice(0, 80) : "") ||
                recentRequest.topicCategory ||
                "Chung",
              notes:
                typeof notes === "string" && notes.trim()
                  ? sanitizeInput(notes.trim().slice(0, 500))
                  : null,
              userId: existingProfile.id,
              status: "PENDING",
            },
          });
        }
      }

      const rawCount = await prisma.lessonRequest.count({
        where: { youtubeUrl: { contains: videoId } },
      });
      const votesCount = Math.max(1, Number(rawCount) || 1);
      const publicRecentRequest = {
        id: recentRequest.id,
        youtubeUrl: recentRequest.youtubeUrl,
        topicCategory: recentRequest.topicCategory,
        status: recentRequest.status,
        createdAt: recentRequest.createdAt,
      };

      return NextResponse.json({
        success: true,
        alreadyRequested: true,
        message: "Video này đã có người gửi yêu cầu và đang được hệ thống xử lý!",
        votesCount,
        hasVoted: true,
        request: {
          ...publicRecentRequest,
          votesCount,
          hasVoted: true,
        },
      });
    }

    const created = await prisma.lessonRequest.create({
      data: {
        youtubeUrl: canonicalYoutubeUrl,
        topicCategory:
          (typeof topicCategory === "string" ? topicCategory.trim().slice(0, 80) : "") || "Chung",
        notes:
          typeof notes === "string" && notes.trim()
            ? sanitizeInput(notes.trim().slice(0, 500))
            : null,
        // Always derive userId from verified JWT session (null only if profile row absent)
        userId: existingProfile?.id ?? null,
        status: "PENDING",
      },
      select: {
        id: true,
        youtubeUrl: true,
        topicCategory: true,
        notes: true,
        status: true,
        createdAt: true,
      },
    });

    const rawCount = await prisma.lessonRequest.count({
      where: { youtubeUrl: { contains: videoId } },
    });
    const votesCount = Math.max(1, Number(rawCount) || 1);

    return NextResponse.json({
      success: true,
      message: "Gửi yêu cầu bài học thành công! Hệ thống sẽ xử lý và thông báo khi hoàn tất.",
      votesCount,
      hasVoted: true,
      request: {
        ...created,
        votesCount,
        hasVoted: true,
      },
    });
  } catch (error: any) {
    console.error("[API video-catalog/request-lesson] Error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Lỗi máy chủ khi gửi yêu cầu bài học" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const authenticatedUserId = await getAuthenticatedUserId(req);
    if (!authenticatedUserId) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (await isDistributedRateLimited(`video_request_get_${authenticatedUserId}`, 30, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn truy vấn quá nhanh. Vui lòng thử lại sau." },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10) || 20));

    const where: any = {};
    if (status) where.status = status.toUpperCase();

    // Only expose anonymized community queue fields (never leak user emails, usernames, or private IDs)
    const requests = await prisma.lessonRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        id: true,
        youtubeUrl: true,
        topicCategory: true,
        notes: true,
        status: true,
        createdAt: true,
        userId: true,
      },
    });

    const voteMap = new Map<string, number>();
    try {
      const groupedCounts = await prisma.lessonRequest.groupBy({
        by: ["youtubeUrl"],
        ...(where.status ? { where } : {}),
        _count: { _all: true },
        orderBy: { _count: { youtubeUrl: "desc" } },
        take: 200,
      });
      for (const row of groupedCounts) {
        const key = getCanonicalVideoKey(row.youtubeUrl);
        const cnt = Number(row._count?._all ?? 0);
        if (Number.isFinite(cnt) && cnt > 0) {
          voteMap.set(key, (voteMap.get(key) ?? 0) + cnt);
        }
      }
    } catch {
      for (const row of requests) {
        const key = getCanonicalVideoKey(row.youtubeUrl);
        voteMap.set(key, (voteMap.get(key) ?? 0) + 1);
      }
    }

    const dedupMap = new Map<string, any>();
    for (const { userId: ownerId, ...rest } of requests) {
      const key = getCanonicalVideoKey(rest.youtubeUrl);
      const isMine = ownerId === authenticatedUserId;
      const existing = dedupMap.get(key);
      if (existing) {
        if (isMine) {
          existing.isMine = true;
          existing.hasVoted = true;
        }
      } else {
        const mappedCount = voteMap.get(key);
        const votesCount = Math.max(
          1,
          typeof mappedCount === "number" && Number.isFinite(mappedCount) ? mappedCount : 1
        );
        dedupMap.set(key, {
          ...rest,
          isMine,
          hasVoted: isMine,
          votesCount,
        });
      }
    }

    const sanitizedRequests = Array.from(dedupMap.values());

    return NextResponse.json({
      success: true,
      requests: sanitizedRequests,
      count: sanitizedRequests.length,
    });
  } catch (error: any) {
    console.error("[API video-catalog/request-lesson GET] Error:", error);
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { success: false, error: DB_UNAVAILABLE_MESSAGE },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Lỗi máy chủ khi lấy danh sách yêu cầu" },
      { status: 500 }
    );
  }
}
