import crypto from "crypto";
import { NextResponse } from "next/server";
import { getJwtSecret } from "@/infrastructure/auth/jwt";
import { DB_UNAVAILABLE_MESSAGE, isDatabaseUnavailableError } from "@/infrastructure/database/dbErrors";
import { safeApiErrorMessage } from "@/infrastructure/security/validation";
import { computeExamRewards } from "./examScoringEngine";

export const EXAM_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store",
} as const;

export const AI_EXAM_POOL_ID = "ai_generated_practice_pool";
export const DAILY_EXAM_XP_CAP = 300;
export const MIN_REWARDABLE_EXAM_SECONDS = 15;
const AI_EXAM_TOKEN_TTL_MS = 6 * 60 * 60 * 1000;

export interface AiExamTokenPayload {
  examId: string;
  userId: string;
  title: string;
  examType: string;
  answerKey: Record<string, string>;
  exp: number;
}

export function buildExamErrorResponse(
  error: unknown,
  fallbackMessage: string,
  statusFallback = 500
) {
  if (isDatabaseUnavailableError(error)) {
    return NextResponse.json(
      { success: false, error: DB_UNAVAILABLE_MESSAGE },
      { status: 503, headers: EXAM_NO_STORE_HEADERS }
    );
  }
  return NextResponse.json(
    { success: false, error: safeApiErrorMessage(error, fallbackMessage) },
    { status: statusFallback, headers: EXAM_NO_STORE_HEADERS }
  );
}

export function sanitizePromptField(input: unknown, fallback: string, maxLength = 80): string {
  if (typeof input !== "string") return fallback;
  const cleaned = input
    .replace(/[\u0000-\u001f\u007f<>`]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
  return cleaned || fallback;
}

function getExamHmacSecret(): string {
  try {
    return `${getJwtSecret()}::exam-ai-v1`;
  } catch {
    return process.env.JWT_SECRET?.trim() || "xp_local_exam_fallback_secret";
  }
}

function b64UrlEncode(raw: string): string {
  return Buffer.from(raw, "utf8")
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function b64UrlDecode(encoded: string): string {
  let pad = encoded.replace(/-/g, "+").replace(/_/g, "/");
  while (pad.length % 4) pad += "=";
  return Buffer.from(pad, "base64").toString("utf8");
}

export function signAiExamSnapshot(payload: Omit<AiExamTokenPayload, "exp">): string {
  const fullPayload: AiExamTokenPayload = {
    ...payload,
    exp: Date.now() + AI_EXAM_TOKEN_TTL_MS,
  };
  const body = b64UrlEncode(JSON.stringify(fullPayload));
  const sig = crypto
    .createHmac("sha256", getExamHmacSecret())
    .update(body)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  return `${body}.${sig}`;
}

export function verifyAiExamSnapshotToken(
  token: unknown,
  expectedExamId: string,
  expectedUserId: string
): AiExamTokenPayload | null {
  if (typeof token !== "string" || !token.includes(".")) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getExamHmacSecret())
    .update(body)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(b64UrlDecode(body)) as AiExamTokenPayload;
    if (
      !parsed ||
      parsed.examId !== expectedExamId ||
      parsed.userId !== expectedUserId ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Date.now() ||
      !parsed.answerKey ||
      typeof parsed.answerKey !== "object"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function claimExamDailyRewardsTx(
  tx: any,
  opts: {
    userId: string;
    examId: string;
    todayStr: string;
    accuracyPercent: number;
    hasVerifiedCorrect: boolean;
    timeSpentSeconds: number;
    isAiExam: boolean;
  }
): Promise<{ xpToAdd: number; coinsToAdd: number }> {
  if (!opts.hasVerifiedCorrect || opts.timeSpentSeconds < MIN_REWARDABLE_EXAM_SECONDS) {
    return { xpToAdd: 0, coinsToAdd: 0 };
  }

  const baseRewards = computeExamRewards(opts.accuracyPercent, opts.isAiExam);
  let targetXp = baseRewards.xp;
  let targetCoins = baseRewards.coins;

  if (typeof tx?.ephemeralState?.findUnique === "function") {
    const dailyKey = `exam_daily_xp:${opts.userId}:${opts.todayStr}`;
    const paperKey = opts.isAiExam
      ? `exam_ai_claimed:${opts.userId}:${opts.examId}`
      : `exam_paper_reward:${opts.userId}:${opts.examId}:${opts.todayStr}`;

    if (opts.isAiExam && typeof tx.ephemeralState.create === "function") {
      try {
        await tx.ephemeralState.create({
          data: {
            key: paperKey,
            valueJson: JSON.stringify({ examId: opts.examId, claimedAt: Date.now() }),
            expiresAt: new Date(Date.now() + 7 * 86_400_000),
          },
        });
      } catch (err: unknown) {
        if ((err as { code?: unknown })?.code === "P2002") {
          return { xpToAdd: 0, coinsToAdd: 0 };
        }
        throw err;
      }
    } else if (!opts.isAiExam) {
      const existingPaperReward = await tx.ephemeralState.findUnique({
        where: { key: paperKey },
        select: { valueJson: true },
      });
      if (existingPaperReward) {
        // Subsequent replay of the same official paper on the same day earns reduced review bonus
        targetXp = Math.min(15, targetXp);
        targetCoins = Math.min(5, targetCoins);
      } else if (typeof tx.ephemeralState.upsert === "function") {
        await tx.ephemeralState.upsert({
          where: { key: paperKey },
          create: {
            key: paperKey,
            valueJson: JSON.stringify({ examId: opts.examId, count: 1 }),
            expiresAt: new Date(Date.now() + 2 * 86_400_000),
          },
          update: {
            valueJson: JSON.stringify({ examId: opts.examId, count: 1 }),
            expiresAt: new Date(Date.now() + 2 * 86_400_000),
          },
        });
      }
    }

    const dailyRow = await tx.ephemeralState.findUnique({
      where: { key: dailyKey },
      select: { valueJson: true },
    });
    let xpToday = 0;
    if (dailyRow?.valueJson) {
      try {
        const parsed = JSON.parse(dailyRow.valueJson) as { xp?: unknown };
        if (typeof parsed.xp === "number" && Number.isFinite(parsed.xp)) {
          xpToday = parsed.xp;
        }
      } catch {}
    }

    const remainingDailyXp = Math.max(0, DAILY_EXAM_XP_CAP - xpToday);
    targetXp = Math.min(targetXp, remainingDailyXp);
    if (targetXp <= 0) {
      targetCoins = 0;
    }

    if (targetXp > 0 && typeof tx.ephemeralState.upsert === "function") {
      await tx.ephemeralState.upsert({
        where: { key: dailyKey },
        create: {
          key: dailyKey,
          valueJson: JSON.stringify({ xp: xpToday + targetXp }),
          expiresAt: new Date(Date.now() + 2 * 86_400_000),
        },
        update: {
          valueJson: JSON.stringify({ xp: xpToday + targetXp }),
          expiresAt: new Date(Date.now() + 2 * 86_400_000),
        },
      });
    }
  }

  return { xpToAdd: targetXp, coinsToAdd: targetCoins };
}
