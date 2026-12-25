import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  analyzeSchemaDrift,
  formatSchemaDriftReport,
  parseMigrationFolderSpecs,
  parsePrismaSchemaTables,
} from "@/infrastructure/database/schemaDriftChecker";
import { loadLocalEnvFiles } from "@/infrastructure/database/envLoader";

describe("Schema Drift Checker (npm run db:check)", () => {
  it("parsePrismaSchemaTables đọc đúng các bảng và cột trong prisma/schema.prisma, bỏ qua relation fields", () => {
    const schemaPath = path.join(process.cwd(), "prisma/schema.prisma");
    const schemaSource = fs.readFileSync(schemaPath, "utf8");
    const tables = parsePrismaSchemaTables(schemaSource);

    const profiles = tables.find((t) => t.tableName === "profiles");
    expect(profiles).toBeDefined();
    expect(profiles!.columns).toContain("id");
    expect(profiles!.columns).toContain("email");
    expect(profiles!.columns).toContain("password_hash");
    expect(profiles!.columns).toContain("age_confirmed_at");
    expect(profiles!.columns).toContain("email_verified_at");
    expect(profiles!.columns).toContain("email_verification_token");
    expect(profiles!.columns).toContain("email_verification_expires");
    // Relation fields must NOT appear as DB columns
    expect(profiles!.columns).not.toContain("paymentOrders");
    expect(profiles!.columns).not.toContain("vocabularies");
    expect(profiles!.columns).not.toContain("subscriptionEntitlements");

    const paymentOrders = tables.find((t) => t.tableName === "payment_orders");
    expect(paymentOrders).toBeDefined();
    expect(paymentOrders!.columns).toContain("user_id");
    expect(paymentOrders!.columns).toContain("provider_order_code");
  });

  it("parseMigrationFolderSpecs trích xuất đúng thư mục migration và đối tượng SQL liên quan", () => {
    const migrations = parseMigrationFolderSpecs(path.join(process.cwd(), "prisma/migrations"));
    const names = migrations.map((m) => m.name);

    expect(names).toContain("20260919000000_p0_task_xp_claim");
    expect(names).toContain("20261207000000_payments_v2");
    expect(names).toContain("20261221000000_dot3_privacy_age_email_verify");
    expect(names).toContain("20261221100000_dot4_performance_indexes");

    const dot3 = migrations.find((m) => m.name === "20261221000000_dot3_privacy_age_email_verify")!;
    expect(dot3.requiredColumns).toContainEqual({ table: "profiles", column: "age_confirmed_at" });
    expect(dot3.requiredColumns).toContainEqual({ table: "profiles", column: "email_verified_at" });
    expect(dot3.requiredIndexes).toContainEqual({
      table: "profiles",
      index: "profiles_email_verification_token_idx",
    });

    const dot4 = migrations.find((m) => m.name === "20261221100000_dot4_performance_indexes")!;
    expect(dot4.requiredIndexes).toContainEqual({
      table: "groups",
      index: "groups_created_at_idx",
    });
  });

  it("phát hiện chính xác bảng thiếu, cột thiếu, index thiếu, migration chưa áp dụng và không làm lộ secret", () => {
    const expectedTables = [
      { tableName: "profiles", columns: ["id", "email", "age_confirmed_at", "email_verified_at"] },
      { tableName: "payment_orders", columns: ["id", "user_id"] },
      { tableName: "ephemeral_states", columns: ["key", "value_json"] },
    ];
    const migrations = [
      {
        name: "20261221000000_dot3_privacy_age_email_verify",
        requiredTables: [],
        requiredColumns: [
          { table: "profiles", column: "age_confirmed_at" },
          { table: "profiles", column: "email_verified_at" },
        ],
        requiredIndexes: [
          { table: "profiles", index: "profiles_email_verification_token_idx" },
        ],
      },
      {
        name: "20261207000000_payments_v2",
        requiredTables: ["payment_orders"],
        requiredColumns: [],
        requiredIndexes: [],
      },
    ];

    const dbColumnsByTable = new Map<string, Set<string>>([
      ["profiles", new Set(["id", "email"])],
      ["payment_orders", new Set(["id", "user_id"])],
      ["ephemeral_states", new Set(["key", "value_json"])],
    ]);
    const dbIndexesByTable = new Map<string, Set<string>>();

    // Scenario A: _prisma_migrations absent (db push legacy DB) + missing Dot 3 columns
    const driftReport = analyzeSchemaDrift({
      expectedTables,
      migrations,
      dbColumnsByTable,
      dbIndexesByTable,
      hasMigrationsTable: false,
      appliedMigrationNames: new Set(),
    });

    expect(driftReport.hasDrift).toBe(true);
    expect(driftReport.missingTables).toEqual([]);
    expect(driftReport.missingColumns).toEqual([
      "profiles.age_confirmed_at",
      "profiles.email_verified_at",
    ]);
    expect(driftReport.missingIndexes).toEqual(["profiles.profiles_email_verification_token_idx"]);
    expect(driftReport.unappliedMigrations.map((m) => m.name)).toContain(
      "20261221000000_dot3_privacy_age_email_verify"
    );
    expect(driftReport.unappliedMigrations.map((m) => m.name)).not.toContain(
      "20261207000000_payments_v2"
    );

    const rendered = formatSchemaDriftReport(driftReport);
    expect(rendered).toContain("profiles.age_confirmed_at");
    expect(rendered).toContain("20261221000000_dot3_privacy_age_email_verify");
    expect(rendered).not.toMatch(/postgres(ql)?:\/\//i);
    expect(rendered).not.toMatch(/password|secret|token=/i);

    // Scenario B: synced DB + _prisma_migrations recorded -> zero drift
    const syncedDbCols = new Map<string, Set<string>>([
      ["profiles", new Set(["id", "email", "age_confirmed_at", "email_verified_at"])],
      ["payment_orders", new Set(["id", "user_id"])],
      ["ephemeral_states", new Set(["key", "value_json"])],
    ]);
    const syncedDbIdx = new Map<string, Set<string>>([
      ["profiles", new Set(["profiles_email_verification_token_idx"])],
    ]);
    const cleanReport = analyzeSchemaDrift({
      expectedTables,
      migrations,
      dbColumnsByTable: syncedDbCols,
      dbIndexesByTable: syncedDbIdx,
      hasMigrationsTable: true,
      appliedMigrationNames: new Set([
        "20261207000000_payments_v2",
        "20261221000000_dot3_privacy_age_email_verify",
      ]),
    });

    expect(cleanReport.hasDrift).toBe(false);
    expect(cleanReport.missingTables).toEqual([]);
    expect(cleanReport.missingColumns).toEqual([]);
    expect(cleanReport.missingIndexes).toEqual([]);
    expect(cleanReport.unappliedMigrations).toEqual([]);
  });

  it("loadLocalEnvFiles ưu tiên .env.local trước .env nhưng giữ nguyên biến đã đặt sẵn ở shell", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "xp-env-precedence-"));
    try {
      fs.writeFileSync(
        path.join(tmpDir, ".env"),
        'DATABASE_URL="postgresql://prod:secret@prod.neon.tech/neondb"\nFALLBACK_ONLY="from_base_env"\n',
        "utf8"
      );
      fs.writeFileSync(
        path.join(tmpDir, ".env.local"),
        'DATABASE_URL="postgresql://dev:secret@dev.neon.tech/neondb"\nLOCAL_ONLY="from_local_env"\n',
        "utf8"
      );

      const targetEnv: Record<string, string | undefined> = {
        SHELL_PRESET: "from_shell",
        LOCAL_ONLY: undefined,
      };
      const loaded = loadLocalEnvFiles(tmpDir, targetEnv);

      expect(loaded).toEqual([".env.local", ".env"]);
      expect(targetEnv.DATABASE_URL).toBe("postgresql://dev:secret@dev.neon.tech/neondb");
      expect(targetEnv.FALLBACK_ONLY).toBe("from_base_env");
      expect(targetEnv.LOCAL_ONLY).toBe("from_local_env");
      expect(targetEnv.SHELL_PRESET).toBe("from_shell");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
