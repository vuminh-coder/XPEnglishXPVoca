import { NextResponse } from "next/server";
import {
  prisma,
  safeDbExecute,
  withPrismaRetry,
  isDatabaseUnavailableError,
  resolveApiErrorStatus,
} from "@/infrastructure/database/prisma";
import { DB_UNAVAILABLE_MESSAGE } from "@/infrastructure/database/dbErrors";
import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { invalidateDashboardCache } from "@/infrastructure/cache/dashboardCache";
import { isRateLimited } from "@/infrastructure/security/rateLimit";
import { getTrustedClientIp, safeApiErrorMessage } from "@/infrastructure/security/validation";
import { calculateLevelProgression } from "@/shared/utils/xp";
import { getLocalDateString } from "@/shared/utils/dateUtils";
import {
  consumeDailyCounterQuota,
  MAX_DAILY_AI_SESSION_XP,
} from "@/infrastructure/security/telemetryGuard";
import {
  AI_CONVERSATION_MIN_GENUINE_TURNS,
  AI_CONVERSATION_MIN_SECONDS,
  AI_CONVERSATION_SERVER_QUOTA_MESSAGE,
  MAX_AI_CONVERSATION_SESSION_XP,
} from "@/shared/constants/aiConversationXp";
import { getConversationFirstGenuineTurnMs } from "@/infrastructure/security/aiSessionTimer";
import {
  countSubstantiveConversationTurns,
  deriveCompletedGoalIdsForTopic,
  evaluateConversationSession,
  getConversationTopic,
} from "@/features/ai/conversation/utils/evaluation";
import type { Topic } from "@/features/ai/conversation/types";

export const dynamic = "force-dynamic";

export interface AiSessionPayload {
  sessionId?: string;
  mode: "tutor" | "conversation" | "writing";
  topicId?: string;
  personaId?: string;
  messages: Array<{
    id: string;
    role: "ai" | "user";
    text: string;
    vietnameseTranslation?: string;
    grammarCorrection?: any;
    betterPhrasing?: string;
    pronunciationScore?: number;
    pronunciationFeedback?: any;
    suggestedWords?: any;
    suggestedPhrases?: any;
    timestamp?: number;
  }>;
  overallScore?: number;
  grade?: string; // "S" | "A" | "B" | "C"
  evaluationMetrics?: any;
  timeSpentSeconds: number;
  xpEarned: number;
  status: "COMPLETED" | "IN_PROGRESS" | "ARCHIVED";
  createdAt?: string;
  updatedAt?: string;
}

// In-memory fallback cache per user when offline/local
const sessionMemoryStore: Record<string, AiSessionPayload[]> = {};

let isTableInitialized = false;

/**
 * Ensures ai_practice_sessions table exists in Neon PostgreSQL without relying on prisma generate
 */
