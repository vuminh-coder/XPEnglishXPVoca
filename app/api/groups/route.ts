import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";

// Prepopulate groups if database is empty (called only when group table is empty)
async function ensureDefaultGroups() {
  const count = await prisma.group.count();
  if (count === 0) {
    const adminProfile = await prisma.profile.findFirst();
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
    });

    if (groups.length === 0) {
      await ensureDefaultGroups();
      groups = await prisma.group.findMany({
        select: GROUP_LIST_SELECT,
        orderBy: {
          createdAt: "desc",
        },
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
        // Fallback silently to bounded member preview if relation lookup isn't needed/mocked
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
        accent: g.accent,
        memberCount: g._count?.members ?? g.members.length,
        maxMembers: g.maxMembers,
        joined,
        role,
        membersList: g.members.slice(0, 4).map((m) => {
          const authorName = m.user?.fullName || m.user?.username || "Thành viên";
          const dbAvatar = (m.user as any)?.avatarUrl || (m.user as any)?.imageUrl || (m.user as any)?.avatar;
          const avatarImage = dbAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(authorName)}&background=0059bb&color=fff`;

          return {
            id: m.userId,
            name: authorName,
            avatar: avatarImage,
            avatarEmoji: m.user?.avatarEmoji || "🦉",
          };
        }),
      };
    });

    return NextResponse.json({ success: true, data: formattedGroups });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tải danh sách nhóm học.") },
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

    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      select: { level: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    if (profile.level < 15) {
      return NextResponse.json(
        { error: "Khởi tạo nhóm mới yêu cầu cấp độ 15 trở lên!" },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, description, themeName, accent = "cyan", maxMembers = 50 } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Group name is required" }, { status: 400 });
    }

    const group = await prisma.group.create({
      data: {
        name: name.trim(),
        description: description || "",
        themeName: themeName || "General",
        accent,
        maxMembers: parseInt(maxMembers) || 50,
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
      accent: group.accent,
      memberCount: group.members.length,
      maxMembers: group.maxMembers,
      joined: true,
      role: "ADMIN",
    };

    return NextResponse.json({ success: true, data: formattedGroup });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể tạo nhóm học lúc này.") },
      { status: 500 }
    );
  }
}
