import { describe, it, expect, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";

const {
  mockPrisma,
  mockAuth,
  mockSharedMemory,
  mockRateLimit,
  mockInvalidateDashboard,
} = vi.hoisted(() => ({
  mockPrisma: {
    $transaction: vi.fn(),
    profile: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    matchHistory: {
      create: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      aggregate: vi.fn(),
    },
    dailySkillPractice: {
      upsert: vi.fn(),
    },
    studyRoom: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    studyRoomMember: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      upsert: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
    },
    roomMessage: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  },
  mockAuth: {
    userId: null as string | null,
  },
  mockSharedMemory: new Map<string, unknown>(),
  mockRateLimit: {
    blocked: false,
  },
  mockInvalidateDashboard: vi.fn(),
}));

vi.mock("@/infrastructure/database/prisma", () => ({
  prisma: mockPrisma,
  DB_UNAVAILABLE_MESSAGE:
    "Không thể kết nối cơ sở dữ liệu lúc này. Vui lòng thử lại sau ít phút.",
  isDatabaseUnavailableError: (error: unknown) => {
    const code = (error as { code?: string } | null)?.code;
    return code === "P1001" || code === "P1002";
  },
  safeDbExecute: async <T,>(fn: () => Promise<T>) => await fn(),
  withPrismaRetry: async <T,>(fn: () => Promise<T>) => await fn(),
  handlePrismaError: (e: unknown) => {
    const err = e as { code?: string; message?: string } | null;
    return {
      error: err?.message || "DB Error",
      status: err?.code === "P1001" ? 503 : 500,
    };
  },
}));

vi.mock("@/infrastructure/auth/auth", () => ({
  getAuthenticatedUserId: async () => mockAuth.userId,
}));

vi.mock("@/infrastructure/cache/sharedStore", () => ({
  sharedStore: {
    get: vi.fn(async (k: string) => mockSharedMemory.get(k) ?? null),
    set: vi.fn(async (k: string, v: unknown) => {
      mockSharedMemory.set(k, v);
    }),
    del: vi.fn(async (k: string) => {
      mockSharedMemory.delete(k);
    }),
  },
}));

vi.mock("@/infrastructure/security/distributedRateLimit", () => ({
  isDistributedRateLimited: vi.fn(async () => mockRateLimit.blocked),
}));

vi.mock("@/infrastructure/cache/dashboardCache", () => ({
  invalidateDashboardCache: mockInvalidateDashboard,
}));

import { getLocalDateString } from "@/shared/utils/dateUtils";
import { consumeDailyCounterQuota } from "@/infrastructure/security/telemetryGuard";
import {
  GET as getPvpHistory,
  POST as postPvpSubmit,
} from "@/app/api/pvp/match-submit/route";
import { POST as postPvpRoom } from "@/app/api/pvp/room/route";
import { POST as postGamesRecord } from "@/app/api/games/record/route";
import {
  GET as getStudyRooms,
  POST as postStudyRoom,
} from "@/app/api/study-rooms/route";
import { POST as postStudyRoomMember } from "@/app/api/study-rooms/[id]/members/route";
import { POST as postStudyRoomMessage } from "@/app/api/study-rooms/[id]/messages/route";
import {
  GET as getStudyRoomSignals,
  POST as postStudyRoomSignal,
} from "@/app/api/study-rooms/[id]/signal/route";

