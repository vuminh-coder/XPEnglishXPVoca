// @vitest-environment node
import fs from "fs";
import path from "path";
import { describe, it, expect } from "vitest";

const SCHEMA_PATH = path.resolve(process.cwd(), "prisma/schema.prisma");
const MIGRATION_SQL_PATH = path.resolve(
  process.cwd(),
  "prisma/migrations/20261221000000_dot3_privacy_age_email_verify/migration.sql"
);

describe("Đợt 3A-1 — Prisma Schema & Backward-Compatible Migration SQL Contract", () => {
  it("declares ageConfirmedAt, emailVerifiedAt/Token/Expires on Profile and nullable SetNull userId on payment tables", () => {
    const schema = fs.readFileSync(SCHEMA_PATH, "utf8");

    expect(schema).toContain("ageConfirmedAt");
    expect(schema).toContain('@map("age_confirmed_at")');
    expect(schema).toContain("emailVerifiedAt");
    expect(schema).toContain('@map("email_verified_at")');
    expect(schema).toContain("emailVerificationToken");
    expect(schema).toContain('@map("email_verification_token")');
    expect(schema).toContain("emailVerificationExpires");
    expect(schema).toContain('@map("email_verification_expires")');
    expect(schema).toContain("@@index([emailVerificationToken])");

    const subModelMatch = schema.match(/model SubscriptionOrder \{[\s\S]*?\n\}/);
    expect(subModelMatch?.[0]).toContain("String?");
    expect(subModelMatch?.[0]).toContain("Profile?");
    expect(subModelMatch?.[0]).toContain("onDelete: SetNull");

    const payModelMatch = schema.match(/model PaymentOrder \{[\s\S]*?\n\}/);
    expect(payModelMatch?.[0]).toContain("String?");
    expect(payModelMatch?.[0]).toContain("Profile?");
    expect(payModelMatch?.[0]).toContain("onDelete: SetNull");
  });

  it("provides strictly additive, idempotent, non-destructive migration SQL compatible with running code", () => {
    expect(fs.existsSync(MIGRATION_SQL_PATH)).toBe(true);
    const sql = fs.readFileSync(MIGRATION_SQL_PATH, "utf8");

    // Required column additions (nullable for zero-downtime compatibility)
    expect(sql).toMatch(/ADD COLUMN IF NOT EXISTS\s+"age_confirmed_at"\s+TIMESTAMP\(3\)/i);
    expect(sql).toMatch(/ADD COLUMN IF NOT EXISTS\s+"email_verified_at"\s+TIMESTAMP\(3\)/i);
    expect(sql).toMatch(/ADD COLUMN IF NOT EXISTS\s+"email_verification_token"\s+VARCHAR\(255\)/i);
    expect(sql).toMatch(/ADD COLUMN IF NOT EXISTS\s+"email_verification_expires"\s+TIMESTAMP\(3\)/i);
    expect(sql).toContain("profiles_email_verification_token_idx");

    // Nullable userId + ON DELETE SET NULL on payment_orders and subscription_orders
    expect(sql).toMatch(/ALTER TABLE\s+"subscription_orders"\s+ALTER COLUMN\s+"user_id"\s+DROP NOT NULL/i);
    expect(sql).toMatch(/ALTER TABLE\s+"payment_orders"\s+ALTER COLUMN\s+"user_id"\s+DROP NOT NULL/i);
    expect(sql).toMatch(/ON DELETE SET NULL/i);

    // Must never contain destructive schema/data statements or NOT NULL without default
    expect(sql).not.toMatch(/\bDROP\s+TABLE\b/i);
    expect(sql).not.toMatch(/\bDROP\s+COLUMN\b/i);
    expect(sql).not.toMatch(/\bTRUNCATE\b/i);
    expect(sql).not.toMatch(/\bDELETE\s+FROM\b/i);
    expect(sql).not.toMatch(/ADD COLUMN[^\n;]*NOT NULL/i);
  });
});
