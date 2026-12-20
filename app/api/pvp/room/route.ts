import { getAuthenticatedUserId } from "@/infrastructure/auth/auth";
import { NextResponse } from "next/server";
import { prisma } from "@/infrastructure/database/prisma";
import {
  DB_UNAVAILABLE_MESSAGE,
  isDatabaseUnavailableError,
  resolveApiErrorStatus,
} from "@/infrastructure/database/dbErrors";
import { sharedStore } from "@/infrastructure/cache/sharedStore";
import { isDistributedRateLimited } from "@/infrastructure/security/distributedRateLimit";
import {
  DEFAULT_FALLBACK_QUESTIONS,
  getDifficultySettings,
  scrambleWord,
} from "@/features/pvp/data/pvpData";
import {
  safeApiErrorMessage,
  sanitizeDisplayName,
} from "@/infrastructure/security/validation";

export interface PvpRoomStore {
  code: string;
  hostId: string;
  hostName: string;
  hostAvatar?: string;
  hostLevel: number;
  guestId?: string;
  guestName?: string;
  guestAvatar?: string;
  guestLevel?: number;
  gameMode: "quiz" | "spelling" | "listening";
  difficulty: "easy" | "medium" | "hard";
  status: "WAITING" | "STARTING" | "BATTLE" | "FINISHED";
  startTime?: number;
  questions: any[];
  hostScore: number;
  guestScore: number;
  hostCurrentIndex: number;
  guestCurrentIndex: number;
  hostResults: (boolean | null)[];
  guestResults: (boolean | null)[];
  createdAt: number;
}

const NO_STORE_HEADERS = { "Cache-Control": "private, no-store" };
const VALID_GAME_MODES = new Set(["quiz", "spelling", "listening"]);
const VALID_DIFFICULTIES = new Set(["easy", "medium", "hard"]);
const MAX_ROOM_QUESTIONS = 20;

// Distributed serverless store for active PvP rooms (1 hour TTL)
const PVP_ROOM_PREFIX = "pvp_room:";
const PVP_ROOM_TTL_SECONDS = 3600;

async function getRoom(code: string): Promise<PvpRoomStore | null> {
  return await sharedStore.get<PvpRoomStore>(`${PVP_ROOM_PREFIX}${code}`);
}

async function saveRoom(code: string, room: PvpRoomStore): Promise<void> {
  await sharedStore.set(`${PVP_ROOM_PREFIX}${code}`, room, PVP_ROOM_TTL_SECONDS);
}

async function deleteRoom(code: string): Promise<void> {
  await sharedStore.del(`${PVP_ROOM_PREFIX}${code}`);
}

async function generate5DigitCode(): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const code = Math.floor(10000 + Math.random() * 90000).toString();
    const existing = await getRoom(code);
    if (!existing) return code;
  }
  return Math.floor(10000 + Math.random() * 90000).toString();
}

function sanitizeRoomQuestions(raw: unknown): any[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_ROOM_QUESTIONS).map((pkg: any) => {
    const q = pkg?.question && typeof pkg.question === "object" ? pkg.question : {};
    const word = typeof q.word === "string" ? q.word.slice(0, 80) : "";
    const cleanTargetLen = word.toLowerCase().replace(/[^a-z0-9]/g, "").length;
    const options = Array.isArray(pkg?.options)
      ? pkg.options.slice(0, 6).map((opt: any, idx: number) => ({
          id: typeof opt?.id === "string" ? opt.id.slice(0, 40) : `opt_${idx}`,
          text: typeof opt?.text === "string" ? opt.text.slice(0, 200) : "",
          isCorrect: Boolean(opt?.isCorrect),
        }))
      : [];
    return {
      question: {
        id: typeof q.id === "string" ? q.id.slice(0, 64) : undefined,
        word,
        wordLength: cleanTargetLen,
        scrambledLetters: cleanTargetLen > 0 ? scrambleWord(word) : [],
        meaning: typeof q.meaning === "string" ? q.meaning.slice(0, 200) : "",
        ipa: typeof q.ipa === "string" ? q.ipa.slice(0, 80) : "",
      },
      options,
    };
  });
}

