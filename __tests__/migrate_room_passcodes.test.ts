// @vitest-environment node
import crypto from "crypto";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { verifyRoomPasscode } from "@/infrastructure/security/roomPasscode";
import {
  classifyRoomPasscode,
  migrateRoomPasscodes,
  parseMigrateCliArgs,
} from "@/scripts/migrate-room-passcodes";

describe("Việc C — scripts/migrate-room-passcodes.ts", () => {
  const legacyH1 =
    "h1:" +
    crypto
      .createHash("sha256")
      .update("xp_voca_room_pass:old_pass")
      .digest("base64url")
      .slice(0, 44);
  const existingS2 = "s2:AAAAAAAAAAAAAAAAAAAAAA:BBBBBBBBBBBBBBBBBBBBBB";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("parses --dry-run and batch flags safely", () => {
    expect(parseMigrateCliArgs([])).toEqual({ dryRun: false, batchSize: 100 });
    expect(parseMigrateCliArgs(["--dry-run"])).toEqual({ dryRun: true, batchSize: 100 });
    expect(parseMigrateCliArgs(["--dry-run", "--batch-size=50"])).toEqual({
      dryRun: true,
      batchSize: 50,
    });
  });

  it("classifies empty, s2:, h1:, and plaintext passcodes accurately", () => {
    expect(classifyRoomPasscode(null)).toBe("empty");
    expect(classifyRoomPasscode("")).toBe("empty");
    expect(classifyRoomPasscode(existingS2)).toBe("s2");
    expect(classifyRoomPasscode(legacyH1)).toBe("h1");
    expect(classifyRoomPasscode("plain1234")).toBe("plaintext");
  });

  it("--dry-run counts legacy plaintext & h1 records across batches without modifying DB", async () => {
    const rooms = [
      { id: "100001", passcode: "plainRoom1" },
      { id: "100002", passcode: legacyH1 },
      { id: "100003", passcode: existingS2 },
      { id: "100004", passcode: "  plainRoom2  " },
    ];

    const findMany = vi.fn(async ({ take, cursor }: any) => {
      const startIndex = cursor ? rooms.findIndex((r) => r.id === cursor.id) + 1 : 0;
      return rooms.slice(startIndex, startIndex + take);
    });
    const updateMany = vi.fn(async () => ({ count: 1 }));

    const summary = await migrateRoomPasscodes(
      { studyRoom: { findMany, updateMany } } as any,
      { dryRun: true, batchSize: 2, logger: { log: vi.fn(), warn: vi.fn() } }
    );

    expect(findMany).toHaveBeenCalledTimes(3);
    expect(updateMany).not.toHaveBeenCalled();
    expect(summary).toEqual({
      dryRun: true,
      totalScanned: 4,
      alreadyS2: 1,
      plaintextFound: 2,
      legacyH1Found: 1,
      migrated: 0,
      skippedH1: 1,
      skippedConcurrent: 0,
      emptySkipped: 0,
    });
  });

  it("live run migrates plaintext passcodes to verifiable s2: via CAS updateMany and preserves h1: safely", async () => {
    const stored = new Map<string, string>([
      ["200001", "secretPlain77"],
      ["200002", legacyH1],
      ["200003", existingS2],
      ["200004", "concurrentRoom"],
    ]);

    const roomsList = Array.from(stored.entries()).map(([id, passcode]) => ({ id, passcode }));
    const findMany = vi.fn(async ({ take, cursor }: any) => {
      const startIndex = cursor ? roomsList.findIndex((r) => r.id === cursor.id) + 1 : 0;
      return roomsList.slice(startIndex, startIndex + take);
    });
    const updateMany = vi.fn(async ({ where, data }: any) => {
      // Simulate room 200004 upgraded concurrently during migration
      if (where.id === "200004") {
        return { count: 0 };
      }
      if (stored.get(where.id) === where.passcode) {
        stored.set(where.id, data.passcode);
        return { count: 1 };
      }
      return { count: 0 };
    });

    const summary = await migrateRoomPasscodes(
      { studyRoom: { findMany, updateMany } } as any,
      { dryRun: false, batchSize: 10, logger: { log: vi.fn(), warn: vi.fn() } }
    );

    expect(summary).toEqual({
      dryRun: false,
      totalScanned: 4,
      alreadyS2: 1,
      plaintextFound: 2,
      legacyH1Found: 1,
      migrated: 1,
      skippedH1: 1,
      skippedConcurrent: 1,
      emptySkipped: 0,
    });

    // Plaintext row 200001 is now verifiable s2: (<= 50 chars)
    const migratedHash = stored.get("200001")!;
    expect(migratedHash).toMatch(/^s2:[A-Za-z0-9_-]{22}:[A-Za-z0-9_-]{22}$/);
    expect(migratedHash.length).toBeLessThanOrEqual(50);
    expect(verifyRoomPasscode("secretPlain77", migratedHash)).toBe(true);

    // h1: row 200002 was NOT corrupted by double-hashing
    expect(stored.get("200002")).toBe(legacyH1);
    expect(verifyRoomPasscode("old_pass", stored.get("200002")!)).toBe(true);
  });
});
