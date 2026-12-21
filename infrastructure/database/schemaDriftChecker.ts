import fs from "node:fs";
import path from "node:path";

const PRISMA_SCALAR_TYPES = new Set([
  "String",
  "Int",
  "BigInt",
  "Float",
  "Decimal",
  "Boolean",
  "DateTime",
  "Json",
  "Bytes",
]);

export interface ExpectedTableSpec {
  modelName?: string;
  tableName: string;
  columns: string[];
}

export interface MigrationObjectSpec {
  name: string;
  requiredTables: string[];
  requiredColumns: Array<{ table: string; column: string }>;
  requiredIndexes: Array<{ table: string; index: string }>;
}

export interface UnappliedMigrationEntry {
  name: string;
  reason: "not_in_prisma_migrations" | "missing_objects_without_migrations_table";
  missingDetails: string[];
}

export interface SchemaDriftAnalysisInput {
  expectedTables: ExpectedTableSpec[];
  migrations: MigrationObjectSpec[];
  dbColumnsByTable: Map<string, Set<string>>;
  dbIndexesByTable: Map<string, Set<string>>;
  hasMigrationsTable: boolean;
  appliedMigrationNames: Set<string>;
}

export interface SchemaDriftReport {
  totalExpectedTables: number;
  totalExpectedColumns: number;
  hasMigrationsTable: boolean;
  appliedMigrationsCount: number;
  missingTables: string[];
  missingColumns: string[];
  missingIndexes: string[];
  unappliedMigrations: UnappliedMigrationEntry[];
  hasDrift: boolean;
}

function stripSqlComments(sql: string): string {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split(/\r?\n/)
    .map((line) => line.replace(/--.*$/, ""))
    .join("\n");
}

/**
 * Phân tích prisma/schema.prisma để lấy danh sách bảng thực (qua @@map)
 * và cột thực (qua @map), tự động loại bỏ các relation fields.
 */
