import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { prisma } from "@/infrastructure/database/prisma";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { invalidateExamServerCaches } from "@/features/exam-prep/utils/examServerCache";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { MOCK_EXAM_PAPERS } from "@/features/exam-prep/data/exam-papers";
import {
  calculateExamResult,
  UserExamAnswers,
} from "@/features/exam-prep/utils/examScoringEngine";
import {
  AI_EXAM_POOL_ID,
  buildExamErrorResponse,
  claimExamDailyRewardsTx,
  EXAM_NO_STORE_HEADERS,
  verifyAiExamSnapshotToken,
} from "@/features/exam-prep/utils/examServerSecurity";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { calculateLevelProgression } from "@/shared/utils/xp";

function resolveExamPrimarySkill(
  paper: (typeof MOCK_EXAM_PAPERS)[number] | undefined,
  examType: string,
  examTitle: string
): "speaking" | "writing" | "reading" | "dictation" {
  const skills = paper?.supportedSkills ?? [];
  if (skills.length === 1) {
    if (skills[0] === "SPEAKING") return "speaking";
    if (skills[0] === "WRITING") return "writing";
    if (skills[0] === "READING") return "reading";
    return "dictation";
  }

  const lowerTitle = examTitle.toLowerCase();
  const lowerType = examType.toLowerCase();
  if (
    lowerType.includes("speaking") &&
    !lowerType.includes("writing") &&
    !lowerType.includes("listening") &&
    !lowerType.includes("reading")
  ) {
    return "speaking";
  }
  if (
    lowerType.includes("writing") &&
    !lowerType.includes("speaking") &&
    !lowerType.includes("listening") &&
    !lowerType.includes("reading")
  ) {
    return "writing";
  }
  if (lowerTitle.includes("reading") && !lowerTitle.includes("listening")) {
    return "reading";
  }
  if (lowerTitle.includes("speaking") && !lowerTitle.includes("listening") && !lowerTitle.includes("writing")) {
    return "speaking";
  }
  if (lowerTitle.includes("writing") && !lowerTitle.includes("listening") && !lowerTitle.includes("speaking")) {
    return "writing";
  }
  return "dictation";
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (userId && isRateLimited(`exam_attempt_submit_${userId}`, 10, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Bạn nộp bài thi quá nhanh. Vui lòng đợi ít giây rồi thử lại." },
        { status: 429, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => ({}));
    const {
      examId,
      aiExamToken,
      timeSpentSeconds = 0,
      userAnswers = {},
      answers = [],
    } = body as {
      examId?: unknown;
      aiExamToken?: unknown;
      timeSpentSeconds?: unknown;
      userAnswers?: Record<string, string | undefined>;
      answers?: Array<{ questionId?: unknown; userChoice?: unknown }>;
    };

    if (!examId || typeof examId !== "string") {
      return NextResponse.json(
        { success: false, error: "Thiếu mã bài thi (examId)." },
        { status: 400, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    // 1. Resolve official paper or server-signed AI exam snapshot
    const officialPaper = MOCK_EXAM_PAPERS.find((p) => p.id === examId);

    const unifiedAnswers: UserExamAnswers = {};
    if (userAnswers && typeof userAnswers === "object" && !Array.isArray(userAnswers)) {
      for (const [qId, choice] of Object.entries(userAnswers)) {
        if (choice === "A" || choice === "B" || choice === "C" || choice === "D") {
          unifiedAnswers[qId] = choice;
        }
      }
    }
    if (Array.isArray(answers)) {
      answers.forEach((ans) => {
        if (
          typeof ans?.questionId === "string" &&
          (ans.userChoice === "A" ||
            ans.userChoice === "B" ||
            ans.userChoice === "C" ||
            ans.userChoice === "D")
        ) {
          unifiedAnswers[ans.questionId] = ans.userChoice;
        }
      });
    }

    const isAiId = examId.startsWith("ai_exam_");
    let verifiedAiPayload: ReturnType<typeof verifyAiExamSnapshotToken> = null;

    if (!officialPaper) {
      if (!isAiId || !userId) {
        return NextResponse.json(
          { success: false, error: "Không tìm thấy đề thi hợp lệ trong ngân hàng đề chuẩn." },
          { status: 404, headers: EXAM_NO_STORE_HEADERS }
        );
      }

      if (typeof (prisma as any)?.ephemeralState?.findUnique === "function") {
        const storedRow = await prisma.ephemeralState
          .findUnique({
            where: { key: `ai_exam_snapshot:${examId}` },
            select: { valueJson: true, expiresAt: true },
          })
          .catch(() => null);
        if (storedRow?.valueJson && storedRow.expiresAt.getTime() > Date.now()) {
          try {
            const parsed = JSON.parse(storedRow.valueJson);
            if (parsed?.userId === userId && parsed?.answerKey) {
              verifiedAiPayload = {
                examId,
                userId,
                title: String(parsed.title || "AI Generated Practice Exam"),
                examType: String(parsed.examType || "TOEIC_MINI"),
                answerKey: parsed.answerKey,
                exp: storedRow.expiresAt.getTime(),
              };
            }
          } catch {}
        }
      }

      if (!verifiedAiPayload) {
        verifiedAiPayload = verifyAiExamSnapshotToken(aiExamToken, examId, userId);
      }

      if (!verifiedAiPayload) {
        return NextResponse.json(
          {
            success: false,
            error: "Chữ ký đề thi AI không hợp lệ hoặc đã hết hạn.",
          },
          { status: 400, headers: EXAM_NO_STORE_HEADERS }
        );
      }
    }

    // 2. Server-Authoritative Scoring
    let verifiedScaledScore = 0;
    let verifiedAccuracyPercent = 0;
    let verifiedMaxScore = 990;
    let verifiedTotalQuestions = 100;
    let verifiedCorrectCount = 0;
    let examTitle = "Standardized English Exam";
    let examType = "TOEIC";
    let isIelts = false;
    const isAiGeneratedExam = Boolean(verifiedAiPayload);

    if (officialPaper) {
      examTitle = officialPaper.title;
      examType = officialPaper.type;
      isIelts = officialPaper.type.includes("IELTS");
      verifiedMaxScore = officialPaper.maxScore;
      verifiedTotalQuestions = officialPaper.questions.length;

      const scoredSummary = calculateExamResult(
        officialPaper,
        unifiedAnswers,
        Math.max(1, Number(timeSpentSeconds) || 1)
      );

      verifiedScaledScore = scoredSummary.scaledScore;
      verifiedAccuracyPercent = scoredSummary.accuracyPercent;
      verifiedCorrectCount = scoredSummary.correctCount;
    } else if (verifiedAiPayload) {
      const answerKeys = Object.entries(verifiedAiPayload.answerKey);
      verifiedTotalQuestions = Math.max(1, answerKeys.length);
      verifiedCorrectCount = answerKeys.filter(
        ([qId, expected]) => unifiedAnswers[qId] === expected
      ).length;
      verifiedAccuracyPercent = Math.round((verifiedCorrectCount / verifiedTotalQuestions) * 100);
      examTitle = verifiedAiPayload.title.slice(0, 180);
      examType = verifiedAiPayload.examType.slice(0, 40);
      isIelts = examType.includes("IELTS");
      verifiedMaxScore = isIelts ? 9 : 990;
      verifiedScaledScore = isIelts
        ? Math.round((verifiedAccuracyPercent / 100) * 9 * 2) / 2
        : Math.min(990, Math.max(10, Math.round(((verifiedAccuracyPercent / 100) * 990) / 5) * 5));
    }

    const safeTimeSpent = Math.max(0, Math.min(18000, Math.round(Number(timeSpentSeconds) || 0)));

    // Guest session: return verified scores without DB persistence
    if (!userId) {
      return NextResponse.json(
        {
          success: true,
          guest: true,
          message: "Đã hoàn thành bài thi ở chế độ Khách. Đăng nhập để lưu kết quả vào hồ sơ.",
          attempt: {
            examId,
            totalScore: verifiedScaledScore,
            maxScore: verifiedMaxScore,
            accuracyPercent: verifiedAccuracyPercent,
            timeSpentSeconds: safeTimeSpent,
          },
        },
        { status: 200, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    // 3. Server-Authoritative DB Transaction
    const persistedCatalogExamId = isAiGeneratedExam ? AI_EXAM_POOL_ID : examId;
    const todayDate = getLocalDateString(new Date());
    const primarySkill = resolveExamPrimarySkill(officialPaper, examType, examTitle);

    const savedAttempt = await prisma.$transaction(async (tx) => {
      const typeName = isIelts ? "IELTS" : "TOEIC";
      let dbExamType = await tx.examType.findFirst({
        where: { name: typeName },
      });
      if (!dbExamType) {
        dbExamType = await tx.examType.create({
          data: {
            name: typeName,
            description: `${typeName} Standardized Examination Bank`,
          },
        });
      }

      let dbExam = await tx.exam.findUnique({
        where: { id: persistedCatalogExamId },
      });
      if (!dbExam) {
        dbExam = await tx.exam.create({
          data: {
            id: persistedCatalogExamId,
            examTypeId: dbExamType.id,
            title: isAiGeneratedExam ? "AI Adaptive Practice Bank" : examTitle,
            description: isAiGeneratedExam
              ? "Auto-generated Gemini AI practice bank attempts"
              : `Official exam test for ${examTitle}`,
            duration: officialPaper?.timeLimitMinutes || 60,
            totalQuestions: verifiedTotalQuestions,
            difficulty: 3,
            isFullTest: !isAiGeneratedExam,
          },
        });
      }

      const attempt = await tx.examAttempt.create({
        data: {
          userId,
          examId: dbExam.id,
          totalScore: verifiedScaledScore,
          maxScore: verifiedMaxScore,
          percentage: verifiedAccuracyPercent,
          estimatedBand: isIelts ? verifiedScaledScore : undefined,
          estimatedScore: !isIelts ? Math.round(verifiedScaledScore) : undefined,
          timeSpent: safeTimeSpent,
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });

      const practiceMinutes = safeTimeSpent >= 15 ? Math.min(180, Math.ceil(safeTimeSpent / 60)) : 0;
      const { xpToAdd, coinsToAdd } = await claimExamDailyRewardsTx(tx, {
        userId,
        examId,
        todayStr: todayDate,
        accuracyPercent: verifiedAccuracyPercent,
        hasVerifiedCorrect: verifiedCorrectCount > 0,
        timeSpentSeconds: safeTimeSpent,
        isAiExam: isAiGeneratedExam,
      });

      const currentProfile =
        typeof (tx.profile as any)?.findUnique === "function"
          ? await tx.profile.findUnique({
              where: { id: userId },
              select: { totalXp: true, level: true, title: true },
            })
          : null;

      let levelUpdateFields: { level?: number; title?: string } = {};
      let levelUpCoins = 0;
      if (currentProfile && xpToAdd > 0) {
        const nextTotalXp = (currentProfile.totalXp || 0) + xpToAdd;
        const prog = calculateLevelProgression(
          nextTotalXp,
          currentProfile.level || 1,
          currentProfile.title
        );
        levelUpdateFields = { level: prog.level, title: prog.title };
        levelUpCoins = prog.levelUpCoins;
      }
      const totalCoinsToAdd = coinsToAdd + levelUpCoins;

      const updatedProfile = await tx.profile.update({
        where: { id: userId },
        data: {
          ...(xpToAdd > 0 ? { totalXp: { increment: xpToAdd } } : {}),
          ...levelUpdateFields,
          ...(totalCoinsToAdd > 0 ? { coins: { increment: totalCoinsToAdd } } : {}),
          ...(practiceMinutes > 0 ? { minutesStudied: { increment: practiceMinutes } } : {}),
        },
        select: {
          id: true,
          totalXp: true,
          level: true,
          title: true,
          coins: true,
          minutesStudied: true,
        },
      });

      if (practiceMinutes > 0 || xpToAdd > 0) {
        await tx.dailySkillPractice.upsert({
          where: {
            userId_skill_date: {
              userId,
              skill: primarySkill,
              date: todayDate,
            },
          },
          update: {
            minutes: { increment: practiceMinutes },
            xpEarned: { increment: xpToAdd },
          },
          create: {
            userId,
            skill: primarySkill,
            date: todayDate,
            minutes: practiceMinutes,
            xpEarned: xpToAdd,
          },
        });
      }

      return { attempt, xpToAdd, coinsToAdd: totalCoinsToAdd, profile: updatedProfile };
    });

    invalidateDashboardCache(userId);
    invalidateExamServerCaches(userId);

    return NextResponse.json(
      {
        success: true,
        guest: false,
        attemptId: savedAttempt.attempt.id,
        verifiedScore: verifiedScaledScore,
        accuracyPercent: verifiedAccuracyPercent,
        xpAwarded: savedAttempt.xpToAdd,
        coinsAwarded: savedAttempt.coinsToAdd,
        profile: savedAttempt.profile,
        message: "Đã chấm điểm và lưu kết quả bài thi thành công vào hệ thống.",
      },
      { status: 200, headers: EXAM_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildExamErrorResponse(error, "Lỗi khi chấm điểm bài thi.");
  }
}

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json(
        { success: true, attempts: [], total: 0 },
        { status: 200, headers: EXAM_NO_STORE_HEADERS }
      );
    }

    const { searchParams } = new URL(request.url);
    const parsedLimit = Number.parseInt(searchParams.get("limit") || "10", 10);
    const limit = Number.isFinite(parsedLimit) ? Math.max(1, Math.min(50, parsedLimit)) : 10;
    const examIdFilter = searchParams.get("examId")?.trim();

    const attempts = await prisma.examAttempt.findMany({
      where: examIdFilter ? { userId, examId: examIdFilter } : { userId },
      orderBy: { startedAt: "desc" },
      take: limit,
      select: {
        id: true,
        examId: true,
        totalScore: true,
        maxScore: true,
        percentage: true,
        estimatedBand: true,
        estimatedScore: true,
        timeSpent: true,
        status: true,
        startedAt: true,
        completedAt: true,
        exam: {
          select: {
            id: true,
            title: true,
            totalQuestions: true,
            examType: { select: { name: true } },
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        attempts: attempts.map((att) => ({
          id: att.id,
          examId: att.examId,
          examTitle: att.exam?.title || "Bài Thi Chuẩn",
          examType: att.exam?.examType?.name || "TOEIC",
          totalScore: att.totalScore,
          maxScore: att.maxScore,
          percentage: att.percentage,
          estimatedBand: att.estimatedBand,
          estimatedScore: att.estimatedScore,
          timeSpent: att.timeSpent,
          status: att.status,
          completedAt: att.completedAt || att.startedAt,
        })),
        total: attempts.length,
      },
      { status: 200, headers: EXAM_NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    return buildExamErrorResponse(error, "Lỗi khi tải lịch sử thi.");
  }
}
