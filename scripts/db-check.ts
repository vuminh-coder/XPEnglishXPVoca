import fs from "node:fs";
import path from "node:path";
import { loadLocalEnvFiles } from "../infrastructure/database/envLoader";
import {
  analyzeSchemaDrift,
  formatSchemaDriftReport,
  parseMigrationFolderSpecs,
  parsePrismaSchemaTables,
  sanitizeSecretOutput,
} from "../infrastructure/database/schemaDriftChecker";

function ensureEnvLoaded(): void {
  loadLocalEnvFiles(process.cwd(), process.env);
}

async function main() {
  ensureEnvLoaded();

  if (!process.env.DATABASE_URL?.trim()) {
    console.error("[db:check] Thiếu biến môi trường DATABASE_URL (chưa nạp từ .env hoặc shell).");
    process.exit(1);
  }

  const schemaPath = path.join(process.cwd(), "prisma/schema.prisma");
  const migrationsDir = path.join(process.cwd(), "prisma/migrations");
  const schemaSource = fs.readFileSync(schemaPath, "utf8");
  const expectedTables = parsePrismaSchemaTables(schemaSource);
  const migrations = parseMigrationFolderSpecs(migrationsDir);

  const { prisma } = await import("../infrastructure/database/prisma");
  const jsonMode = process.argv.includes("--json");

  try {
    const columnRows = await prisma.$queryRawUnsafe<
      Array<{ table_name: string; column_name: string }>
    >(
      `SELECT table_name::text AS table_name, column_name::text AS column_name
       FROM information_schema.columns
       WHERE table_schema = current_schema()
       ORDER BY table_name, ordinal_position`
    );

    const indexRows = await prisma.$queryRawUnsafe<
      Array<{ tablename: string; indexname: string }>
    >(
      `SELECT tablename::text AS tablename, indexname::text AS indexname
       FROM pg_indexes
       WHERE schemaname = current_schema()`
    );

    const regRows = await prisma.$queryRawUnsafe<Array<{ reg: string | null }>>(
      `SELECT to_regclass('_prisma_migrations')::text AS reg`
    );
    const hasMigrationsTable = Boolean(regRows[0]?.reg);

    const appliedMigrationNames = new Set<string>();
    if (hasMigrationsTable) {
      const migRows = await prisma.$queryRawUnsafe<
        Array<{ migration_name: string; finished_at: Date | null; rolled_back_at: Date | null }>
      >(
        `SELECT migration_name, finished_at, rolled_back_at
         FROM "_prisma_migrations"`
      );
      for (const row of migRows) {
        if (row.finished_at && !row.rolled_back_at) {
          appliedMigrationNames.add(row.migration_name);
        }
      }
    }

    const dbColumnsByTable = new Map<string, Set<string>>();
    for (const row of columnRows) {
      let set = dbColumnsByTable.get(row.table_name);
      if (!set) {
        set = new Set<string>();
        dbColumnsByTable.set(row.table_name, set);
      }
      set.add(row.column_name);
    }

    const dbIndexesByTable = new Map<string, Set<string>>();
    for (const row of indexRows) {
      let set = dbIndexesByTable.get(row.tablename);
      if (!set) {
        set = new Set<string>();
        dbIndexesByTable.set(row.tablename, set);
      }
      set.add(row.indexname);
    }

    const report = analyzeSchemaDrift({
      expectedTables,
      migrations,
      dbColumnsByTable,
      dbIndexesByTable,
      hasMigrationsTable,
      appliedMigrationNames,
    });

    if (jsonMode) {
      console.log(sanitizeSecretOutput(JSON.stringify(report, null, 2)));
    } else {
      console.log(formatSchemaDriftReport(report));
    }

    if (report.hasDrift) {
      process.exitCode = 1;
    }
  } finally {
    await prisma.$disconnect().catch(() => {});
  }
}

main().catch((err) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error("[db:check] Lỗi khi kiểm tra schema DB:", sanitizeSecretOutput(msg));
  process.exit(1);
});
