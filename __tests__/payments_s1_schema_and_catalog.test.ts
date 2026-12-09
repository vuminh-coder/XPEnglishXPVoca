import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  SERVER_PLAN_CATALOG_SEED,
  seedPlanCatalog,
} from "../prisma/seedPlans";
import { assertSafeSeedEnvironment } from "../prisma/seedGuard";

describe("Payments V2 S1 — Additive Schema, Migration & Plan Catalog Seed", () => {
  it("contains strictly additive SQL in migration 20261207000000_payments_v2", () => {
    const sqlPath = path.resolve(
      process.cwd(),
      "prisma",
      "migrations",
      "20261207000000_payments_v2",
      "migration.sql"
    );
    expect(fs.existsSync(sqlPath)).toBe(true);

    const sql = fs.readFileSync(sqlPath, "utf8");
    const upperSql = sql.toUpperCase();

    expect(upperSql).not.toContain("DROP TABLE");
    expect(upperSql).not.toContain("DROP COLUMN");
    expect(upperSql).not.toContain("ALTER COLUMN");
    expect(upperSql).not.toContain("TRUNCATE");
    expect(upperSql).not.toContain("DELETE FROM");

    expect(sql).toContain('CREATE TABLE IF NOT EXISTS "plan_catalog"');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS "payment_orders"');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS "payment_events"');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS "subscription_entitlements"');
    expect(sql).toContain('CREATE TABLE IF NOT EXISTS "audit_logs"');

    // Final DB safety unique gates
    expect(sql).toContain('"payment_orders_user_id_idempotency_key_key"');
    expect(sql).toContain('"payment_orders_provider_order_code_key"');
    expect(sql).toContain('"payment_events_provider_provider_event_id_key"');
    expect(sql).toContain('"subscription_entitlements_order_id_key"');
    expect(sql).toContain('"subscription_entitlements_legacy_order_id_key"');
  });

  it("matches confirmed Q2 server catalog pricing, durations, and lifetime retirement", () => {
    const byId = new Map(SERVER_PLAN_CATALOG_SEED.map((p) => [p.id, p]));

    const monthly = byId.get("monthly");
    expect(monthly).toBeDefined();
    expect(monthly?.amountVnd).toBe(99_000);
    expect(monthly?.durationDays).toBe(30);
    expect(monthly?.isLifetime).toBe(false);
    expect(monthly?.active).toBe(true);

    const yearly = byId.get("yearly");
    expect(yearly).toBeDefined();
    expect(yearly?.amountVnd).toBe(828_000);
    expect(yearly?.durationDays).toBe(456);
    expect(yearly?.isLifetime).toBe(false);
    expect(yearly?.active).toBe(true);

    const lifetime = byId.get("lifetime");
    expect(lifetime).toBeDefined();
    expect(lifetime?.amountVnd).toBe(1_490_000);
    expect(lifetime?.durationDays).toBeNull();
    expect(lifetime?.isLifetime).toBe(true);
    expect(lifetime?.active).toBe(false);
  });

  it("supports dry-run without DB writes and idempotent apply upsert", async () => {
    const upsert = vi.fn().mockResolvedValue({});
    const mockDb = { planCatalog: { upsert } };

    const dryResult = await seedPlanCatalog(mockDb as never, { dryRun: true });
    expect(dryResult.dryRun).toBe(true);
    expect(dryResult.upsertedCount).toBe(0);
    expect(dryResult.plans).toHaveLength(3);
    expect(upsert).not.toHaveBeenCalled();

    const applyResult = await seedPlanCatalog(mockDb as never, { dryRun: false });
    expect(applyResult.dryRun).toBe(false);
    expect(applyResult.upsertedCount).toBe(3);
    expect(upsert).toHaveBeenCalledTimes(3);
  });

  it("refuses seeding non-local hosts via seedGuard", () => {
    expect(() =>
      assertSafeSeedEnvironment(
        {
          NODE_ENV: "development",
          DATABASE_URL: "postgresql://user:pass@ep-prod.aws.neon.tech/neondb",
        },
        []
      )
    ).toThrow(/TỪ CHỐI CHẠY VÌ AN TOÀN DỮ LIỆU/);
  });
});