export function parsePrismaSchemaTables(schemaSource: string): ExpectedTableSpec[] {
  const lines = schemaSource.split(/\r?\n/).map((line) => line.replace(/\/\/.*$/, "").trim());

  const enumNames = new Set<string>();
  const modelNames = new Set<string>();

  for (const line of lines) {
    const enumMatch = /^enum\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{/.exec(line);
    if (enumMatch) enumNames.add(enumMatch[1]);
    const modelMatch = /^model\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{/.exec(line);
    if (modelMatch) modelNames.add(modelMatch[1]);
  }

  const tables: ExpectedTableSpec[] = [];
  let activeModelName: string | null = null;
  let activeTableName: string | null = null;
  let activeColumns: string[] = [];

  for (const line of lines) {
    if (!line) continue;

    if (!activeModelName) {
      const modelStart = /^model\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{/.exec(line);
      if (modelStart) {
        activeModelName = modelStart[1];
        activeTableName = modelStart[1];
        activeColumns = [];
      }
      continue;
    }

    if (line === "}") {
      tables.push({
        modelName: activeModelName,
        tableName: activeTableName || activeModelName,
        columns: activeColumns,
      });
      activeModelName = null;
      activeTableName = null;
      activeColumns = [];
      continue;
    }

    if (line.startsWith("@@map(")) {
      const mapMatch = /^@@map\(\s*"([^"]+)"\s*\)/.exec(line);
      if (mapMatch) {
        activeTableName = mapMatch[1];
      }
      continue;
    }

    if (line.startsWith("@@")) {
      continue;
    }

    const fieldMatch = /^([A-Za-z_][A-Za-z0-9_]*)\s+([A-Za-z_][A-Za-z0-9_]*(?:\[\]|\?)?)(?:\s+(.*))?$/.exec(
      line
    );
    if (!fieldMatch) continue;

    const [, fieldName, rawType, attrs = ""] = fieldMatch;
    const baseType = rawType.replace(/[?[\]]/g, "");
    const isScalarOrEnum = PRISMA_SCALAR_TYPES.has(baseType) || enumNames.has(baseType);
    if (!isScalarOrEnum || modelNames.has(baseType)) {
      continue;
    }

    const colMapMatch = /@map\(\s*"([^"]+)"\s*\)/.exec(attrs);
    activeColumns.push(colMapMatch ? colMapMatch[1] : fieldName);
  }

  return tables;
}

/**
 * Quét các tệp prisma/migrations/<name>/migration.sql để đối chiếu trạng thái áp dụng.
 */
export function parseMigrationFolderSpecs(migrationsDir: string): MigrationObjectSpec[] {
  if (!fs.existsSync(migrationsDir)) return [];

  const entries = fs
    .readdirSync(migrationsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .sort((a, b) => a.name.localeCompare(b.name));

  const specs: MigrationObjectSpec[] = [];

  for (const entry of entries) {
    const sqlPath = path.join(migrationsDir, entry.name, "migration.sql");
    if (!fs.existsSync(sqlPath)) continue;

    const cleanedSql = stripSqlComments(fs.readFileSync(sqlPath, "utf8"));
    const statements = cleanedSql
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean);

    const requiredTables = new Set<string>();
    const requiredColumns: Array<{ table: string; column: string }> = [];
    const seenCols = new Set<string>();
    const requiredIndexes: Array<{ table: string; index: string }> = [];
    const seenIdx = new Set<string>();

    for (const stmt of statements) {
      const createTableMatch = /^CREATE\s+TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+"([^"]+)"/i.exec(stmt);
      if (createTableMatch) {
        requiredTables.add(createTableMatch[1]);
        continue;
      }

      const createIndexMatch =
        /^CREATE(?:\s+UNIQUE)?\s+INDEX(?:\s+IF\s+NOT\s+EXISTS)?\s+"([^"]+)"\s+ON\s+"([^"]+)"/i.exec(
          stmt
        );
      if (createIndexMatch) {
        const [, indexName, tableName] = createIndexMatch;
        const idxKey = `${tableName}.${indexName}`;
        if (!seenIdx.has(idxKey)) {
          seenIdx.add(idxKey);
          requiredIndexes.push({ table: tableName, index: indexName });
        }
        continue;
      }

      const alterTableMatch = /^ALTER\s+TABLE(?:\s+IF\s+EXISTS)?\s+"([^"]+)"([\s\S]*)$/i.exec(stmt);
      if (alterTableMatch) {
        const tableName = alterTableMatch[1];
        const body = alterTableMatch[2];
        const addColRegex = /ADD\s+COLUMN(?:\s+IF\s+NOT\s+EXISTS)?\s+"([^"]+)"/gi;
        let colMatch: RegExpExecArray | null;
        while ((colMatch = addColRegex.exec(body)) !== null) {
          const colName = colMatch[1];
          const colKey = `${tableName}.${colName}`;
          if (!seenCols.has(colKey)) {
            seenCols.add(colKey);
            requiredColumns.push({ table: tableName, column: colName });
          }
        }
      }
    }

    specs.push({
      name: entry.name,
      requiredTables: Array.from(requiredTables),
      requiredColumns,
      requiredIndexes,
    });
  }

  return specs;
}

