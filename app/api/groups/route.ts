import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { sanitizeDisplayName } from "@/infrastructure/security/validation";
import {
  buildCommunityErrorResponse,
  COMMUNITY_NO_STORE_HEADERS,
  sanitizeSocialText,
} from "@/features/community/utils/communityServerReward";

export const dynamic = "force-dynamic";

const ALLOWED_ACCENTS = new Set(["cyan", "blue", "amber", "purple", "emerald"]);
const ALLOWED_THEMES = new Set([
  "General",
  "IELTS / TOEIC Prep",
  "IELTS",
  "TOEIC",
  "Technology",
  "Business",
  "Daily Conversations",
  "Giao tiếp & IPA",
  "Từ vựng",
]);

// Prepopulate groups if database is empty (called only when group table is empty)
async function ensureDefaultGroups() {
  const count = await prisma.group.count();
  if (count === 0) {
    const adminProfile =
      (await prisma.profile.findFirst({
        where: { level: { gte: 15 } },
        orderBy: [{ level: "desc" }, { id: "asc" }],
        select: { id: true },
      })) ??
      (await prisma.profile.findFirst({
        orderBy: [{ level: "desc" }, { id: "asc" }],
        select: { id: true },
      }));

    if (adminProfile) {
      const defaultGroups = [
        {
          name: "IELTS Warriors",
          description: "Nhóm luyện từ vựng IELTS band 7.0+",
          themeName: "IELTS / TOEIC Prep",
          accent: "cyan",
          maxMembers: 50,
          createdById: adminProfile.id,
        },
        {
          name: "Tech Vocab Club",
          description: "Học từ vựng công nghệ cho developers",
          themeName: "Technology",
          accent: "blue",
          maxMembers: 30,
          createdById: adminProfile.id,
        },
        {
          name: "Business English Pro",
          description: "Tiếng Anh thương mại cho dân công sở",
          themeName: "Business",
          accent: "amber",
          maxMembers: 50,
          createdById: adminProfile.id,
        },
        {
          name: "Daily English Chat",
          description: "Nói tiếng Anh mỗi ngày, không ngại sai!",
          themeName: "Daily Conversations",
          accent: "purple",
          maxMembers: 100,
          createdById: adminProfile.id,
        },
      ];

      for (const groupData of defaultGroups) {
        await prisma.group.create({
          data: {
            ...groupData,
            members: {
              create: {
                userId: adminProfile.id,
                role: "ADMIN",
              },
            },
          },
        });
      }
    }
  }
}

