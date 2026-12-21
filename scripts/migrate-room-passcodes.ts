import path from "path";
import { pathToFileURL } from "url";
import { hashRoomPasscode } from "../infrastructure/security/roomPasscode";

export type RoomPasscodeKind = "empty" | "s2" | "h1" | "plaintext";

export interface MigrateCliOptions {
  dryRun: boolean;
  batchSize: number;
  help?: boolean;
}

export interface MigratePasscodeSummary {
  dryRun: boolean;
  totalScanned: number;
  alreadyS2: number;
  plaintextFound: number;
  legacyH1Found: number;
  migrated: number;
  skippedH1: number;
  skippedConcurrent: number;
  emptySkipped: number;
}

export interface RoomPasscodeDbClient {
  studyRoom: {
    findMany: (args: {
      where: { passcode: { not: null } };
      select: { id: true; passcode: true };
      orderBy: { id: "asc" };
      take: number;
      cursor?: { id: string };
      skip?: number;
    }) => Promise<Array<{ id: string; passcode: string | null }>>;
    updateMany: (args: {
      where: { id: string; passcode: string };
      data: { passcode: string };
    }) => Promise<{ count: number }>;
  };
}

export function classifyRoomPasscode(passcode: string | null | undefined): RoomPasscodeKind {
  if (!passcode || !passcode.trim()) {
    return "empty";
  }
  if (passcode.startsWith("s2:")) {
    return "s2";
  }
  if (passcode.startsWith("h1:")) {
    return "h1";
  }
  return "plaintext";
}

export function parseMigrateCliArgs(argv: string[]): MigrateCliOptions {
  const dryRun = argv.includes("--dry-run");
  const help = argv.includes("--help") || argv.includes("-h");
  let batchSize = 100;

  for (const arg of argv) {
    if (arg.startsWith("--batch-size=")) {
      const parsed = Number(arg.slice("--batch-size=".length));
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 1000) {
        batchSize = parsed;
      }
    }
  }

  return help ? { dryRun, batchSize, help: true } : { dryRun, batchSize };
}

/**
 * One-time StudyRoom passcode migration helper.
 * - Counts existing `s2:`, legacy `h1:` (SHA-256), and raw plaintext passcodes.
 * - Converts recoverable plaintext passcodes -> `s2:<salt>:<hash>` (scrypt) via compare-and-swap.
 * - Never corrupts one-way SHA-256 `h1:` hashes (which remain supported and auto-upgrade on join).
 */
export async function migrateRoomPasscodes(
  db: RoomPasscodeDbClient,
  options: {
    dryRun: boolean;
    batchSize?: number;
    logger?: Pick<Console, "log" | "warn">;
  }
): Promise<MigratePasscodeSummary> {
  const batchSize = Math.max(1, Math.min(1000, options.batchSize ?? 100));
  const logger = options.logger ?? console;

  const summary: MigratePasscodeSummary = {
    dryRun: options.dryRun,
    totalScanned: 0,
    alreadyS2: 0,
    plaintextFound: 0,
    legacyH1Found: 0,
    migrated: 0,
    skippedH1: 0,
    skippedConcurrent: 0,
    emptySkipped: 0,
  };

  let cursorId: string | undefined;

  while (true) {
    const batch = await db.studyRoom.findMany({
      where: { passcode: { not: null } },
      select: { id: true, passcode: true },
      orderBy: { id: "asc" },
      take: batchSize,
      ...(cursorId ? { cursor: { id: cursorId }, skip: 1 } : {}),
    });

    if (batch.length === 0) {
      break;
    }

    for (const room of batch) {
      summary.totalScanned += 1;
      const rawPasscode = room.passcode;
      const kind = classifyRoomPasscode(rawPasscode);

      if (kind === "empty") {
        summary.emptySkipped += 1;
        continue;
      }

      if (kind === "s2") {
        summary.alreadyS2 += 1;
        continue;
      }

      if (kind === "h1") {
        summary.legacyH1Found += 1;
        summary.skippedH1 += 1;
        continue;
      }

      // kind === "plaintext"
      summary.plaintextFound += 1;
      if (options.dryRun || !rawPasscode) {
        continue;
      }

      const upgradedHash = hashRoomPasscode(rawPasscode);
      const result = await db.studyRoom.updateMany({
        where: { id: room.id, passcode: rawPasscode },
        data: { passcode: upgradedHash },
      });

      if (result.count > 0) {
        summary.migrated += result.count;
      } else {
        summary.skippedConcurrent += 1;
      }
    }

    if (batch.length < batchSize) {
      break;
    }
    cursorId = batch[batch.length - 1]?.id;
  }

  logger.log(
    `[migrate-room-passcodes] mode=${options.dryRun ? "DRY-RUN" : "LIVE"} scanned=${summary.totalScanned} s2=${summary.alreadyS2} plaintext=${summary.plaintextFound} h1=${summary.legacyH1Found} migrated=${summary.migrated} skippedH1=${summary.skippedH1} skippedConcurrent=${summary.skippedConcurrent}`
  );
  if (summary.legacyH1Found > 0) {
    logger.warn(
      `[migrate-room-passcodes] Phát hiện ${summary.legacyH1Found} phòng dùng "h1:" (SHA-256 một chiều, không thể giải ngược về plaintext để chuyển thẳng sang "s2:"). Các phòng này vẫn vào bình thường và sẽ tự nâng cấp lên "s2:" ở lần join tiếp theo.`
    );
  }

  return summary;
}

async function runCli(): Promise<void> {
  const cli = parseMigrateCliArgs(process.argv.slice(2));
  if (cli.help) {
    console.log(
      "Usage: npx tsx scripts/migrate-room-passcodes.ts [--dry-run] [--batch-size=100]"
    );
    return;
  }

  const { prisma } = await import("../infrastructure/database/prisma");
  try {
    await migrateRoomPasscodes(prisma as unknown as RoomPasscodeDbClient, {
      dryRun: cli.dryRun,
      batchSize: cli.batchSize,
    });
  } finally {
    if (typeof (prisma as unknown as { $disconnect?: () => Promise<void> }).$disconnect === "function") {
      await prisma.$disconnect();
    }
  }
}

function isDirectCliExecution(): boolean {
  const entryPath = process.argv[1];
  if (!entryPath) return false;
  return import.meta.url === pathToFileURL(path.resolve(entryPath)).href;
}

if (isDirectCliExecution()) {
  runCli().catch((err) => {
    console.error("[migrate-room-passcodes] Failed:", err);
    process.exit(1);
  });
}
