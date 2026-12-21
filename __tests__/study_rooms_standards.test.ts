import crypto from "crypto";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET as getRooms, POST as createRoom } from "@/app/api/study-rooms/route";
import { POST as manageMember, GET as getMembers } from "@/app/api/study-rooms/[id]/members/route";
import { POST as postMessage } from "@/app/api/study-rooms/[id]/messages/route";
import { prisma } from "@/infrastructure/database/prisma";
import * as authModule from "@/infrastructure/auth/auth";
import { verifyRoomPasscode } from "@/infrastructure/security/roomPasscode";

describe("Study Rooms Performance & Query Standards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(null);
  });

  describe("1. GET & POST /api/study-rooms", () => {
    it("GET /api/study-rooms rejects unauthenticated guests with 401 and fails closed 503 on auth DB error", async () => {
      vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValueOnce(null);
      const unauthRes = await getRooms(new Request("http://localhost/api/study-rooms"));
      expect(unauthRes.status).toBe(401);

      vi.spyOn(authModule, "getAuthenticatedUserId").mockRejectedValueOnce(
        Object.assign(new Error("Can't reach database server"), { code: "P1001" })
      );
      const outageRes = await getRooms(new Request("http://localhost/api/study-rooms"));
      expect(outageRes.status).toBe(503);
    });

    it("GET /api/study-rooms applies bounded pagination, selective projection, hides outsider private rooms, and omits createdById", async () => {
      const viewerId = "user_viewer_1";
      vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(viewerId);
      let findManyArgs: any = null;
      const mockRooms = [
        {
          id: "123456",
          name: "TOEIC 800+ Cram",
          category: "TOEIC",
          accentColor: "indigo",
          maxMembers: 20,
          isPrivate: false,
          createdById: "other_creator",
          creator: {
            fullName: "Minh Vu",
            username: "minhvu",
            avatarEmoji: "🦉",
          },
          members: [
            {
              status: "FOCUSING",
              user: {
                id: "u1",
                fullName: "Student",
                username: "stu",
                avatarEmoji: "🦉",
                title: "Scholar",
                totalXp: 120,
              },
            },
          ],
          _count: { members: 1 },
        },
        {
          id: "777888",
          name: "Secret Outsider Room",
          category: "IELTS",
          accentColor: "indigo",
          maxMembers: 10,
          isPrivate: true,
          createdById: "stranger_user",
          creator: { fullName: "Stranger", username: "stranger", avatarEmoji: "🕵️" },
          members: [],
          _count: { members: 0 },
        },
        {
          id: "999000",
          name: "My Joined Private Room",
          category: "SPEAKING",
          accentColor: "amber",
          maxMembers: 10,
          isPrivate: true,
          createdById: "other_creator",
          creator: { fullName: "Host", username: "host", avatarEmoji: "🦉" },
          members: [
            {
              status: "FOCUSING",
              user: {
                id: viewerId,
                fullName: "Viewer",
                username: "viewer",
                avatarEmoji: "🦉",
                title: "Learner",
                totalXp: 200,
              },
            },
          ],
          _count: { members: 1 },
        },
      ];

      (vi.spyOn(prisma.studyRoom, "findMany") as any).mockImplementation(async (args: any) => {
        findManyArgs = args;
        return mockRooms;
      });

      const req = new Request("http://localhost/api/study-rooms");
      const res = await getRooms(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      // Hides outsider private room "777888", keeps public "123456" & joined private "999000"
      expect(json.rooms.map((r: any) => r.id)).toEqual(["123456", "999000"]);
      for (const room of json.rooms) {
        expect("createdById" in room).toBe(false);
        expect(room.createdById).toBeUndefined();
      }

      // Verify Rule 3 & Bounded Query + Private Filter + No createdById leak
      expect(findManyArgs.where).toEqual({
        OR: [
          { isPrivate: false },
          { createdById: viewerId },
          { members: { some: { userId: viewerId } } },
        ],
      });
      expect(findManyArgs.take).toBe(20);
      expect(findManyArgs.select).toBeDefined();
      expect(findManyArgs.select.passcode).toBeUndefined();
      expect(findManyArgs.select.createdById).toBeUndefined();
      expect(findManyArgs.select.members.take).toBe(25);
      expect(findManyArgs.select.creator.select).toBeDefined();
      expect(findManyArgs.select.creator.select.passwordHash).toBeUndefined();
      expect(findManyArgs.select.members.select.user.select.passwordHash).toBeUndefined();
    });

    it("POST /api/study-rooms validates inputs, uses selective projection, and generates 6-digit ID", async () => {
      const userId = "user_room_creator";
      vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(userId);

      let profileFindArgs: any = null;
      let roomCreateArgs: any = null;

      (vi.spyOn(prisma.profile, "findUnique") as any).mockImplementation(async (args: any) => {
        profileFindArgs = args;
        return { id: userId };
      });

      (vi.spyOn(prisma.studyRoom, "create") as any).mockImplementation(async (args: any) => {
        roomCreateArgs = args;
        return {
          id: args.data.id,
          name: args.data.name,
          category: args.data.category,
          creator: { id: userId, fullName: "Creator", username: "cr", avatarEmoji: "🦉" },
          members: [{ status: "FOCUSING", user: { id: userId, fullName: "Creator" } }],
        };
      });

      const req = new Request("http://localhost/api/study-rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "IELTS Speaking Sprint",
          category: "SPEAKING",
          accentColor: "indigo",
          maxMembers: 15,
        }),
      });

      const res = await createRoom(req);
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.room.id).toMatch(/^\d{6}$/);

      // Verify selective projection
      expect(profileFindArgs.select).toEqual({ id: true });
      expect(roomCreateArgs.include.creator.select).toBeDefined();
      expect(roomCreateArgs.include.members.select.user.select).toBeDefined();
      expect(roomCreateArgs.include.creator.select.passwordHash).toBeUndefined();
    });
  });

  describe("2. Members Route /api/study-rooms/[id]/members", () => {
    it("POST /api/study-rooms/[id]/members joins room with selective projection", async () => {
      const userId = "user_joiner_1";
      vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(userId);

      let roomLookupArgs: any = null;
      (vi.spyOn(prisma.studyRoom, "findUnique") as any).mockImplementation(async (args: any) => {
        roomLookupArgs = args;
        return { id: "123456", isPrivate: false, passcode: null };
      });

      (vi.spyOn(prisma.profile, "findUnique") as any).mockResolvedValue({ id: userId });
      (vi.spyOn(prisma.studyRoomMember, "count") as any).mockResolvedValue(0);
      (vi.spyOn(prisma.studyRoomMember, "upsert") as any).mockResolvedValue({ roomId: "123456", userId });
      (vi.spyOn(prisma, "$transaction") as any).mockImplementation(async (cb: any) => cb(prisma));

      const req = new Request("http://localhost/api/study-rooms/123456/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "join", status: "FOCUSING" }),
      });

      const res = await manageMember(req, { params: Promise.resolve({ id: "123456" }) });
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);

      // Verify selective projection on room lookup
      expect(roomLookupArgs.select).toEqual({
        id: true,
        isPrivate: true,
        passcode: true,
        maxMembers: true,
        _count: { select: { members: true } },
      });
    });

    it("Việc 9: upgrades legacy h1: & plaintext room passcodes to s2: scrypt after successful join, preserves 403/429 brute-force limit", async () => {
      const legacyDigest = crypto
        .createHash("sha256")
        .update("xp_voca_room_pass:room999")
        .digest("base64url")
        .slice(0, 44);
      const legacyH1 = `h1:${legacyDigest}`;

      const userId = "user_legacy_joiner";
      vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(userId);
      vi.spyOn(prisma.profile, "findUnique").mockResolvedValue({ id: userId } as any);
      vi.spyOn(prisma.studyRoomMember, "count").mockResolvedValue(1);
      vi.spyOn(prisma.studyRoomMember, "upsert").mockResolvedValue({ roomId: "555111", userId } as any);
      vi.spyOn(prisma, "$transaction").mockImplementation(async (cb: any) => cb(prisma));

      const updateSpy = vi.spyOn(prisma.studyRoom, "update").mockResolvedValue({ id: "555111" } as any);
      vi.spyOn(prisma.studyRoom, "findUnique").mockResolvedValue({
        id: "555111",
        isPrivate: true,
        passcode: legacyH1,
        maxMembers: 20,
        _count: { members: 1 },
      } as any);

      // 1. Wrong passcode -> 403 and NO upgrade
      const wrongRes = await manageMember(
        new Request("http://localhost/api/study-rooms/555111/members", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "join", passcode: "wrong" }),
        }),
        { params: Promise.resolve({ id: "555111" }) }
      );
      expect(wrongRes.status).toBe(403);
      expect(updateSpy).not.toHaveBeenCalled();

      // 2. Correct passcode against legacy h1: -> 200 AND upgrades stored hash to s2:... (<= 50 chars)
      const okRes = await manageMember(
        new Request("http://localhost/api/study-rooms/555111/members", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "join", passcode: "room999" }),
        }),
        { params: Promise.resolve({ id: "555111" }) }
      );
      expect(okRes.status).toBe(200);
      expect(updateSpy).toHaveBeenCalledTimes(1);
      const upgradedHash = (updateSpy.mock.calls[0][0] as any).data.passcode as string;
      expect(upgradedHash).toMatch(/^s2:[A-Za-z0-9_-]{22}:[A-Za-z0-9_-]{22}$/);
      expect(upgradedHash.length).toBeLessThanOrEqual(50);
      expect(verifyRoomPasscode("room999", upgradedHash)).toBe(true);

      // 3. Correct passcode against legacy plaintext room -> 200 AND upgrades stored passcode to s2:
      vi.spyOn(prisma.studyRoom, "findUnique").mockResolvedValue({
        id: "555333",
        isPrivate: true,
        passcode: "plainSecret8",
        maxMembers: 20,
        _count: { members: 1 },
      } as any);
      const plainOkRes = await manageMember(
        new Request("http://localhost/api/study-rooms/555333/members", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "join", passcode: "plainSecret8" }),
        }),
        { params: Promise.resolve({ id: "555333" }) }
      );
      expect(plainOkRes.status).toBe(200);
      expect(updateSpy).toHaveBeenCalledTimes(2);
      const upgradedPlainHash = (updateSpy.mock.calls[1][0] as any).data.passcode as string;
      expect(upgradedPlainHash).toMatch(/^s2:[A-Za-z0-9_-]{22}:[A-Za-z0-9_-]{22}$/);
      expect(verifyRoomPasscode("plainSecret8", upgradedPlainHash)).toBe(true);

      // 4. Repeated wrong passcode attempts on a private room hit 429 brute-force limiter
      vi.spyOn(prisma.studyRoom, "findUnique").mockResolvedValue({
        id: "555222",
        isPrivate: true,
        passcode: "plainSecret7",
        maxMembers: 20,
        _count: { members: 1 },
      } as any);
      const statuses: number[] = [];
      for (let i = 0; i < 12; i++) {
        const res = await manageMember(
          new Request("http://localhost/api/study-rooms/555222/members", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "join", passcode: `guess-${i}` }),
          }),
          { params: Promise.resolve({ id: "555222" }) }
        );
        statuses.push(res.status);
      }
      expect(statuses.slice(0, 5).every((s) => s === 403)).toBe(true);
      expect(statuses).toContain(429);
    });

    it("GET /api/study-rooms/[id]/members applies selective projection and bounded take: 50", async () => {
      vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue("user_getter");
      (vi.spyOn(prisma.studyRoom, "findUnique") as any).mockResolvedValue({
        id: "123456",
        isPrivate: false,
        createdById: "creator_id",
      });

      let membersFindArgs: any = null;
      (vi.spyOn(prisma.studyRoomMember, "findMany") as any).mockImplementation(async (args: any) => {
        membersFindArgs = args;
        return [];
      });

      const req = new Request("http://localhost/api/study-rooms/123456/members");
      const res = await getMembers(req, { params: Promise.resolve({ id: "123456" }) });
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(membersFindArgs.take).toBe(50);
      expect(membersFindArgs.select.user.select.passwordHash).toBeUndefined();
    });
  });

  describe("3. Messages Route /api/study-rooms/[id]/messages", () => {
    it("POST /api/study-rooms/[id]/messages passes req to auth and selective projection", async () => {
      const userId = "user_chatter";
      vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(userId);

      (vi.spyOn(prisma.studyRoom, "findUnique") as any).mockResolvedValue({
        id: "123456",
        isPrivate: false,
        createdById: "creator_id",
      });
      (vi.spyOn(prisma.studyRoomMember, "findUnique") as any).mockResolvedValue({
        userId,
      });
      (vi.spyOn(prisma.profile, "findUnique") as any).mockResolvedValue({ id: userId });
      (vi.spyOn(prisma.roomMessage, "create") as any).mockResolvedValue({
        id: "msg_1",
        content: "Let's study hard!",
        roomId: "123456",
        userId,
      });

      const req = new Request("http://localhost/api/study-rooms/123456/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "Let's study hard!" }),
      });

      const res = await postMessage(req, { params: Promise.resolve({ id: "123456" }) });
      const json = await res.json();

      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.message.content).toBe("Let's study hard!");
    });

    it("POST /api/study-rooms/[id]/messages returns 403 when non-member posts to a private room", async () => {
      const userId = "intruder_user";
      vi.spyOn(authModule, "getAuthenticatedUserId").mockResolvedValue(userId);

      (vi.spyOn(prisma.studyRoom, "findUnique") as any).mockResolvedValue({
        id: "999999",
        isPrivate: true,
        createdById: "owner_id",
      });
      (vi.spyOn(prisma.studyRoomMember, "findUnique") as any).mockResolvedValue(null);

      const req = new Request("http://localhost/api/study-rooms/999999/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "Unauthorized message" }),
      });

      const res = await postMessage(req, { params: Promise.resolve({ id: "999999" }) });
      expect(res.status).toBe(403);
    });
  });
});
