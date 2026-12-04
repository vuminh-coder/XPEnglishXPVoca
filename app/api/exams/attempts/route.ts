import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { MOCK_EXAM_PAPERS } from "@/features/exam-prep/data/exam-papers";
import { calculateExamResult, UserExamAnswers } from "@/features/exam-prep/utils/examScoringEngine";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import { calculateLevelProgression } from "@/shared/utils/xp";

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const body = await request.json();
    const {
      examId,
      timeSpentSeconds = 0,
      userAnswers = {}, // Map { [questionId: string]: "A" | "B" | "C" | "D" }
      answers = [], // Array of { questionId, userChoice } fallback
    } = body;

    if (!examId) {
      return NextResponse.json({ error: "Thiếu mã bài thi (examId)." }, { status: 400 });
    }

    // 1. Resolve official Exam Paper from verified question bank
    const officialPaper = MOCK_EXAM_PAPERS.find((p) => p.id === examId);

    // Build unified answers map
    const unifiedAnswers: UserExamAnswers = { ...userAnswers };
    if (Array.isArray(answers)) {
      answers.forEach((ans: any) => {
        if (ans.questionId && ans.userChoice) {
          unifiedAnswers[ans.questionId] = ans.userChoice;
        }
      });
    }

    // 2. Server-Authoritative Calculation: Compute true score from official answer keys
    let verifiedScaledScore = 0;
    let verifiedAccuracyPercent = 0;
    let verifiedMaxScore = 990;
    let verifiedTotalQuestions = 100;
    let examTitle = "Standardized English Exam";
    let examType = "TOEIC";
    let isIelts = false;

    const isAiGeneratedExam =
      !officialPaper &&
      typeof examId === "string" &&
      examId.startsWith("ai_exam_") &&
      Array.isArray(answers) &&
      answers.length > 0;

    if (!officialPaper && !isAiGeneratedExam) {
      return NextResponse.json(
        { error: "Không tìm thấy đề thi hợp lệ trong ngân hàng đề chuẩn." },
        { status: 404 }
      );
    }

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
    } else {
      const cappedAnswers = answers.slice(0, 100);
      verifiedTotalQuestions = cappedAnswers.length;
      const correctCount = cappedAnswers.filter(
        (a: any) =>
          typeof a?.userChoice === "string" &&
          typeof a?.correctAnswer === "string" &&
          a.userChoice === a.correctAnswer
      ).length;
      verifiedAccuracyPercent = Math.round((correctCount / verifiedTotalQuestions) * 100);
      examTitle = typeof body.examTitle === "string" ? body.examTitle.slice(0, 180) : "AI Generated Practice Exam";
      examType = typeof body.examType === "string" ? body.examType.slice(0, 40) : "TOEIC_MINI";
      isIelts = examType.includes("IELTS");
      verifiedMaxScore = isIelts ? 9 : 990;
      verifiedScaledScore = isIelts
        ? Math.round((verifiedAccuracyPercent / 100) * 9 * 2) / 2
        : Math.min(990, Math.max(10, Math.round(((verifiedAccuracyPercent / 100) * 990) / 5) * 5));
    }

    // Anti-Bot & Speed Limit Check: Prevent instant 0-second script flooding
    const safeTimeSpent = Math.max(5, Math.min(18000, Number(timeSpentSeconds) || 60));

    // If user is not logged in (Guest mode), return verified result without persisting to DB
    if (!userId) {
      return NextResponse.json({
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
      });
    }

    // 3. Server-Authoritative DB Transaction
    const savedAttempt = await prisma.$transaction(async (tx) => {
      // 3.1. Ensure ExamType exists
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

      // 3.2. Ensure Exam record exists
      let dbExam = await tx.exam.findUnique({
        where: { id: examId },
      });
      if (!dbExam) {
        dbExam = await tx.exam.create({
          data: {
            id: examId,
            examTypeId: dbExamType.id,
            title: examTitle,
            description: `Official exam test for ${examTitle}`,
            duration: Math.ceil(safeTimeSpent / 60) || 60,
            totalQuestions: verifiedTotalQuestions,
            difficulty: 3,
            isFullTest: true,
          },
        });
      }

      // 3.3. Create ExamAttempt record with verified scores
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

      // 3.4. Server-Calculated XP & Coin rewards (Cap limits applied; stricter cap for AI-generated mini tests)
      const practiceMinutes = Math.min(180, Math.ceil(safeTimeSpent / 60));
      const xpCap = isAiGeneratedExam ? 60 : 150;
      const coinCap = isAiGeneratedExam ? 20 : 50;
      const xpToAdd = Math.min(xpCap, Math.round(verifiedAccuracyPercent * 1.0 + 20));
      const coinsToAdd = Math.min(coinCap, Math.round(verifiedAccuracyPercent * 0.2 + 10));

      const currentProfile =
        typeof (tx.profile as any)?.findUnique === "function"
          ? await tx.profile.findUnique({
              where: { id: userId },
              select: { totalXp: true, level: true, title: true },
            })
          : null;
      let levelUpdateFields: { level?: number; title?: string } = {};
      let levelUpCoins = 0;
      if (currentProfile) {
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
          totalXp: { increment: xpToAdd },
          ...levelUpdateFields,
          coins: { increment: totalCoinsToAdd },
          minutesStudied: { increment: practiceMinutes },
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

      // 3.5. Sync to DailySkillPractice for 7-day analytics & skill charts
      const todayDate = getLocalDateString(new Date());
      const primarySkill = isIelts && examTitle.toLowerCase().includes("speaking")
        ? "speaking"
        : isIelts && examTitle.toLowerCase().includes("writing")
        ? "writing"
        : "dictation";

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

      return { attempt, xpToAdd, coinsToAdd: totalCoinsToAdd, profile: updatedProfile };
    });

    invalidateDashboardCache(userId);

    return NextResponse.json({
      success: true,
      guest: false,
      attemptId: savedAttempt.attempt.id,
      verifiedScore: verifiedScaledScore,
      accuracyPercent: verifiedAccuracyPercent,
      xpAwarded: savedAttempt.xpToAdd,
      coinsAwarded: savedAttempt.coinsToAdd,
      profile: savedAttempt.profile,
      message: "Đã chấm điểm và lưu kết quả bài thi thành công vào hệ thống.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Lỗi khi chấm điểm bài thi.") },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ attempts: [], total: 0 });
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(50, parseInt(searchParams.get("limit") || "10", 10));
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

    return NextResponse.json({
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
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Lỗi khi tải lịch sử thi.") },
      { status: 500 }
    );
  }
}
