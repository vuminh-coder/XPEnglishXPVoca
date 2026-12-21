import { prisma } from "@/infrastructure/database/prisma";

export const MAX_EXPORT_PAYLOAD_BYTES = 3_500_000; // 3.5 MB safe below Vercel 4.5MB limit
const MAX_ROWS_LARGE = 1000;
const MAX_ROWS_MEDIUM = 500;
const MAX_ROWS_SMALL = 250;

export const EXPORT_SECTIONS = [
  "all",
  "profile",
  "study",
  "ai",
  "community",
  "payments",
] as const;

export type ExportSection = (typeof EXPORT_SECTIONS)[number];

export function parseExportSection(raw: string | null | undefined): ExportSection | null {
  if (raw === null || raw === undefined || raw.trim() === "") {
    return "all";
  }
  const normalized = raw.trim().toLowerCase();
  return (EXPORT_SECTIONS as readonly string[]).includes(normalized)
    ? (normalized as ExportSection)
    : null;
}

const BLOCKED_EXPORT_KEYS = new Set([
  "passwordHash",
  "password_hash",
  "passwordResetToken",
  "password_reset_token",
  "passwordResetExpires",
  "password_reset_expires",
  "emailVerificationToken",
  "email_verification_token",
  "emailVerificationExpires",
  "email_verification_expires",
  "passcode",
  "secret",
]);

function safeJsonStringify(value: unknown): string {
  return JSON.stringify(
    value,
    (key, val) => {
      if (BLOCKED_EXPORT_KEYS.has(key)) {
        return undefined;
      }
      if (typeof val === "bigint") {
        return val.toString();
      }
      return val;
    },
    2
  );
}

function applyRowCap<T>(
  rows: T[],
  limit: number,
  sectionLabel: string,
  truncatedSet: Set<string>
): T[] {
  if (rows.length > limit) {
    truncatedSet.add(sectionLabel);
    return rows.slice(0, limit);
  }
  return rows;
}

function sanitizeProfileExport(raw: Record<string, unknown>) {
  return {
    id: raw.id,
    email: raw.email ?? null,
    username: raw.username ?? null,
    fullName: raw.fullName ?? null,
    bio: raw.bio ?? null,
    preferences: raw.preferences ?? null,
    avatarEmoji: raw.avatarEmoji ?? null,
    avatarUrl: raw.avatarUrl ?? null,
    level: raw.level ?? 1,
    totalXp: raw.totalXp ?? 0,
    currentStreak: raw.currentStreak ?? 0,
    longestStreak: raw.longestStreak ?? 0,
    minutesStudied: raw.minutesStudied ?? 0,
    title: raw.title ?? null,
    coins: raw.coins ?? 0,
    streakFreezes: raw.streakFreezes ?? 0,
    role: raw.role ?? "USER",
    isPremium: Boolean(raw.isPremium),
    premiumTier: raw.premiumTier ?? null,
    premiumStartedAt: raw.premiumStartedAt ?? null,
    premiumExpiresAt: raw.premiumExpiresAt ?? null,
    doubleXpUntil: raw.doubleXpUntil ?? null,
    activeAvatarFrame: raw.activeAvatarFrame ?? null,
    activeChatBubble: raw.activeChatBubble ?? null,
    ageConfirmedAt: raw.ageConfirmedAt ?? null,
    emailVerifiedAt: raw.emailVerifiedAt ?? null,
    updatedAt: raw.updatedAt ?? null,
  };
}

export interface ExportBuildResult {
  found: boolean;
  oversized?: boolean;
  section?: ExportSection;
  json?: string;
  byteLength?: number;
  truncated?: boolean;
  truncatedSections?: string[];
  role?: string;
}

