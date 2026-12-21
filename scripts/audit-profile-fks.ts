import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  extractProfileFkSqlTablesFromSchema,
  findUnhandledProfileFkTables,
  queryProfileFkSqlTablesFromPostgres,
} from "../features/account/services/profileRelationAudit";

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const schemaOnly = args.includes("--schema");
  const schemaPath = path.resolve(process.cwd(), "prisma", "schema.prisma");
  const schemaSource = fs.readFileSync(schemaPath, "utf8");
  const schemaTables = extractProfileFkSqlTablesFromSchema(schemaSource);

  let inspectedTables = schemaTables;
  let sourceLabel = "prisma/schema.prisma";

  if (!schemaOnly && process.env.DATABASE_URL?.trim()) {
    const { PrismaClient } = await import("@prisma/client");
    const prisma = new PrismaClient();
    try {
      inspectedTables = await queryProfileFkSqlTablesFromPostgres((sql) =>
        prisma.$queryRawUnsafe<Array<{ table_name: string }>>(sql)
      );
      sourceLabel = "PostgreSQL information_schema";
    } finally {
      await prisma.$disconnect();
    }
  }

  const unhandled = findUnhandledProfileFkTables(inspectedTables);
  console.log(
    `[audit-profile-fks] source=${sourceLabel} totalTables=${inspectedTables.length} unhandled=${unhandled.length}`
  );
  if (unhandled.length > 0) {
    console.error(`[audit-profile-fks] Bảng FK chưa được xử lý trong deleteUserAccount: ${unhandled.join(", ")}`);
    process.exit(1);
  }
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(path.resolve(entry)).href) {
  main().catch((err) => {
    console.error("[audit-profile-fks] Failed:", err);
    process.exit(1);
  });
}