function buildDefaultRoomQuestions(difficulty: "easy" | "medium" | "hard"): any[] {
  const settings = getDifficultySettings(difficulty);
  const shuffled = [...DEFAULT_FALLBACK_QUESTIONS]
    .sort(() => 0.5 - Math.random())
    .slice(0, settings.totalQuestions)
    .map((pkg) => ({
      ...pkg,
      options: [...pkg.options].sort(() => 0.5 - Math.random()),
    }));
  return sanitizeRoomQuestions(shuffled);
}

function sanitizeQuestionsForClient(questions: any[], gameMode: string): any[] {
  if (!Array.isArray(questions)) return [];
  return questions.map((pkg: any) => {
    const rawQuestion = pkg?.question && typeof pkg.question === "object" ? pkg.question : {};
    const word = typeof rawQuestion.word === "string" ? rawQuestion.word : "";
    const cleanLen =
      typeof rawQuestion.wordLength === "number"
        ? rawQuestion.wordLength
        : word.toLowerCase().replace(/[^a-z0-9]/g, "").length;
    const scrambled =
      Array.isArray(rawQuestion.scrambledLetters) && rawQuestion.scrambledLetters.length > 0
        ? rawQuestion.scrambledLetters
        : cleanLen > 0
        ? scrambleWord(word)
        : [];
    const safeQuestion = {
      ...rawQuestion,
      // In spelling mode, withhold target word until server validates spelledAnswer
      word: gameMode === "spelling" ? "" : word,
      wordLength: cleanLen,
      scrambledLetters: scrambled,
    };
    const safeOptions = Array.isArray(pkg?.options)
      ? pkg.options.map(({ isCorrect: _hiddenIsCorrect, ...publicOption }: any) => publicOption)
      : [];
    return {
      question: safeQuestion,
      options: safeOptions,
    };
  });
}

function sanitizeRoomForClient(
  room: PvpRoomStore,
  role: "host" | "guest" | "spectator"
): Record<string, any> {
  if (role === "spectator") {
    return {
      code: room.code,
      hostName: room.hostName,
      hostAvatar: room.hostAvatar,
      hostLevel: room.hostLevel,
      guestName: room.guestName,
      guestAvatar: room.guestAvatar,
      guestLevel: room.guestLevel,
      gameMode: room.gameMode,
      difficulty: room.difficulty,
      status: room.status,
      hostScore: room.hostScore,
      guestScore: room.guestScore,
    };
  }
  return {
    ...room,
    questions: sanitizeQuestionsForClient(room.questions, room.gameMode),
  };
}

function normalizeCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return /^\d{5}$/.test(trimmed) ? trimmed : null;
}