export function analyzeSchemaDrift(input: SchemaDriftAnalysisInput): SchemaDriftReport {
  const missingTables: string[] = [];
  const missingColumns: string[] = [];
  let totalExpectedColumns = 0;

  for (const table of input.expectedTables) {
    totalExpectedColumns += table.columns.length;
    const dbCols = input.dbColumnsByTable.get(table.tableName);
    if (!dbCols) {
      missingTables.push(table.tableName);
      continue;
    }
    for (const col of table.columns) {
      if (!dbCols.has(col)) {
        missingColumns.push(`${table.tableName}.${col}`);
      }
    }
  }

  const missingIndexes: string[] = [];
  const seenMissingIdx = new Set<string>();
  const unappliedMigrations: UnappliedMigrationEntry[] = [];

  for (const mig of input.migrations) {
    const missingDetails: string[] = [];

    for (const tbl of mig.requiredTables) {
      if (!input.dbColumnsByTable.has(tbl)) {
        missingDetails.push(`thiếu bảng ${tbl}`);
      }
    }
    for (const colSpec of mig.requiredColumns) {
      const dbCols = input.dbColumnsByTable.get(colSpec.table);
      if (!dbCols || !dbCols.has(colSpec.column)) {
        missingDetails.push(`thiếu cột ${colSpec.table}.${colSpec.column}`);
      }
    }
    for (const idxSpec of mig.requiredIndexes) {
      const dbIdx = input.dbIndexesByTable.get(idxSpec.table);
      if (!dbIdx || !dbIdx.has(idxSpec.index)) {
        const key = `${idxSpec.table}.${idxSpec.index}`;
        if (!seenMissingIdx.has(key)) {
          seenMissingIdx.add(key);
          missingIndexes.push(key);
        }
        missingDetails.push(`thiếu index ${key}`);
      }
    }

    if (input.hasMigrationsTable) {
      if (!input.appliedMigrationNames.has(mig.name)) {
        unappliedMigrations.push({
          name: mig.name,
          reason: "not_in_prisma_migrations",
          missingDetails,
        });
      }
    } else if (missingDetails.length > 0) {
      unappliedMigrations.push({
        name: mig.name,
        reason: "missing_objects_without_migrations_table",
        missingDetails,
      });
    }
  }

  const hasDrift =
    missingTables.length > 0 ||
    missingColumns.length > 0 ||
    missingIndexes.length > 0 ||
    unappliedMigrations.length > 0;

  return {
    totalExpectedTables: input.expectedTables.length,
    totalExpectedColumns,
    hasMigrationsTable: input.hasMigrationsTable,
    appliedMigrationsCount: input.appliedMigrationNames.size,
    missingTables,
    missingColumns,
    missingIndexes,
    unappliedMigrations,
    hasDrift,
  };
}

export function sanitizeSecretOutput(rawText: string): string {
  return rawText.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgresql://[REDACTED]");
}

export function formatSchemaDriftReport(report: SchemaDriftReport): string {
  const lines: string[] = [];
  lines.push("=== KIỂM TRA SCHEMA DRIFT (READ-ONLY) ===");
  lines.push(
    `Schema Prisma: ${report.totalExpectedTables} bảng, ${report.totalExpectedColumns} cột`
  );
  lines.push(
    report.hasMigrationsTable
      ? `Bảng _prisma_migrations: CÓ (${report.appliedMigrationsCount} migration đã ghi nhận)`
      : "Bảng _prisma_migrations: CHƯA CÓ (DB khả năng được khởi tạo bằng db push — đối chiếu trực tiếp theo cột/bảng/index)"
  );

  if (report.unappliedMigrations.length === 0) {
    lines.push("Migration chưa áp dụng: 0");
  } else {
    lines.push(`Migration chưa áp dụng (${report.unappliedMigrations.length}):`);
    for (const mig of report.unappliedMigrations) {
      const detail = mig.missingDetails.length > 0 ? ` (${mig.missingDetails.join(", ")})` : "";
      lines.push(`  - ${mig.name}${detail}`);
    }
  }

  lines.push(
    report.missingTables.length === 0
      ? "Bảng thiếu: 0"
      : `Bảng thiếu (${report.missingTables.length}): ${report.missingTables.join(", ")}`
  );

  if (report.missingColumns.length === 0) {
    lines.push("Cột thiếu: 0");
  } else {
    lines.push(`Cột thiếu (${report.missingColumns.length}):`);
    for (const col of report.missingColumns) {
      lines.push(`  - ${col}`);
    }
  }

  if (report.missingIndexes.length === 0) {
    lines.push("Index thiếu (từ migrations): 0");
  } else {
    lines.push(`Index thiếu (${report.missingIndexes.length}):`);
    for (const idx of report.missingIndexes) {
      lines.push(`  - ${idx}`);
    }
  }

  lines.push(
    report.hasDrift
      ? "KẾT LUẬN: CÓ LỆCH SCHEMA (DRIFT) — Cần backup DB rồi áp dụng các migration còn thiếu."
      : "KẾT LUẬN: ĐỒNG BỘ (KHÔNG LỆCH SCHEMA)."
  );

  return sanitizeSecretOutput(lines.join("\n"));
}