describe("Games, PvP & Study Rooms P0 Security, Anti-Cheat & Fail-Closed 503", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSharedMemory.clear();
    mockAuth.userId = null;
    mockRateLimit.blocked = false;
  });

  it("GPR-01 (PvP Match Submit): enforces rate limit, daily +07:00 cap, aggregate lifetime XP & 503 outage", async () => {
    mockAuth.userId = "user_pvp_1";

    // Rate-limited
    mockRateLimit.blocked = true;
    const rlRes = await postPvpSubmit(
      new NextRequest("http://localhost/api/pvp/match-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opponent: "Bot Alpha",
          userScore: 8,
          oppScore: 4,
          result: "WIN",
          durationSeconds: 60,
        }),
      })
    );
    expect(rlRes.status).toBe(429);
    expect(rlRes.headers.get("Cache-Control")).toContain("no-store");
    mockRateLimit.blocked = false;

    // Pre-seed today's PvP quota to 240/250 XP and 95/100 Coins via real helper
    const todayVn = getLocalDateString();
    await consumeDailyCounterQuota("pvp_daily_xp", "user_pvp_1", todayVn, 240, 250);
    await consumeDailyCounterQuota("pvp_daily_coins", "user_pvp_1", todayVn, 95, 100);

    mockPrisma.$transaction.mockImplementationOnce(async (fn: any) =>
      fn({
        matchHistory: {
          create: vi.fn().mockResolvedValueOnce({
            id: "match_1",
            userId: "user_pvp_1",
            result: "WIN",
            userScore: 8,
            xpGained: 10,
          }),
        },
        profile: {
          findUnique: vi.fn().mockResolvedValueOnce({
            id: "user_pvp_1",
            totalXp: 300,
            coins: 100,
            level: 3,
            title: "Word Seeker",
            lastActiveDate: new Date().toISOString().split("T")[0],
            currentStreak: 2,
            longestStreak: 5,
            minutesStudied: 20,
          }),
          update: vi.fn().mockResolvedValueOnce({
            id: "user_pvp_1",
            totalXp: 310,
            coins: 105,
            level: 3,
            title: "Word Seeker",
            currentStreak: 2,
          }),
        },
        dailySkillPractice: { upsert: vi.fn().mockResolvedValueOnce({}) },
      })
    );

    const cappedRes = await postPvpSubmit(
      new NextRequest("http://localhost/api/pvp/match-submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opponent: "Bot Alpha",
          userScore: 8,
          oppScore: 4,
          result: "WIN",
          durationSeconds: 60,
        }),
      })
    );
    const cappedJson = await cappedRes.json();
    expect(cappedRes.status).toBe(200);
    expect(cappedJson.data.xpGained).toBe(10); // Capped by remaining daily quota (250 - 240)
    expect(cappedJson.coinsAwarded).toBe(5); // Capped by remaining daily quota (100 - 95)

    // GET aggregates true lifetime XP & wins even beyond recent slice
    mockPrisma.matchHistory.aggregate.mockResolvedValueOnce({
      _sum: { xpGained: 1250 },
    });
    mockPrisma.matchHistory.findMany.mockResolvedValueOnce([{ id: "m1", xpGained: 50 }]);
    mockPrisma.matchHistory.count
      .mockResolvedValueOnce(15)
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(2);

    const histRes = await getPvpHistory(
      new NextRequest("http://localhost/api/pvp/match-submit")
    );
    const histJson = await histRes.json();
    expect(histRes.status).toBe(200);
    expect(histJson.data.stats.totalXpGained).toBe(1250);
    expect(histJson.data.stats.totalMatches).toBe(15);

    // P1001 fails closed with 503
    mockPrisma.matchHistory.aggregate.mockRejectedValueOnce({ code: "P1001" });
    const outageRes = await getPvpHistory(
      new NextRequest("http://localhost/api/pvp/match-submit")
    );
    expect(outageRes.status).toBe(503);
    expect(outageRes.headers.get("Cache-Control")).toContain("no-store");
  });

  it("GPR-01 (PvP Room): redacts spectator questions/IDs and verifies submit-progress server-side", async () => {
    mockAuth.userId = "host_user";
    mockPrisma.profile.findUnique.mockResolvedValue({
      fullName: "Host Alice",
      avatarUrl: "🦊",
    });

    const createRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          gameMode: "quiz",
          difficulty: "medium",
          questions: [
            {
              question: { id: "q1", word: "apple", definitionVn: "táo" },
              options: [
                { id: "opt_wrong", text: "chuối", isCorrect: false },
                { id: "opt_right", text: "táo", isCorrect: true },
              ],
            },
          ],
        }),
      })
    );
    const created = await createRes.json();
    expect(createRes.status).toBe(200);
    const code = created.room.code;

    // Guest joins
    mockAuth.userId = "guest_user";
    const joinRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", code }),
      })
    );
    expect(joinRes.status).toBe(200);

    // Spectator view redacts questions, hostId, guestId
    mockAuth.userId = "outsider_spectator";
    const spectateRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "get", code }),
      })
    );
    const spectateJson = await spectateRes.json();
    expect(spectateRes.status).toBe(200);
    expect(spectateJson.role).toBe("spectator");
    expect(spectateJson.room.questions).toBeUndefined();
    expect(spectateJson.room.hostId).toBeUndefined();
    expect(spectateJson.room.guestId).toBeUndefined();

    // Host starts room
    mockAuth.userId = "host_user";
    await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", code }),
      })
    );

    // Host sends spoofed isCorrect: true alongside wrong selectedOptionId -> server rejects score gain
    const spoofRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit-progress",
          code,
          questionIndex: 0,
          selectedOptionId: "opt_wrong",
          isCorrect: true,
        }),
      })
    );
    const spoofJson = await spoofRes.json();
    expect(spoofRes.status).toBe(200);
    expect(spoofJson.room.hostScore).toBe(0);

    // DB P1001 fails closed 503 on profile lookup
    mockPrisma.profile.findUnique.mockRejectedValueOnce({ code: "P1001" });
    const createOutageRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create" }),
      })
    );
    expect(createOutageRes.status).toBe(503);
    expect(createOutageRes.headers.get("Cache-Control")).toContain("no-store");
  });

  it("GPR-01b (PvP Room Security): rejects unauthenticated actions (401), hides isCorrect/spelling word, and never trusts client isCorrect", async () => {
    // 1. Unauthenticated caller must get 401 on create / join / get / submit-progress
    mockAuth.userId = null;
    for (const payload of [
      { action: "create", gameMode: "quiz" },
      { action: "join", code: "12345" },
      { action: "get", code: "12345" },
      { action: "submit-progress", code: "12345", questionIndex: 0, isCorrect: true },
    ]) {
      const res = await postPvpRoom(
        new NextRequest("http://localhost/api/pvp/room", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      );
      expect(res.status).toBe(401);
    }

    // 2. Host creates quiz room: response must NOT expose options[].isCorrect
    mockAuth.userId = "sec_host_1";
    mockPrisma.profile.findUnique.mockResolvedValue({
      fullName: "Host Sec",
      avatarEmoji: "🦊",
      level: 3,
    });
    const createRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          gameMode: "quiz",
          difficulty: "easy",
          questions: [
            {
              question: { id: "q1", word: "apple", meaning: "táo" },
              options: [
                { id: "opt_wrong", text: "chuối", isCorrect: false },
                { id: "opt_right", text: "táo", isCorrect: true },
              ],
            },
          ],
        }),
      })
    );
    const createdJson = await createRes.json();
    expect(createRes.status).toBe(200);
    for (const opt of createdJson.room.questions[0].options) {
      expect(opt.isCorrect).toBeUndefined();
    }

    // 3. Guest joins and polls get: options[].isCorrect still hidden
    mockAuth.userId = "sec_guest_1";
    const joinRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", code: createdJson.room.code }),
      })
    );
    const joinJson = await joinRes.json();
    expect(joinRes.status).toBe(200);
    for (const opt of joinJson.room.questions[0].options) {
      expect(opt.isCorrect).toBeUndefined();
    }

    // 4. Start room, then Guest tries spoofing isCorrect: true without selectedOptionId/spelledAnswer
    mockAuth.userId = "sec_host_1";
    const startRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", code: createdJson.room.code }),
      })
    );
    const startJson = await startRes.json();
    for (const opt of startJson.room.questions[0].options) {
      expect(opt.isCorrect).toBeUndefined();
    }

    mockAuth.userId = "sec_guest_1";
    const spoofBareRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit-progress",
          code: createdJson.room.code,
          questionIndex: 0,
          isCorrect: true,
        }),
      })
    );
    const spoofBareJson = await spoofBareRes.json();
    expect(spoofBareRes.status).toBe(200);
    expect(spoofBareJson.room.guestScore).toBe(0);
    expect(spoofBareJson.lastTurnResult?.isCorrect).toBe(false);

    // 5. Host picks real correct option without sending isCorrect -> server awards 1 point + reveals correctOptionId
    mockAuth.userId = "sec_host_1";
    const legitimateRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit-progress",
          code: createdJson.room.code,
          questionIndex: 0,
          selectedOptionId: "opt_right",
        }),
      })
    );
    const legitJson = await legitimateRes.json();
    expect(legitJson.room.hostScore).toBe(1);
    expect(legitJson.lastTurnResult?.isCorrect).toBe(true);
    expect(legitJson.lastTurnResult?.correctOptionId).toBe("opt_right");
    for (const opt of legitJson.room.questions[0].options) {
      expect(opt.isCorrect).toBeUndefined();
    }

    // 6. Spelling mode: hides question.word in create/join/get and verifies spelledAnswer server-side
    mockAuth.userId = "sec_host_2";
    const spellCreateRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          gameMode: "spelling",
          difficulty: "easy",
          questions: [
            {
              question: { id: "s1", word: "apple", meaning: "táo" },
              options: [{ id: "opt1", text: "táo", isCorrect: true }],
            },
          ],
        }),
      })
    );
    const spellJson = await spellCreateRes.json();
    expect(spellCreateRes.status).toBe(200);
    expect(spellJson.room.questions[0].question.word).toBe("");
    expect(spellJson.room.questions[0].question.wordLength).toBe(5);
    expect(Array.isArray(spellJson.room.questions[0].question.scrambledLetters)).toBe(true);

    mockAuth.userId = "sec_guest_2";
    await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", code: spellJson.room.code }),
      })
    );
    mockAuth.userId = "sec_host_2";
    await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", code: spellJson.room.code }),
      })
    );

    const spellRightRes = await postPvpRoom(
      new NextRequest("http://localhost/api/pvp/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit-progress",
          code: spellJson.room.code,
          questionIndex: 0,
          spelledAnswer: "Apple",
        }),
      })
    );
    const spellRightJson = await spellRightRes.json();
    expect(spellRightJson.room.hostScore).toBe(1);
    expect(spellRightJson.lastTurnResult?.isCorrect).toBe(true);
  });

  it("GPR-02 (Games Record): rejects invalid gameType 400, enforces daily cap & returns 503 on DB error", async () => {
    mockAuth.userId = "user_game_1";

    const invalidTypeRes = await postGamesRecord(
      new NextRequest("http://localhost/api/games/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameType: "hack_slot_99", score: 500 }),
      })
    );
    expect(invalidTypeRes.status).toBe(400);
    expect(invalidTypeRes.headers.get("Cache-Control")).toContain("no-store");

    // Exhaust daily game quota via real helper
    const todayVn = getLocalDateString();
    await consumeDailyCounterQuota("games_daily_xp", "user_game_1", todayVn, 300, 300);
    await consumeDailyCounterQuota("games_daily_coins", "user_game_1", todayVn, 75, 75);

    mockPrisma.$transaction.mockImplementationOnce(async (fn: any) =>
      fn({
        profile: {
          findUnique: vi.fn().mockResolvedValueOnce({
            id: "user_game_1",
            totalXp: 100,
            coins: 20,
            level: 1,
            lastActiveDate: todayVn,
            currentStreak: 1,
            longestStreak: 1,
            minutesStudied: 5,
          }),
          update: vi.fn().mockResolvedValueOnce({
            id: "user_game_1",
            totalXp: 100,
            coins: 20,
            level: 1,
            currentStreak: 1,
          }),
        },
        dailySkillPractice: { upsert: vi.fn().mockResolvedValueOnce({}) },
      })
    );

    const quotaRes = await postGamesRecord(
      new NextRequest("http://localhost/api/games/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameType: "wordlink",
          score: 500,
          wordsCompleted: 8,
          durationSeconds: 30,
        }),
      })
    );
    const quotaJson = await quotaRes.json();
    expect(quotaRes.status).toBe(200);
    expect(quotaJson.dailyQuotaReached).toBe(true);
    expect(quotaJson.data.xpGained).toBe(0);
    expect(quotaJson.data.coinsGained).toBe(0);

    // P1001 fails closed 503
    mockPrisma.$transaction.mockRejectedValueOnce({ code: "P1001" });
    const outageRes = await postGamesRecord(
      new NextRequest("http://localhost/api/games/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameType: "memory",
          score: 200,
          wordsCompleted: 4,
          durationSeconds: 35,
        }),
      })
    );
    expect(outageRes.status).toBe(503);
    expect(outageRes.headers.get("Cache-Control")).toContain("no-store");
  });

  it("GPR-03 (Study Rooms): requires auth 401, omits private outsider rooms & createdById, enforces capacity tx, @AI cap, WebRTC member checks & 503", async () => {
    // Unauthenticated GET -> 401
    mockAuth.userId = null;
    const unauthRes = await getStudyRooms(
      new NextRequest("http://localhost/api/study-rooms")
    );
    expect(unauthRes.status).toBe(401);
    expect(unauthRes.headers.get("Cache-Control")).toContain("no-store");

    // Authenticated GET excludes outsider private rooms & never exposes createdById
    mockAuth.userId = "viewer_1";
    mockPrisma.studyRoom.findMany.mockResolvedValueOnce([
      {
        id: "room_public",
        name: "TOEIC 800",
        description: "Practice",
        category: "TOEIC",
        maxMembers: 10,
        isPrivate: false,
        createdById: "creator_1",
        passcode: null,
        accentColor: "blue",
        createdAt: new Date(),
        creator: {
          fullName: "Creator A",
          username: "creator_a",
          avatarUrl: null,
          level: 5,
        },
        members: [],
        _count: { members: 2 },
      },
      {
        id: "room_secret_outsider",
        name: "Private VIP",
        description: "Secret",
        category: "IELTS",
        maxMembers: 10,
        isPrivate: true,
        createdById: "creator_1",
        passcode: null,
        accentColor: "indigo",
        createdAt: new Date(),
        creator: {
          fullName: "Creator A",
          username: "creator_a",
          avatarUrl: null,
          level: 5,
        },
        members: [],
        _count: { members: 1 },
      },
    ]);
    const listRes = await getStudyRooms(
      new NextRequest("http://localhost/api/study-rooms")
    );
    const listJson = await listRes.json();
    expect(listRes.status).toBe(200);
    expect(listJson.rooms.map((r: any) => r.id)).toEqual(["room_public"]);
    expect("createdById" in listJson.rooms[0]).toBe(false);
    expect(listRes.headers.get("Cache-Control")).toContain("no-store");

    // Private room short passcode rejected 400
    mockAuth.userId = "creator_1";
    const badPassRes = await postStudyRoom(
      new NextRequest("http://localhost/api/study-rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Private Room",
          isPrivate: true,
          passcode: "12",
        }),
      })
    );
    expect(badPassRes.status).toBe(400);

    // Join rejects full room inside $transaction (409)
    mockAuth.userId = "joiner_1";
    mockPrisma.studyRoom.findUnique.mockResolvedValueOnce({
      id: "room_full",
      isPrivate: false,
      passcode: null,
      maxMembers: 2,
    });
    mockPrisma.$transaction.mockImplementationOnce(async (fn: any) =>
      fn({
        studyRoomMember: {
          findUnique: vi.fn().mockResolvedValueOnce(null),
          count: vi.fn().mockResolvedValueOnce(2),
          upsert: vi.fn(),
        },
      })
    );
    const fullRes = await postStudyRoomMember(
      new NextRequest("http://localhost/api/study-rooms/room_full/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join" }),
      }),
      { params: Promise.resolve({ id: "room_full" }) }
    );
    expect(fullRes.status).toBe(409);

    // Message blocks non-member (403)
    mockPrisma.studyRoom.findUnique.mockResolvedValueOnce({
      id: "room_open",
      creatorId: "someone_else",
    });
    mockPrisma.studyRoomMember.findUnique.mockResolvedValueOnce(null);
    const outsiderMsgRes = await postStudyRoomMessage(
      new NextRequest("http://localhost/api/study-rooms/room_open/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "Hello" }),
      }),
      { params: Promise.resolve({ id: "room_open" }) }
    );
    expect(outsiderMsgRes.status).toBe(403);

    // @AI daily cap (15/day) returns system limit message without calling fetch
    const todayVn = getLocalDateString();
    await consumeDailyCounterQuota("study_room_ai", "joiner_1", todayVn, 15, 15);
    mockPrisma.studyRoom.findUnique.mockResolvedValueOnce({
      id: "room_open",
      creatorId: "someone_else",
      name: "Room Open",
      category: "TOEIC",
    });
    mockPrisma.studyRoomMember.findUnique.mockResolvedValueOnce({
      id: "m1",
      userId: "joiner_1",
    });
    mockPrisma.profile.findUnique.mockResolvedValueOnce({
      id: "joiner_1",
      fullName: "Joiner",
    });
    mockPrisma.roomMessage.create
      .mockResolvedValueOnce({
        id: "msg_user",
        userId: "joiner_1",
        content: "@AI help",
        isAi: false,
      })
      .mockResolvedValueOnce({
        id: "msg_ai_limit",
        userId: "joiner_1",
        content: "limit",
        isAi: true,
      });

    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    const aiQuotaRes = await postStudyRoomMessage(
      new NextRequest("http://localhost/api/study-rooms/room_open/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "@AI explain procrastinate" }),
      }),
      { params: Promise.resolve({ id: "room_open" }) }
    );
    const aiQuotaJson = await aiQuotaRes.json();
    expect(aiQuotaRes.status).toBe(200);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(aiQuotaJson.aiMessage.isAi).toBe(true);
    vi.unstubAllGlobals();

    // Signal: rejects oversized payload 413, self-signal 400, non-member target 403, DB outage 503
    const bigSigRes = await postStudyRoomSignal(
      new NextRequest("http://localhost/api/study-rooms/room_open/signal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetId: "peer_2",
          type: "offer",
          payload: { sdp: "x".repeat(17000) },
        }),
      }),
      { params: Promise.resolve({ id: "room_open" }) }
    );
    expect(bigSigRes.status).toBe(413);

    const selfSigRes = await postStudyRoomSignal(
      new NextRequest("http://localhost/api/study-rooms/room_open/signal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetId: "joiner_1",
          type: "offer",
          payload: { sdp: "ok" },
        }),
      }),
      { params: Promise.resolve({ id: "room_open" }) }
    );
    expect(selfSigRes.status).toBe(400);

    mockPrisma.studyRoom.findUnique.mockResolvedValueOnce({
      id: "room_open",
      creatorId: "owner_x",
    });
    mockPrisma.studyRoomMember.findUnique
      .mockResolvedValueOnce({ id: "m_sender" })
      .mockResolvedValueOnce(null);
    const badTargetRes = await postStudyRoomSignal(
      new NextRequest("http://localhost/api/study-rooms/room_open/signal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetId: "intruder_9",
          type: "offer",
          payload: { sdp: "ok" },
        }),
      }),
      { params: Promise.resolve({ id: "room_open" }) }
    );
    expect(badTargetRes.status).toBe(403);

    // GET signal P1001 fails closed 503
    mockPrisma.studyRoom.findUnique.mockRejectedValueOnce({ code: "P1001" });
    const sigOutageRes = await getStudyRoomSignals(
      new NextRequest("http://localhost/api/study-rooms/room_open/signal"),
      { params: Promise.resolve({ id: "room_open" }) }
    );
    expect(sigOutageRes.status).toBe(503);
    expect(sigOutageRes.headers.get("Cache-Control")).toContain("no-store");
  });
});