const GROUP_LIST_SELECT = {
  id: true,
  name: true,
  description: true,
  themeName: true,
  accent: true,
  maxMembers: true,
  _count: {
    select: {
      members: true,
    },
  },
  members: {
    take: 10,
    select: {
      userId: true,
      role: true,
      user: {
        select: {
          id: true,
          fullName: true,
          username: true,
          avatarEmoji: true,
        },
      },
    },
  },
} as const;

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);

    let groups = await prisma.group.findMany({
      select: GROUP_LIST_SELECT,
      orderBy: {
        createdAt: "desc",
      },
      take: 100,
    });

    if (groups.length === 0) {
      await ensureDefaultGroups();
      groups = await prisma.group.findMany({
        select: GROUP_LIST_SELECT,
        orderBy: {
          createdAt: "desc",
        },
        take: 100,
      });
    }

    const userMembershipMap = new Map<string, string>();
    if (userId && groups.length > 0 && typeof prisma.groupMember?.findMany === "function") {
      try {
        const myMemberships = await prisma.groupMember.findMany({
          where: {
            userId,
            groupId: { in: groups.map((g) => g.id) },
          },
          take: 100,
          select: {
            groupId: true,
            role: true,
          },
        });
        if (Array.isArray(myMemberships)) {
          myMemberships.forEach((m) => {
            userMembershipMap.set(m.groupId, m.role);
          });
        }
      } catch {
        // Fallback silently to bounded member preview if relation lookup isn't mocked
      }
    }

    const formattedGroups = groups.map((g) => {
      const previewMember = userId ? g.members.find((m) => m.userId === userId) : undefined;
      const role = userId ? (userMembershipMap.get(g.id) ?? previewMember?.role ?? null) : null;
      const joined = Boolean(userId && (userMembershipMap.has(g.id) || previewMember));

      return {
        id: g.id,
        name: g.name,
        description: g.description,
        themeName: g.themeName,
        tag: g.themeName,
        accent: g.accent,
        memberCount: g._count?.members ?? g.members.length,
        maxMembers: g.maxMembers,
        joined,
        role,
        membersList: g.members.slice(0, 4).map((m) => {
          const authorName = m.user?.fullName || m.user?.username || "Thành viên";
          const dbAvatar =
            (m.user as any)?.avatarUrl || (m.user as any)?.imageUrl || (m.user as any)?.avatar;
          const avatarImage =
            dbAvatar ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=0059bb&color=fff`;

          return {
            id: m.userId,
            name: authorName,
            avatar: avatarImage,
            avatarEmoji: m.user?.avatarEmoji || "🦉",
          };
        }),
      };
    });

    return NextResponse.json(
      { success: true, data: formattedGroups },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể tải danh sách nhóm học.");
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (isRateLimited(`create_group_${userId}`, 5, 10 * 60_000)) {
      return NextResponse.json(
        { error: "Bạn đang tạo nhóm quá nhanh. Vui lòng đợi ít phút trước khi thử lại." },
        { status: 429, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: { level: true },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    if (profile.level < 15) {
      return NextResponse.json(
        { error: "Khởi tạo nhóm mới yêu cầu cấp độ 15 trở lên!" },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const {
      name,
      description,
      themeName = "General",
      accent = "blue",
      maxMembers = 50,
    } = body as {
      name?: unknown;
      description?: unknown;
      themeName?: unknown;
      accent?: unknown;
      maxMembers?: unknown;
    };

    const cleanName =
      typeof name === "string" ? sanitizeDisplayName(sanitizeSocialText(name, 80, false), 80) : "";
    if (cleanName.length < 3) {
      return NextResponse.json(
        { error: "Tên nhóm cần tối thiểu 3 ký tự hợp lệ (tối đa 80 ký tự)." },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const cleanDescription =
      typeof description === "string" ? sanitizeSocialText(description, 400, true) : "";

    const rawAccent = typeof accent === "string" ? accent.trim().toLowerCase() : "blue";
    const safeAccent = ALLOWED_ACCENTS.has(rawAccent) ? rawAccent : "blue";

    const rawTheme = typeof themeName === "string" ? sanitizeDisplayName(themeName, 40) : "General";
    const safeTheme = ALLOWED_THEMES.has(rawTheme) ? rawTheme : "General";

    const parsedMaxMembers =
      typeof maxMembers === "number"
        ? maxMembers
        : typeof maxMembers === "string" && maxMembers.trim()
        ? Number.parseInt(maxMembers, 10)
        : 50;

    if (!Number.isInteger(parsedMaxMembers) || parsedMaxMembers < 2 || parsedMaxMembers > 200) {
      return NextResponse.json(
        { error: "Sĩ số tối đa của nhóm phải nằm trong khoảng 2 đến 200 thành viên." },
        { status: 400, headers: COMMUNITY_NO_STORE_HEADERS }
      );
    }

    const group = await prisma.group.create({
      data: {
        name: cleanName,
        description: cleanDescription,
        themeName: safeTheme,
        accent: safeAccent,
        maxMembers: parsedMaxMembers,
        createdById: userId,
        members: {
          create: {
            userId,
            role: "ADMIN",
          },
        },
      },
      select: {
        id: true,
        name: true,
        description: true,
        themeName: true,
        accent: true,
        maxMembers: true,
        members: {
          select: {
            userId: true,
          },
        },
      },
    });

    const formattedGroup = {
      id: group.id,
      name: group.name,
      description: group.description,
      themeName: group.themeName,
      tag: group.themeName,
      accent: group.accent,
      memberCount: group.members.length,
      maxMembers: group.maxMembers,
      joined: true,
      role: "ADMIN",
    };

    return NextResponse.json(
      { success: true, data: formattedGroup },
      { status: 200, headers: COMMUNITY_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildCommunityErrorResponse(error, "Không thể tạo nhóm học lúc này.");
  }
}