async function ensureAiSessionsTable() {
  if (isTableInitialized) return;
  try {
    const result = await safeDbExecute(async () => {
      // 1. Create table statement (single command)
      await (prisma as any).$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS ai_practice_sessions (
          id VARCHAR(100) PRIMARY KEY,
          user_id VARCHAR(255) NOT NULL,
          mode VARCHAR(50) NOT NULL,
          topic_id VARCHAR(100),
          persona_id VARCHAR(100),
          messages JSONB NOT NULL DEFAULT '[]'::jsonb,
          overall_score REAL,
          grade VARCHAR(10),
          evaluation_metrics JSONB,
          time_spent_seconds INT NOT NULL DEFAULT 0,
          xp_earned INT NOT NULL DEFAULT 0,
          status VARCHAR(20) NOT NULL DEFAULT 'IN_PROGRESS',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      // 2. Ensure server-side first genuine turn column exists for duration checks
      await (prisma as any).$executeRawUnsafe(`
        ALTER TABLE ai_practice_sessions ADD COLUMN IF NOT EXISTS first_genuine_turn_at TIMESTAMPTZ
      `).catch(() => {});

      // 3. Create indexes individually
      await (prisma as any).$executeRawUnsafe(`
        CREATE INDEX IF NOT EXISTS idx_ai_sessions_user_mode_status ON ai_practice_sessions(user_id, mode, status)
      `).catch(() => {});

      await (prisma as any).$executeRawUnsafe(`
        CREATE INDEX IF NOT EXISTS idx_ai_sessions_user_updated ON ai_practice_sessions(user_id, updated_at DESC)
      `).catch(() => {});

      return true; // Signal success
    }, "Create ai_practice_sessions table");

    // BUG #6 FIX: Only mark initialized if safeDbExecute actually succeeded (not null)
    if (result !== null) {
      isTableInitialized = true;
    }
  } catch (e) {
    console.warn("[AiSessions] DB table init notice:", e);
  }
}

export async function GET(request: Request) {
  try {
    await ensureAiSessionsTable();

    const clientIp = getTrustedClientIp(request);
    if (isRateLimited(`ai_sessions_${clientIp}`, 30, 60 * 1000)) {
      return NextResponse.json({ error: "Too many requests." }, { status: 429 });
    }

    const { searchParams } = new URL(request.url);
    const mode = searchParams.get("mode") || "all";
    const includeLegacyTutor = searchParams.get("includeLegacyTutor") === "true";
    const statusQuery = searchParams.get("status") || "all";
    const authUserId = await getAuthenticatedUserId(request);

    // Guests must never read a shared bucket: return empty (client keeps guest state locally)
    if (!authUserId) {
      return NextResponse.json({ success: true, sessions: [], activeSession: null });
    }
    const userId = authUserId;

    // 0. Lookup single session by ID
    const singleSessionId = searchParams.get("sessionId");
    if (singleSessionId) {
      try {
        const rows: any[] = await withPrismaRetry(() =>
          (prisma as any).$queryRawUnsafe(
            `SELECT id, user_id, mode, topic_id, persona_id, messages, overall_score, 
                    grade, evaluation_metrics, time_spent_seconds, xp_earned, status, 
                    created_at, updated_at 
             FROM ai_practice_sessions 
             WHERE user_id = $1 AND id = $2 LIMIT 1`,
            userId,
            singleSessionId
          )
        );

        if (rows && rows.length > 0) {
          const r = rows[0];
          return NextResponse.json({
            success: true,
            session: {
              sessionId: r.id,
              mode: r.mode,
              topicId: r.topic_id,
              personaId: r.persona_id,
              messages: typeof r.messages === "string" ? JSON.parse(r.messages) : r.messages || [],
              overallScore: r.overall_score,
              grade: r.grade,
              evaluationMetrics: typeof r.evaluation_metrics === "string" ? JSON.parse(r.evaluation_metrics) : r.evaluation_metrics,
              timeSpentSeconds: r.time_spent_seconds || 0,
              xpEarned: r.xp_earned || 0,
              status: r.status,
              createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined,
              updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
            },
          });
        }
      } catch (err) {
        console.warn("[AiSessions] DB single session read notice:", err);
      }
    }

    // 1. If looking for active session (IN_PROGRESS) to hydrate on page reload
    if (statusQuery === "active" || statusQuery === "IN_PROGRESS") {
      let activeSession: AiSessionPayload | null = null;

      // Try database lookup first (BUG #10 FIX: wrap in withPrismaRetry for auto-reconnect)
      try {
        const rows: any[] = await withPrismaRetry(() =>
          (prisma as any).$queryRawUnsafe(
            `SELECT id, user_id, mode, topic_id, persona_id, messages, overall_score, 
                    grade, evaluation_metrics, time_spent_seconds, xp_earned, status, 
                    created_at, updated_at 
             FROM ai_practice_sessions 
             WHERE user_id = $1 AND mode = $2 AND status = 'IN_PROGRESS' 
             ORDER BY updated_at DESC LIMIT 1`,
            userId,
            mode
          )
        );

        if (rows && rows.length > 0) {
          const r = rows[0];
          activeSession = {
            sessionId: r.id,
            mode: r.mode,
            topicId: r.topic_id,
            personaId: r.persona_id,
            messages: typeof r.messages === "string" ? JSON.parse(r.messages) : r.messages || [],
            overallScore: r.overall_score,
            grade: r.grade,
            evaluationMetrics: typeof r.evaluation_metrics === "string" ? JSON.parse(r.evaluation_metrics) : r.evaluation_metrics,
            timeSpentSeconds: r.time_spent_seconds || 0,
            xpEarned: r.xp_earned || 0,
            status: r.status,
            createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined,
            updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
          };
        }
      } catch (dbErr) {
        console.warn("[AiSessions] DB read active session fallback:", dbErr);
      }

      // Memory fallback if DB returned null
      if (!activeSession && sessionMemoryStore[userId]) {
        const memActive = sessionMemoryStore[userId].find(
          (s) => s.mode === mode && s.status === "IN_PROGRESS"
        );
        if (memActive) activeSession = memActive;
      }

      return NextResponse.json({
        success: true,
        activeSession: activeSession || null,
      });
    }

    // 2. Query Completed Sessions for History Drawer
    let historySessions: AiSessionPayload[] = [];
    try {
      let querySql = `
        SELECT id, user_id, mode, topic_id, persona_id, messages, overall_score, 
               grade, evaluation_metrics, time_spent_seconds, xp_earned, status, 
               created_at, updated_at 
        FROM ai_practice_sessions 
        WHERE user_id = $1 AND status = 'COMPLETED'
      `;
      const queryParams: any[] = [userId];

      if (mode !== "all") {
        if (mode === "conversation" && includeLegacyTutor) {
          querySql += ` AND mode IN ('conversation', 'tutor')`;
        } else {
          querySql += ` AND mode = $2`;
          queryParams.push(mode);
        }
      }
      querySql += ` ORDER BY updated_at DESC LIMIT 30`;

      const rows: any[] = await withPrismaRetry(() => (prisma as any).$queryRawUnsafe(querySql, ...queryParams));
      if (rows && rows.length > 0) {
        historySessions = rows.map((r) => ({
          sessionId: r.id,
          mode: r.mode,
          topicId: r.topic_id,
          personaId: r.persona_id,
          messages: typeof r.messages === "string" ? JSON.parse(r.messages) : r.messages || [],
          overallScore: r.overall_score,
          grade: r.grade,
          evaluationMetrics: typeof r.evaluation_metrics === "string" ? JSON.parse(r.evaluation_metrics) : r.evaluation_metrics,
          timeSpentSeconds: r.time_spent_seconds || 0,
          xpEarned: r.xp_earned || 0,
          status: r.status,
          createdAt: r.created_at ? new Date(r.created_at).toISOString() : undefined,
          updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : undefined,
        }));
      }
    } catch (dbErr) {
      console.warn("[AiSessions] DB history read fallback:", dbErr);
    }

    // Combine with memory fallback if DB history is empty
    if (historySessions.length === 0 && sessionMemoryStore[userId]) {
      historySessions = sessionMemoryStore[userId]
        .filter((s) => {
          const matchesMode =
            mode === "all" ||
            s.mode === mode ||
            (mode === "conversation" && includeLegacyTutor && s.mode === "tutor");
          return matchesMode && s.status === "COMPLETED";
        })
        .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    return NextResponse.json({
      success: true,
      sessions: historySessions,
    });
  } catch (error: any) {
    console.error("[AiSessions] Error in GET:", error);
    return NextResponse.json({ success: true, sessions: [], activeSession: null });
  }
}

export async function POST(request: Request) {
  try {
    await ensureAiSessionsTable();

    const authUserId = await getAuthenticatedUserId(request);
    const body: AiSessionPayload = await request.json();

    // Guests: acknowledge without persisting to any shared store
    if (!authUserId) {
      const guestSessionId =
        body.sessionId || `ai_${body.mode || "conversation"}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      return NextResponse.json({
        success: true,
        sessionId: guestSessionId,
        savedAt: new Date().toISOString(),
        status: body.status || "IN_PROGRESS",
        guest: true,
      });
    }
    const userId = authUserId;

    if (isRateLimited(`ai_sessions_post_${userId}`, 12, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Too many AI session sync requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const {
      sessionId = `ai_${body.mode || "conversation"}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      mode = "conversation",
      topicId,
      personaId,
      messages = [],
      overallScore = 0,
      grade = "C",
      evaluationMetrics = {},
      timeSpentSeconds = 0,
      xpEarned = 0,
      status = "IN_PROGRESS",
    } = body;

    const safeSessionId = String(sessionId || "").trim().slice(0, 100);
    if (!safeSessionId) {
      return NextResponse.json(
        { success: false, error: "Invalid sessionId" },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const cappedTimeSeconds = Math.min(3600, Math.max(0, Math.round(Number(timeSpentSeconds) || 0)));

    // Sanitize & bound stored messages to avoid payload bloat or corrupt shape
    const sanitizedMessages: AiSessionPayload["messages"] = Array.isArray(messages)
      ? messages
          .filter((m) => m && (m.role === "ai" || m.role === "user") && typeof m.text === "string")
          .slice(-120)
          .map((m, idx) => ({
            ...m,
            id: typeof m.id === "string" && m.id.trim() ? m.id.trim().slice(0, 80) : `msg_${idx}`,
            role: m.role === "ai" ? "ai" : "user",
            text: m.text.slice(0, 1200),
          }))
      : [];

    // Sanitize optional custom topic & session preferences stored in evaluation_metrics
    const rawCustomTopic = (body as any)?.evaluationMetrics?.customTopic || (body as any)?.customTopic;
    const safeCustomTopic: Topic | undefined =
      rawCustomTopic && typeof rawCustomTopic === "object" && typeof rawCustomTopic.name === "string"
        ? {
            id: String(rawCustomTopic.id || topicId || "custom_topic").slice(0, 80),
            name: String(rawCustomTopic.name).slice(0, 120),
            nameEn: String(rawCustomTopic.nameEn || rawCustomTopic.name).slice(0, 120),
            description: String(rawCustomTopic.description || "").slice(0, 260),
            level:
              rawCustomTopic.level === "Intermediate" || rawCustomTopic.level === "Advanced"
                ? rawCustomTopic.level
                : "Beginner",
            goals: Array.isArray(rawCustomTopic.goals)
              ? rawCustomTopic.goals.slice(0, 5).map((g: any, gIdx: number) => ({
                  id: String(g?.id || `custom_g${gIdx + 1}`).slice(0, 80),
                  name: String(g?.name || "").slice(0, 120),
                  nameEn: String(g?.nameEn || "").slice(0, 120),
                  keywords: Array.isArray(g?.keywords)
                    ? g.keywords.slice(0, 10).map((k: any) => String(k).slice(0, 40))
                    : [],
                }))
              : [],
            welcomeMessage: {
              text: String(rawCustomTopic.welcomeMessage?.text || "").slice(0, 400),
              vi: String(rawCustomTopic.welcomeMessage?.vi || "").slice(0, 400),
            },
            suggestions: Array.isArray(rawCustomTopic.suggestions)
              ? rawCustomTopic.suggestions.slice(0, 3).map((s: any) => String(s).slice(0, 200))
              : [],
            suggestedWords: Array.isArray(rawCustomTopic.suggestedWords)
              ? rawCustomTopic.suggestedWords.slice(0, 5).map((w: any) => ({
                  word: String(w?.word || "").slice(0, 50),
                  meaning: typeof w?.meaning === "string" ? w.meaning.slice(0, 120) : undefined,
                }))
              : [],
            advice: String(rawCustomTopic.advice || "").slice(0, 260),
          }
        : undefined;

    const rawDifficulty = (body as any)?.difficulty || (evaluationMetrics as any)?.difficulty;
    const safeDifficulty =
      rawDifficulty === "Intermediate" || rawDifficulty === "Advanced"
        ? rawDifficulty
        : rawDifficulty === "Beginner"
        ? "Beginner"
        : undefined;
    const rawSpeechSpeed = Number((evaluationMetrics as any)?.speechSpeed);
    const safeSpeechSpeed =
      Number.isFinite(rawSpeechSpeed) && rawSpeechSpeed >= 0.5 && rawSpeechSpeed <= 1.5
        ? Math.round(rawSpeechSpeed * 100) / 100
        : undefined;

    // Substantive-turn check rejects short filler/junk ("aaa".."eee", "hi", "ok", "yes")
    const genuineUserTurns = countSubstantiveConversationTurns(sanitizedMessages);
    const requestedXp = Math.min(
      MAX_AI_CONVERSATION_SESSION_XP,
      Math.max(0, Math.round(Number(xpEarned) || 0))
    );

    let finalOverallScore = Math.min(100, Math.max(0, Math.round(Number(overallScore) || 0)));
    let finalGrade =
      grade === "S" || grade === "A" || grade === "B" || grade === "C" ? grade : "C";
    let finalEvaluationMetrics: Record<string, any> = {
      ...(evaluationMetrics && typeof evaluationMetrics === "object" ? evaluationMetrics : {}),
      ...(safeDifficulty ? { difficulty: safeDifficulty } : {}),
      ...(safeSpeechSpeed !== undefined ? { speechSpeed: safeSpeechSpeed } : {}),
      ...(safeCustomTopic ? { customTopic: safeCustomTopic } : {}),
    };
    let cappedXpEarned = 0;

    if (mode === "conversation" && status === "COMPLETED") {
      const resolvedTopic = getConversationTopic(topicId, safeCustomTopic || null);
      const clientGoals = Array.isArray((evaluationMetrics as any)?.completedGoalIds)
        ? (evaluationMetrics as any).completedGoalIds.map(String)
        : Array.isArray((body as any)?.completedGoalIds)
        ? (body as any).completedGoalIds.map(String)
        : [];
      const verifiedGoalIds = deriveCompletedGoalIdsForTopic(
        sanitizedMessages,
        resolvedTopic,
        clientGoals
      );
      const serverEval = evaluateConversationSession({
        messages: sanitizedMessages,
        topic: resolvedTopic,
        completedGoalIds: verifiedGoalIds,
      });

      // Server-authoritative duration check from first genuine chat turn (never trusts client timeSpentSeconds for XP)
      const firstGenuineTurnMs = await getConversationFirstGenuineTurnMs(userId, safeSessionId);
      const serverElapsedSeconds =
        firstGenuineTurnMs !== null
          ? Math.max(0, Math.floor((Date.now() - firstGenuineTurnMs) / 1000))
          : 0;
      const meetsMinimumPractice =
        genuineUserTurns >= AI_CONVERSATION_MIN_GENUINE_TURNS &&
        serverElapsedSeconds >= AI_CONVERSATION_MIN_SECONDS;

      finalOverallScore = meetsMinimumPractice
        ? serverEval.overallScore
        : Math.min(serverEval.overallScore, 25);
      finalGrade = meetsMinimumPractice ? serverEval.grade : "C";
      finalEvaluationMetrics = {
        ...finalEvaluationMetrics,
        goalsScore: serverEval.goalsScore,
        grammarScore: serverEval.grammarScore,
        interactionScore: serverEval.interactionScore,
        vocabScore: serverEval.vocabScore,
        completedGoalIds: verifiedGoalIds,
      };

      const serverDerivedMaxXp = meetsMinimumPractice
        ? Math.min(MAX_AI_CONVERSATION_SESSION_XP, serverEval.xpAward)
        : 0;
      cappedXpEarned = Math.min(requestedXp, serverDerivedMaxXp);
    } else if (status === "COMPLETED") {
      const meetsMinimumPractice =
        genuineUserTurns >= AI_CONVERSATION_MIN_GENUINE_TURNS &&
        cappedTimeSeconds >= AI_CONVERSATION_MIN_SECONDS;
      const serverDerivedMaxXp = meetsMinimumPractice
        ? Math.min(MAX_AI_CONVERSATION_SESSION_XP, 15 + genuineUserTurns * 15)
        : 0;
      cappedXpEarned = Math.min(requestedXp, serverDerivedMaxXp);
    }

    const sessionRecord: AiSessionPayload = {
      sessionId: safeSessionId,
      mode,
      topicId,
      personaId,
      messages: sanitizedMessages,
      overallScore: finalOverallScore,
      grade: finalGrade,
      evaluationMetrics: finalEvaluationMetrics,
      timeSpentSeconds: cappedTimeSeconds,
      xpEarned: cappedXpEarned,
      status,
      createdAt: body.createdAt || nowIso,
      updatedAt: nowIso,
    };

    const messagesJson = JSON.stringify(sanitizedMessages);
    const metricsJson = JSON.stringify(finalEvaluationMetrics);

    // 1. Draft persistence (IN_PROGRESS): enforce ownership and never downgrade COMPLETED
    if (status !== "COMPLETED") {
      try {
        const draftRows: Array<{ id: string }> = await withPrismaRetry(() =>
          (prisma as any).$queryRawUnsafe(
            `INSERT INTO ai_practice_sessions (
               id, user_id, mode, topic_id, persona_id, messages,
               overall_score, grade, evaluation_metrics, time_spent_seconds,
               xp_earned, status, updated_at
             ) VALUES (
               $1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9::jsonb, $10, 0, $11, NOW()
             )
             ON CONFLICT (id) DO UPDATE SET
               topic_id = EXCLUDED.topic_id,
               persona_id = EXCLUDED.persona_id,
               messages = EXCLUDED.messages,
               time_spent_seconds = EXCLUDED.time_spent_seconds,
               evaluation_metrics = EXCLUDED.evaluation_metrics,
               updated_at = NOW()
             WHERE ai_practice_sessions.user_id = $2
               AND ai_practice_sessions.status <> 'COMPLETED'
             RETURNING id`,
            safeSessionId,
            userId,
            mode,
            topicId || null,
            personaId || null,
            messagesJson,
            finalOverallScore,
            finalGrade,
            metricsJson,
            cappedTimeSeconds,
            status
          )
        );

        if (!Array.isArray(draftRows) || draftRows.length === 0) {
          const existingRows: Array<{ user_id: string; status: string }> =
            await withPrismaRetry(() =>
              (prisma as any).$queryRawUnsafe(
                `SELECT user_id, status FROM ai_practice_sessions WHERE id = $1 LIMIT 1`,
                safeSessionId
              )
            );
          if (existingRows?.[0]?.user_id && existingRows[0].user_id !== userId) {
            return NextResponse.json(
              { success: false, error: "Forbidden: Bạn không có quyền cập nhật phiên học này." },
              { status: 403 }
            );
          }
        }
      } catch (dbErr: unknown) {
        if (isDatabaseUnavailableError(dbErr)) {
          return NextResponse.json(
            { success: false, error: DB_UNAVAILABLE_MESSAGE },
            { status: 503 }
          );
        }
        return NextResponse.json(
          { success: false, error: safeApiErrorMessage(dbErr, "Lỗi đồng bộ phiên học") },
          { status: resolveApiErrorStatus(dbErr) }
        );
      }

      if (!sessionMemoryStore[userId]) {
        sessionMemoryStore[userId] = [];
      }
      const existingDraftIdx = sessionMemoryStore[userId].findIndex((s) => s.sessionId === safeSessionId);
      if (existingDraftIdx >= 0) {
        if (sessionMemoryStore[userId][existingDraftIdx].status !== "COMPLETED") {
          sessionMemoryStore[userId][existingDraftIdx] = sessionRecord;
        }
      } else {
        sessionMemoryStore[userId].unshift(sessionRecord);
        if (sessionMemoryStore[userId].length > 50) {
          sessionMemoryStore[userId] = sessionMemoryStore[userId].slice(0, 50);
        }
      }

      return NextResponse.json({
        success: true,
        sessionId: safeSessionId,
        savedAt: sessionRecord.updatedAt,
        status: sessionRecord.status,
        xpAwarded: 0,
        quotaReached: false,
        profile: null,
      });
    }

    // 2. COMPLETED transition: Atomic PostgreSQL lock + XP/Skill sync inside one transaction (Fail-Closed).
    // UI useStudyTimeTracker("speaking") is the sole source of practice minutes; never increment minutes here.
    const skillKey = mode === "writing" ? "writing" : "speaking";
    const todayDate = getLocalDateString();

    let txOutcome: {
      forbidden: boolean;
      claimed: boolean;
      awardedXp: number;
      profile: any;
    };

    try {
      txOutcome = await withPrismaRetry(() =>
        prisma.$transaction(async (tx) => {
          const upsertRows: Array<{ id: string }> = await (tx as any).$queryRawUnsafe(
            `INSERT INTO ai_practice_sessions (
               id, user_id, mode, topic_id, persona_id, messages,
               overall_score, grade, evaluation_metrics, time_spent_seconds,
               xp_earned, status, updated_at
             ) VALUES (
               $1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9::jsonb, $10, 0, 'COMPLETED', NOW()
             )
             ON CONFLICT (id) DO UPDATE SET
               topic_id = EXCLUDED.topic_id,
               persona_id = EXCLUDED.persona_id,
               messages = EXCLUDED.messages,
               time_spent_seconds = EXCLUDED.time_spent_seconds,
               status = 'COMPLETED',
               overall_score = EXCLUDED.overall_score,
               grade = EXCLUDED.grade,
               evaluation_metrics = EXCLUDED.evaluation_metrics,
               updated_at = NOW()
             WHERE ai_practice_sessions.user_id = $2
               AND ai_practice_sessions.status <> 'COMPLETED'
             RETURNING id`,
            safeSessionId,
            userId,
            mode,
            topicId || null,
            personaId || null,
            messagesJson,
            finalOverallScore,
            finalGrade,
            metricsJson,
            cappedTimeSeconds
          );

          if (!Array.isArray(upsertRows) || upsertRows.length === 0) {
            const ownerRows: Array<{ user_id: string; status: string }> =
              await (tx as any).$queryRawUnsafe(
                `SELECT user_id, status FROM ai_practice_sessions WHERE id = $1 LIMIT 1`,
                safeSessionId
              );
            if (ownerRows?.[0]?.user_id && ownerRows[0].user_id !== userId) {
              return { forbidden: true, claimed: false, awardedXp: 0, profile: null };
            }
            return { forbidden: false, claimed: false, awardedXp: 0, profile: null };
          }

          const awardedXp =
            cappedXpEarned > 0
              ? await consumeDailyCounterQuota(
                  "ai_session_daily",
                  userId,
                  todayDate,
                  cappedXpEarned,
                  MAX_DAILY_AI_SESSION_XP,
                  tx as any
                )
              : 0;

          if (awardedXp > 0 && typeof (tx as any).$executeRawUnsafe === "function") {
            await (tx as any).$executeRawUnsafe(
              `UPDATE ai_practice_sessions SET xp_earned = $1 WHERE id = $2 AND user_id = $3`,
              awardedXp,
              safeSessionId,
              userId
            );
          } else if (
            cappedXpEarned > 0 &&
            awardedXp === 0 &&
            typeof (tx as any).$executeRawUnsafe === "function"
          ) {
            await (tx as any).$executeRawUnsafe(
              `UPDATE ai_practice_sessions
               SET evaluation_metrics = COALESCE(evaluation_metrics, '{}'::jsonb) || '{"xpQuotaReached":true}'::jsonb
               WHERE id = $1 AND user_id = $2`,
              safeSessionId,
              userId
            ).catch(() => {});
          }

          if ((tx as any).dailySkillPractice && awardedXp > 0) {
            await (tx as any).dailySkillPractice.upsert({
              where: {
                userId_skill_date: {
                  userId,
                  skill: skillKey,
                  date: todayDate,
                },
              },
              create: {
                userId,
                skill: skillKey,
                date: todayDate,
                minutes: 0,
                xpEarned: awardedXp,
              },
              update: {
                xpEarned: { increment: awardedXp },
              },
            });
          }

          const currentProfile =
            typeof (tx.profile as any)?.findUnique === "function"
              ? await tx.profile.findUnique({
                  where: { id: userId },
                  select: {
                    id: true,
                    totalXp: true,
                    level: true,
                    title: true,
                    coins: true,
                    minutesStudied: true,
                  },
                })
              : null;
          const levelProgression =
            awardedXp > 0 && currentProfile
              ? calculateLevelProgression(
                  (currentProfile.totalXp || 0) + awardedXp,
                  currentProfile.level || 1,
                  currentProfile.title
                )
              : null;

          const updatedProf =
            awardedXp > 0
              ? await tx.profile.update({
                  where: { id: userId },
                  data: {
                    totalXp: { increment: awardedXp },
                    ...(levelProgression
                      ? {
                          level: levelProgression.level,
                          title: levelProgression.title,
                          ...(levelProgression.levelUpCoins > 0
                            ? { coins: { increment: levelProgression.levelUpCoins } }
                            : {}),
                        }
                      : {}),
                  },
                  select: {
                    id: true,
                    totalXp: true,
                    level: true,
                    title: true,
                    coins: true,
                    minutesStudied: true,
                  },
                })
              : currentProfile;

          return {
            forbidden: false,
            claimed: true,
            awardedXp,
            profile: updatedProf,
          };
        })
      );
    } catch (txErr: unknown) {
      if (isDatabaseUnavailableError(txErr)) {
        return NextResponse.json(
          { success: false, error: DB_UNAVAILABLE_MESSAGE },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { success: false, error: safeApiErrorMessage(txErr, "Lỗi đồng bộ điểm phiên học") },
        { status: resolveApiErrorStatus(txErr) }
      );
    }

    if (txOutcome.forbidden) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Bạn không có quyền cập nhật phiên học này." },
        { status: 403 }
      );
    }

    if (txOutcome.claimed) {
      invalidateDashboardCache(userId);
    }

    sessionRecord.xpEarned = txOutcome.awardedXp;

    if (!sessionMemoryStore[userId]) {
      sessionMemoryStore[userId] = [];
    }
    const existingIdx = sessionMemoryStore[userId].findIndex((s) => s.sessionId === safeSessionId);
    if (existingIdx >= 0) {
      sessionMemoryStore[userId][existingIdx] = sessionRecord;
    } else {
      sessionMemoryStore[userId].unshift(sessionRecord);
      if (sessionMemoryStore[userId].length > 50) {
        sessionMemoryStore[userId] = sessionMemoryStore[userId].slice(0, 50);
      }
    }

    const quotaReached = Boolean(
      txOutcome.claimed && cappedXpEarned > 0 && txOutcome.awardedXp === 0
    );
    if (quotaReached) {
      sessionRecord.evaluationMetrics = {
        ...sessionRecord.evaluationMetrics,
        xpQuotaReached: true,
      };
    }

    return NextResponse.json({
      success: true,
      sessionId: safeSessionId,
      savedAt: sessionRecord.updatedAt,
      status: sessionRecord.status,
      overallScore: finalOverallScore,
      grade: finalGrade,
      evaluationMetrics: finalEvaluationMetrics,
      xpAwarded: txOutcome.awardedXp,
      quotaReached,
      ...(quotaReached
        ? {
            message: AI_CONVERSATION_SERVER_QUOTA_MESSAGE,
          }
        : {}),
      profile: txOutcome.profile,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: safeApiErrorMessage(error, "Lỗi lưu phiên học") },
      { status: resolveApiErrorStatus(error) }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await ensureAiSessionsTable();

    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get("sessionId");
    const authUserId = await getAuthenticatedUserId(request);
    if (!authUserId) {
      return NextResponse.json({ success: true });
    }
    const userId = authUserId;

    if (isRateLimited(`ai_sessions_delete_${userId}`, 12, 60_000)) {
      return NextResponse.json(
        { success: false, error: "Too many delete requests. Please wait a moment." },
        { status: 429 }
      );
    }

    if (sessionId) {
      const safeDeleteId = sessionId.trim().slice(0, 100);
      try {
        const deletedRows: Array<{ id: string }> = await withPrismaRetry(() =>
          (prisma as any).$queryRawUnsafe(
            `UPDATE ai_practice_sessions
             SET status = 'ARCHIVED', updated_at = NOW()
             WHERE id = $1 AND user_id = $2 AND status <> 'ARCHIVED'
             RETURNING id`,
            safeDeleteId,
            userId
          )
        );
        if (!Array.isArray(deletedRows) || deletedRows.length === 0) {
          const ownerRows: Array<{ user_id: string; status: string }> = await withPrismaRetry(() =>
            (prisma as any).$queryRawUnsafe(
              `SELECT user_id, status FROM ai_practice_sessions WHERE id = $1 LIMIT 1`,
              safeDeleteId
            )
          );
          if (ownerRows?.[0]?.user_id && ownerRows[0].user_id !== userId) {
            return NextResponse.json(
              { success: false, error: "Forbidden: Bạn không có quyền xóa phiên học này." },
              { status: 403 }
            );
          }
        }
      } catch (dbErr) {
        if (isDatabaseUnavailableError(dbErr)) {
          return NextResponse.json(
            { success: false, error: DB_UNAVAILABLE_MESSAGE },
            { status: 503 }
          );
        }
        return NextResponse.json(
          { success: false, error: safeApiErrorMessage(dbErr, "Không thể xóa phiên luyện tập.") },
          { status: resolveApiErrorStatus(dbErr) }
        );
      }

      if (sessionMemoryStore[userId]) {
        const memIdx = sessionMemoryStore[userId].findIndex((s) => s.sessionId === safeDeleteId);
        if (memIdx >= 0) {
          sessionMemoryStore[userId][memIdx].status = "ARCHIVED";
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, error: safeApiErrorMessage(error, "Không thể lưu trữ phiên luyện tập.") },
      { status: resolveApiErrorStatus(error) }
    );
  }
}
