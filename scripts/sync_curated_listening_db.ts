import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { syncCuratedListeningLessons } from "../features/listening/utils/canonicalListeningDbSync";

function readDatabaseUrlFromEnvFile(envFileName: string): string {
  const fullPath = path.resolve(process.cwd(), envFileName);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing env file: ${envFileName}`);
  }
  const raw = fs.readFileSync(fullPath, "utf8");
  const match = raw.match(/^DATABASE_URL\s*=\s*"?([^"\r\n]+)"?/m);
  if (!match?.[1]) {
    throw new Error(`Missing DATABASE_URL in ${envFileName}`);
  }
  const parsed = new URL(match[1].trim());
  if (parsed.searchParams.get("sslmode") === "require") {
    parsed.searchParams.set("sslmode", "verify-full");
  }
  return parsed.toString();
}

async function main() {
  const useProd = process.argv.includes("--prod");
  const dryRun = process.argv.includes("--dry-run");
  const envFile = useProd ? ".env" : ".env.local";
  const connStr = readDatabaseUrlFromEnvFile(envFile);
  const host = new URL(connStr).hostname;

  const pool = new Pool({
    connectionString: connStr,
    max: 5,
    idleTimeoutMillis: 2000,
    connectionTimeoutMillis: 15000,
  });
  const prisma = new PrismaClient({
    adapter: new PrismaPg(pool, { disposeExternalPool: true }),
  });

  try {
    console.log(
      `[sync-curated-listening] Target=${envFile} (${host}) dryRun=${dryRun}`
    );
    if (!dryRun && (useProd || process.argv.includes("--ensure-quizzes-column"))) {
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "listening_lessons" ADD COLUMN IF NOT EXISTS "quizzes" JSONB;`
      );
    }
    const summary = await syncCuratedListeningLessons(prisma, {
      dryRun,
      pruneUnusedLegacyDuplicates: true,
    });
    console.log("[sync-curated-listening] Result:", JSON.stringify(summary));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("[sync-curated-listening] Failed:", err?.message || err);
  process.exit(1);
});