export async function POST(request: Request) {
  try {
    const authUserId = await getAuthenticatedUserId(request);
    if (!authUserId || !authUserId.trim() || authUserId.startsWith("guest_pvp_")) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để sử dụng phòng đấu 1v1." },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const userId = authUserId;
    if (await isDistributedRateLimited(`pvp_room_u_${userId}`, 45, 60_000)) {
      return NextResponse.json(
        { error: "Bạn đang thao tác phòng đấu quá nhanh. Vui lòng chờ giây lát." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Payload không hợp lệ" },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const { action } = body;

    // 1. CREATE ROOM
    if (action === "create") {
      const safeMode = VALID_GAME_MODES.has(body.gameMode) ? body.gameMode : "quiz";
      const safeDiff = VALID_DIFFICULTIES.has(body.difficulty) ? body.difficulty : "medium";
      const parsedQuestions = sanitizeRoomQuestions(body.questions);
      const safeQuestions =
        parsedQuestions.length > 0 ? parsedQuestions : buildDefaultRoomQuestions(safeDiff);
      const safeHostName = sanitizeDisplayName(body?.userName, 60) || "Chủ phòng";
      const safeAvatar =
        typeof body?.userAvatar === "string" ? body.userAvatar.trim().slice(0, 16) : "🦊";

      const profile = await prisma.profile.findUnique({
        where: { id: userId },
        select: { fullName: true, avatarEmoji: true, level: true },
      });

      const roomCode = await generate5DigitCode();
      const newRoom: PvpRoomStore = {
        code: roomCode,
        hostId: userId,
        hostName: profile?.fullName || safeHostName,
        hostAvatar: profile?.avatarEmoji || safeAvatar || "🦊",
        hostLevel: profile?.level || 1,
        gameMode: safeMode,
        difficulty: safeDiff,
        status: "WAITING",
        questions: safeQuestions,
        hostScore: 0,
        guestScore: 0,
        hostCurrentIndex: 0,
        guestCurrentIndex: 0,
        hostResults: Array(safeQuestions.length).fill(null),
        guestResults: Array(safeQuestions.length).fill(null),
        createdAt: Date.now(),
      };

      await saveRoom(roomCode, newRoom);

      return NextResponse.json(
        {
          success: true,
          room: sanitizeRoomForClient(newRoom, "host"),
          role: "host",
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // 2. JOIN ROOM BY 5-DIGIT CODE
    if (action === "join") {
      const formattedCode = normalizeCode(body.code);
      if (!formattedCode) {
        return NextResponse.json(
          { error: "Vui lòng nhập mã phòng 5 chữ số" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      const room = await getRoom(formattedCode);
      if (!room) {
        return NextResponse.json(
          { error: "Mã phòng không tồn tại hoặc đã hết hạn" },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }

      if (room.hostId === userId) {
        return NextResponse.json(
          { success: true, room: sanitizeRoomForClient(room, "host"), role: "host" },
          { headers: NO_STORE_HEADERS }
        );
      }

      if (room.guestId && room.guestId !== userId) {
        return NextResponse.json(
          { error: "Phòng đấu đã đủ 2 người chơi." },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }

      if (room.status !== "WAITING") {
        return NextResponse.json(
          { error: "Trận đấu trong phòng này đã bắt đầu." },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }

      const profile = await prisma.profile.findUnique({
        where: { id: userId },
        select: { fullName: true, avatarEmoji: true, level: true },
      });

      const safeGuestName = sanitizeDisplayName(body?.userName, 60) || "Khách gia nhập";
      const safeAvatar =
        typeof body?.userAvatar === "string" ? body.userAvatar.trim().slice(0, 16) : "🦉";

      room.guestId = userId;
      room.guestName = profile?.fullName || safeGuestName;
      room.guestAvatar = profile?.avatarEmoji || safeAvatar || "🦉";
      room.guestLevel = profile?.level || 1;

      await saveRoom(formattedCode, room);

      return NextResponse.json(
        {
          success: true,
          room: sanitizeRoomForClient(room, "guest"),
          role: "guest",
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // 3. GET ROOM STATUS (REAL-TIME POLLING)
    if (action === "get") {
      const formattedCode = normalizeCode(body.code);
      if (!formattedCode) {
        return NextResponse.json(
          { error: "Thiếu mã phòng 5 chữ số" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      const room = await getRoom(formattedCode);
      if (!room) {
        return NextResponse.json(
          { error: "Phòng không tồn tại" },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }

      const role = room.hostId === userId ? "host" : room.guestId === userId ? "guest" : "spectator";
      const safePayload = sanitizeRoomForClient(room, role);

      return NextResponse.json(
        {
          success: true,
          room: safePayload,
          role,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // 4. START BATTLE (HOST ONLY)
    if (action === "start") {
      const formattedCode = normalizeCode(body.code);
      if (!formattedCode) {
        return NextResponse.json(
          { error: "Mã phòng không hợp lệ" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const room = await getRoom(formattedCode);

      if (!room) {
        return NextResponse.json(
          { error: "Phòng không tồn tại" },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }

      if (room.hostId !== userId) {
        return NextResponse.json(
          { error: "Chỉ chủ phòng mới có quyền bắt đầu trận đấu" },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }

      room.status = "STARTING";
      room.startTime = Date.now() + 3000; // 3-second synchronized countdown
      await saveRoom(formattedCode, room);

      return NextResponse.json(
        {
          success: true,
          room: sanitizeRoomForClient(room, "host"),
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // 5. SUBMIT SCORE & PER-QUESTION PROGRESS (STRICTLY SERVER-GRADED, MONOTONIC)
    if (action === "submit-progress") {
      const formattedCode = normalizeCode(body.code);
      if (!formattedCode) {
        return NextResponse.json(
          { error: "Mã phòng không hợp lệ" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const room = await getRoom(formattedCode);

      if (!room) {
        return NextResponse.json(
          { error: "Phòng không tồn tại" },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }

      if (room.status === "WAITING" || room.status === "FINISHED") {
        return NextResponse.json(
          { error: "Phòng đấu không ở trạng thái thi đấu." },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }

      const qIdx = Number(body.questionIndex);
      if (!Number.isInteger(qIdx) || qIdx < 0 || qIdx >= room.questions.length) {
        return NextResponse.json(
          { error: "Chỉ số câu hỏi không hợp lệ" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      // Compute correctness strictly server-side; NEVER trust client body.isCorrect
      const questionPkg = room.questions[qIdx];
      let verifiedCorrect = false;
      if (
        typeof body.selectedOptionId === "string" &&
        body.selectedOptionId !== "spelling_opt" &&
        Array.isArray(questionPkg?.options)
      ) {
        const matchedOpt = questionPkg.options.find((o: any) => o.id === body.selectedOptionId);
        verifiedCorrect = Boolean(matchedOpt?.isCorrect);
      } else if (typeof body.spelledAnswer === "string" && questionPkg?.question?.word) {
        const cleanInput = body.spelledAnswer.toLowerCase().replace(/[^a-z0-9]/g, "");
        const cleanTarget = String(questionPkg.question.word)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        verifiedCorrect = Boolean(cleanTarget) && cleanInput === cleanTarget;
      }

      let playerRole: "host" | "guest";
      let persistedOutcome: boolean;
      if (room.hostId === userId) {
        playerRole = "host";
        if (room.hostResults[qIdx] === null) {
          room.hostResults[qIdx] = verifiedCorrect;
          room.hostCurrentIndex = Math.max(room.hostCurrentIndex, qIdx);
          room.hostScore = room.hostResults.filter((r) => r === true).length;
        }
        persistedOutcome = Boolean(room.hostResults[qIdx]);
      } else if (room.guestId === userId) {
        playerRole = "guest";
        if (room.guestResults[qIdx] === null) {
          room.guestResults[qIdx] = verifiedCorrect;
          room.guestCurrentIndex = Math.max(room.guestCurrentIndex, qIdx);
          room.guestScore = room.guestResults.filter((r) => r === true).length;
        }
        persistedOutcome = Boolean(room.guestResults[qIdx]);
      } else {
        return NextResponse.json(
          { error: "Bạn không phải thành viên của phòng đấu này." },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }

      const totalQ = room.questions.length;
      const hostFinished = room.hostResults.filter((r) => r !== null).length >= totalQ;
      const guestFinished = room.guestResults.filter((r) => r !== null).length >= totalQ;

      if (hostFinished && guestFinished) {
        room.status = "FINISHED";
      } else if (room.status === "STARTING" || Date.now() >= (room.startTime || 0)) {
        room.status = "BATTLE";
      }

      await saveRoom(formattedCode, room);

      const correctOptionId =
        Array.isArray(questionPkg?.options)
          ? questionPkg.options.find((o: any) => Boolean(o?.isCorrect))?.id ?? null
          : null;

      return NextResponse.json(
        {
          success: true,
          room: sanitizeRoomForClient(room, playerRole),
          lastTurnResult: {
            questionIndex: qIdx,
            isCorrect: persistedOutcome,
            correctOptionId,
          },
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // 6. LEAVE ROOM
    if (action === "leave") {
      const formattedCode = normalizeCode(body.code);
      if (formattedCode) {
        const room = await getRoom(formattedCode);
        if (room) {
          if (room.hostId === userId) {
            await deleteRoom(formattedCode);
          } else if (room.guestId === userId) {
            room.guestId = undefined;
            room.guestName = undefined;
            room.guestAvatar = undefined;
            room.status = "WAITING";
            await saveRoom(formattedCode, room);
          }
        }
      }
      return NextResponse.json({ success: true }, { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json(
      { error: "Hành động không hợp lệ" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  } catch (error: unknown) {
    if (isDatabaseUnavailableError(error)) {
      return NextResponse.json(
        { error: DB_UNAVAILABLE_MESSAGE },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    const status = resolveApiErrorStatus(error, 500);
    return NextResponse.json(
      { error: safeApiErrorMessage(error, "Không thể xử lý phòng đấu PvP lúc này.") },
      { status, headers: NO_STORE_HEADERS }
    );
  }
}