export async function buildPersonalDataExport(
  userId: string,
  section: ExportSection = "all"
): Promise<ExportBuildResult> {
  const rawProfile = await prisma.profile.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      username: true,
      fullName: true,
      bio: true,
      preferences: true,
      avatarEmoji: true,
      avatarUrl: true,
      level: true,
      totalXp: true,
      currentStreak: true,
      longestStreak: true,
      minutesStudied: true,
      title: true,
      coins: true,
      streakFreezes: true,
      role: true,
      isPremium: true,
      premiumTier: true,
      premiumStartedAt: true,
      premiumExpiresAt: true,
      doubleXpUntil: true,
      activeAvatarFrame: true,
      activeChatBubble: true,
      ageConfirmedAt: true,
      emailVerifiedAt: true,
      updatedAt: true,
    },
  });

  if (!rawProfile) {
    return { found: false };
  }

  const includeProfile = section === "all" || section === "profile";
  const includeStudy = section === "all" || section === "study";
  const includeAi = section === "all" || section === "ai";
  const includeCommunity = section === "all" || section === "community";
  const includePayments = section === "all" || section === "payments";

  const truncatedSet = new Set<string>();
  const data: Record<string, any> = {};

  if (includeProfile) {
    data.profile = sanitizeProfileExport(rawProfile as unknown as Record<string, unknown>);
  }

  if (includeStudy) {
    const [
      rawVocabularies,
      rawExamAttempts,
      rawGrammarProgress,
      rawStudyPlan,
      rawMatchHistories,
      rawListeningProgresses,
      rawListeningNotes,
      rawDailySkillPractices,
      roadmapProgress,
      rawReadingProgresses,
      rawSavedVideos,
      rawLessonRequests,
      rawSeasonRewardClaims,
    ] = await Promise.all([
      prisma.userVocabulary.findMany({
        where: { userId },
        take: MAX_ROWS_LARGE + 1,
        orderBy: { lastPracticed: "desc" },
        select: {
          id: true,
          vocabId: true,
          proficiency: true,
          isFavorite: true,
          lastPracticed: true,
          nextReview: true,
          interval: true,
          easeFactor: true,
          repetitions: true,
        },
      }),
      prisma.examAttempt.findMany({
        where: { userId },
        take: MAX_ROWS_SMALL + 1,
        orderBy: { startedAt: "desc" },
        select: {
          id: true,
          examId: true,
          startedAt: true,
          completedAt: true,
          totalScore: true,
          maxScore: true,
          percentage: true,
          estimatedBand: true,
          estimatedScore: true,
          timeSpent: true,
          status: true,
          answers: {
            select: {
              id: true,
              questionId: true,
              userAnswer: true,
              isCorrect: true,
              points: true,
              timeSpent: true,
              aiScore: true,
              aiFeedback: true,
            },
          },
        },
      }),
      prisma.grammarProgress.findMany({
        where: { userId },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          topicId: true,
          level: true,
          score: true,
          xpEarned: true,
          createdAt: true,
        },
      }),
      prisma.studyPlan.findUnique({
        where: { userId },
        select: {
          id: true,
          targetExam: true,
          targetScore: true,
          targetDate: true,
          currentLevel: true,
          weeklyHours: true,
          createdAt: true,
          updatedAt: true,
          dailyTasks: {
            take: MAX_ROWS_MEDIUM + 1,
            orderBy: { date: "desc" },
            select: {
              id: true,
              date: true,
              taskType: true,
              description: true,
              isCompleted: true,
              xpClaimed: true,
              xpReward: true,
            },
          },
        },
      }),
      prisma.matchHistory.findMany({
        where: { userId },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          opponent: true,
          userScore: true,
          oppScore: true,
          result: true,
          xpGained: true,
          createdAt: true,
        },
      }),
      prisma.listeningProgress.findMany({
        where: { userId },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { lastPracticedAt: "desc" },
        select: {
          id: true,
          lessonId: true,
          status: true,
          completedSentences: true,
          bookmarkedSentences: true,
          inlineAiScores: true,
          timeSpent: true,
          lastPracticedAt: true,
        },
      }),
      prisma.listeningNote.findMany({
        where: { userId },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          lessonId: true,
          content: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.dailySkillPractice.findMany({
        where: { userId },
        take: MAX_ROWS_LARGE + 1,
        orderBy: { date: "desc" },
        select: {
          id: true,
          skill: true,
          date: true,
          minutes: true,
          xpEarned: true,
          createdAt: true,
        },
      }),
      prisma.roadmapProgress.findUnique({
        where: { userId },
        select: {
          completedStepIds: true,
          stepSessions: true,
          checkpointScores: true,
          updatedAt: true,
        },
      }),
      prisma.readingProgress.findMany({
        where: { userId },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          passageId: true,
          bestScore: true,
          xpClaimed: true,
          completedAt: true,
          updatedAt: true,
        },
      }),
      prisma.userSavedVideo.findMany({
        where: { userId },
        take: MAX_ROWS_SMALL + 1,
        orderBy: { lastPracticedAt: "desc" },
        select: {
          id: true,
          videoId: true,
          youtubeUrl: true,
          title: true,
          authorName: true,
          category: true,
          level: true,
          durationStr: true,
          progressPercent: true,
          lastSubIndex: true,
          isFavorite: true,
          subtitlesJson: true,
          studySetJson: true,
          lastPracticedAt: true,
          createdAt: true,
        },
      }),
      prisma.lessonRequest.findMany({
        where: { userId },
        take: MAX_ROWS_SMALL + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          youtubeUrl: true,
          topicCategory: true,
          notes: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.seasonRewardClaim.findMany({
        where: { userId },
        take: MAX_ROWS_SMALL + 1,
        select: {
          seasonId: true,
          tierId: true,
          coins: true,
          claimedAt: true,
        },
      }),
    ]);

    const normalizedStudyPlan =
      rawStudyPlan && Array.isArray(rawStudyPlan.dailyTasks)
        ? {
            ...rawStudyPlan,
            dailyTasks: applyRowCap(
              rawStudyPlan.dailyTasks,
              MAX_ROWS_MEDIUM,
              "studyProgress.studyPlan.dailyTasks",
              truncatedSet
            ),
          }
        : rawStudyPlan;

    data.studyProgress = {
      vocabularies: applyRowCap(
        rawVocabularies,
        MAX_ROWS_LARGE,
        "studyProgress.vocabularies",
        truncatedSet
      ),
      examAttempts: applyRowCap(
        rawExamAttempts,
        MAX_ROWS_SMALL,
        "studyProgress.examAttempts",
        truncatedSet
      ),
      grammarProgress: applyRowCap(
        rawGrammarProgress,
        MAX_ROWS_MEDIUM,
        "studyProgress.grammarProgress",
        truncatedSet
      ),
      studyPlan: normalizedStudyPlan,
      matchHistories: applyRowCap(
        rawMatchHistories,
        MAX_ROWS_MEDIUM,
        "studyProgress.matchHistories",
        truncatedSet
      ),
      listeningProgresses: applyRowCap(
        rawListeningProgresses,
        MAX_ROWS_MEDIUM,
        "studyProgress.listeningProgresses",
        truncatedSet
      ),
      listeningNotes: applyRowCap(
        rawListeningNotes,
        MAX_ROWS_MEDIUM,
        "studyProgress.listeningNotes",
        truncatedSet
      ),
      dailySkillPractices: applyRowCap(
        rawDailySkillPractices,
        MAX_ROWS_LARGE,
        "studyProgress.dailySkillPractices",
        truncatedSet
      ),
      roadmapProgress,
      readingProgresses: applyRowCap(
        rawReadingProgresses,
        MAX_ROWS_MEDIUM,
        "studyProgress.readingProgresses",
        truncatedSet
      ),
      savedVideos: applyRowCap(
        rawSavedVideos,
        MAX_ROWS_SMALL,
        "studyProgress.savedVideos",
        truncatedSet
      ),
      lessonRequests: applyRowCap(
        rawLessonRequests,
        MAX_ROWS_SMALL,
        "studyProgress.lessonRequests",
        truncatedSet
      ),
      seasonRewardClaims: applyRowCap(
        rawSeasonRewardClaims,
        MAX_ROWS_SMALL,
        "studyProgress.seasonRewardClaims",
        truncatedSet
      ),
    };
  }

  if (includeAi) {
    const rawAiSessions = await prisma.aiPracticeSession.findMany({
      where: { userId },
      take: MAX_ROWS_SMALL + 1,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        mode: true,
        topicId: true,
        personaId: true,
        messages: true,
        overallScore: true,
        grade: true,
        evaluationMetrics: true,
        timeSpentSeconds: true,
        xpEarned: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    data.aiPracticeSessions = applyRowCap(
      rawAiSessions,
      MAX_ROWS_SMALL,
      "aiPracticeSessions",
      truncatedSet
    );
  }

  if (includeCommunity) {
    const [
      rawPosts,
      rawComments,
      rawLikes,
      rawFriendships,
      rawGroupMemberships,
      rawStudyRoomMemberships,
      rawRoomMessages,
    ] = await Promise.all([
      prisma.post.findMany({
        where: { userId },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          content: true,
          vocabTags: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.comment.findMany({
        where: { userId },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          postId: true,
          content: true,
          createdAt: true,
        },
      }),
      prisma.like.findMany({
        where: { userId },
        take: MAX_ROWS_LARGE + 1,
        orderBy: { createdAt: "desc" },
        select: {
          postId: true,
          createdAt: true,
        },
      }),
      prisma.friendship.findMany({
        where: { OR: [{ senderId: userId }, { receiverId: userId }] },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          senderId: true,
          receiverId: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.groupMember.findMany({
        where: { userId },
        take: MAX_ROWS_SMALL + 1,
        select: {
          groupId: true,
          role: true,
          joinedAt: true,
        },
      }),
      prisma.studyRoomMember.findMany({
        where: { userId },
        take: MAX_ROWS_SMALL + 1,
        select: {
          roomId: true,
          status: true,
          joinedAt: true,
        },
      }),
      prisma.roomMessage.findMany({
        where: { userId },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          roomId: true,
          content: true,
          createdAt: true,
        },
      }),
    ]);

    data.community = {
      posts: applyRowCap(rawPosts, MAX_ROWS_MEDIUM, "community.posts", truncatedSet),
      comments: applyRowCap(rawComments, MAX_ROWS_MEDIUM, "community.comments", truncatedSet),
      likes: applyRowCap(rawLikes, MAX_ROWS_LARGE, "community.likes", truncatedSet),
      friendships: applyRowCap(
        rawFriendships,
        MAX_ROWS_MEDIUM,
        "community.friendships",
        truncatedSet
      ),
      groupMemberships: applyRowCap(
        rawGroupMemberships,
        MAX_ROWS_SMALL,
        "community.groupMemberships",
        truncatedSet
      ),
      studyRoomMemberships: applyRowCap(
        rawStudyRoomMemberships,
        MAX_ROWS_SMALL,
        "community.studyRoomMemberships",
        truncatedSet
      ),
      roomMessages: applyRowCap(
        rawRoomMessages,
        MAX_ROWS_MEDIUM,
        "community.roomMessages",
        truncatedSet
      ),
    };
  }

  if (includePayments) {
    const [
      rawPaymentOrders,
      rawSubscriptionOrders,
      rawSubscriptionEntitlements,
      rawPurchaseLogs,
    ] = await Promise.all([
      prisma.paymentOrder.findMany({
        where: { userId },
        take: MAX_ROWS_SMALL + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          planId: true,
          amountVnd: true,
          currency: true,
          durationDaysSnapshot: true,
          isLifetimeSnapshot: true,
          status: true,
          provider: true,
          providerOrderCode: true,
          transferSyntax: true,
          expiresAt: true,
          paidAt: true,
          cancelledAt: true,
          refundedAt: true,
          createdAt: true,
        },
      }),
      prisma.subscriptionOrder.findMany({
        where: { userId },
        take: MAX_ROWS_SMALL + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          planKey: true,
          amount: true,
          currency: true,
          transferSyntax: true,
          status: true,
          paymentMethod: true,
          durationMonths: true,
          createdAt: true,
          activatedAt: true,
          expiresAt: true,
        },
      }),
      prisma.subscriptionEntitlement.findMany({
        where: { userId },
        take: MAX_ROWS_SMALL + 1,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          planId: true,
          startsAt: true,
          endsAt: true,
          isLifetime: true,
          status: true,
          source: true,
          revokedAt: true,
          createdAt: true,
        },
      }),
      prisma.purchaseLog.findMany({
        where: { userId },
        take: MAX_ROWS_MEDIUM + 1,
        orderBy: { purchasedAt: "desc" },
        select: {
          id: true,
          itemId: true,
          cost: true,
          purchasedAt: true,
          isEquipped: true,
        },
      }),
    ]);

    data.payments = {
      paymentOrders: applyRowCap(
        rawPaymentOrders,
        MAX_ROWS_SMALL,
        "payments.paymentOrders",
        truncatedSet
      ),
      subscriptionOrders: applyRowCap(
        rawSubscriptionOrders,
        MAX_ROWS_SMALL,
        "payments.subscriptionOrders",
        truncatedSet
      ),
      subscriptionEntitlements: applyRowCap(
        rawSubscriptionEntitlements,
        MAX_ROWS_SMALL,
        "payments.subscriptionEntitlements",
        truncatedSet
      ),
      purchaseLogs: applyRowCap(
        rawPurchaseLogs,
        MAX_ROWS_MEDIUM,
        "payments.purchaseLogs",
        truncatedSet
      ),
    };
  }

  const buildPayload = () => {
    const truncatedSections = Array.from(truncatedSet);
    const truncated = truncatedSections.length > 0;
    return {
      meta: {
        exportedAt: new Date().toISOString(),
        formatVersion: "1.0",
        userId,
        section,
        availableSections: EXPORT_SECTIONS,
        maxBytesLimit: MAX_EXPORT_PAYLOAD_BYTES,
        truncated,
        truncatedSections,
        notice: truncated
          ? `Một số phần dữ liệu (${truncatedSections.join(", ")}) đã bị rút gọn do vượt giới hạn kích thước (${Math.round(MAX_EXPORT_PAYLOAD_BYTES / (1024 * 1024))}MB) hoặc giới hạn số bản ghi. Bạn có thể tải từng nhóm riêng bằng ?section=profile, ?section=study, ?section=ai, ?section=community hoặc ?section=payments.`
          : null,
      },
      data,
    };
  };

  let payload = buildPayload();
  let serialized = safeJsonStringify(payload);
  let byteLength = Buffer.byteLength(serialized, "utf8");

  if (byteLength > MAX_EXPORT_PAYLOAD_BYTES) {
    const trimSteps: Array<{ label: string; when: () => boolean; apply: () => void }> = [
      {
        label: "aiPracticeSessions",
        when: () => Array.isArray(data.aiPracticeSessions),
        apply: () => {
          data.aiPracticeSessions = data.aiPracticeSessions.map((s: any) => ({
            ...s,
            messages: "[TRUNCATED_FOR_SIZE_LIMIT]",
          }));
        },
      },
      {
        label: "studyProgress.savedVideos",
        when: () => Array.isArray(data.studyProgress?.savedVideos),
        apply: () => {
          data.studyProgress.savedVideos = data.studyProgress.savedVideos.map((v: any) => ({
            ...v,
            subtitlesJson: [],
            studySetJson: null,
          }));
        },
      },
      {
        label: "studyProgress.examAttempts",
        when: () => Array.isArray(data.studyProgress?.examAttempts),
        apply: () => {
          data.studyProgress.examAttempts = data.studyProgress.examAttempts.map((e: any) => ({
            ...e,
            answers: [],
          }));
        },
      },
      {
        label: "community.roomMessages",
        when: () => Array.isArray(data.community?.roomMessages),
        apply: () => {
          data.community.roomMessages = [];
        },
      },
    ];

    for (const step of trimSteps) {
      if (!step.when()) continue;
      step.apply();
      truncatedSet.add(step.label);
      payload = buildPayload();
      serialized = safeJsonStringify(payload);
      byteLength = Buffer.byteLength(serialized, "utf8");
      if (byteLength <= MAX_EXPORT_PAYLOAD_BYTES) {
        break;
      }
    }

    if (byteLength > MAX_EXPORT_PAYLOAD_BYTES) {
      return {
        found: true,
        oversized: true,
        section,
        byteLength,
        truncated: true,
        truncatedSections: Array.from(truncatedSet),
        role: rawProfile.role,
      };
    }
  }

  return {
    found: true,
    oversized: false,
    section,
    json: serialized,
    byteLength,
    truncated: payload.meta.truncated,
    truncatedSections: payload.meta.truncatedSections,
    role: rawProfile.role,
  };
}
