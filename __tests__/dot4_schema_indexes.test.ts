import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const EXPECTED_INDEXES_BY_MODEL: Array<{ model: string; snippet: string; sqlIndexName: string }> = [
  { model: "model Profile", snippet: "@@index([passwordResetToken])", sqlIndexName: "profiles_password_reset_token_idx" },
  { model: "model Profile", snippet: "@@index([minutesStudied(sort: Desc), totalXp(sort: Desc)])", sqlIndexName: "profiles_minutes_studied_total_xp_idx" },
  { model: "model Group", snippet: "@@index([createdAt(sort: Desc)])", sqlIndexName: "groups_created_at_idx" },
  { model: "model StudyRoom", snippet: "@@index([createdAt(sort: Desc)])", sqlIndexName: "study_rooms_created_at_idx" },
  { model: "model StudyRoomMember", snippet: "@@index([roomId, joinedAt])", sqlIndexName: "study_room_members_room_id_joined_at_idx" },
  { model: "model VideoLesson", snippet: "@@index([createdAt(sort: Desc)])", sqlIndexName: "video_lessons_created_at_idx" },
  { model: "model VideoLesson", snippet: "@@index([viewCount(sort: Desc)])", sqlIndexName: "video_lessons_view_count_idx" },
  { model: "model ListeningLesson", snippet: "@@index([createdAt(sort: Desc)])", sqlIndexName: "listening_lessons_created_at_idx" },
  { model: "model GrammarProgress", snippet: "@@index([userId, createdAt(sort: Desc)])", sqlIndexName: "grammar_progress_user_id_created_at_idx" },
  { model: "model SubscriptionOrder", snippet: "@@index([status, createdAt(sort: Desc)])", sqlIndexName: "subscription_orders_status_created_at_idx" },
  { model: "model SubscriptionOrder", snippet: "@@index([userId, createdAt(sort: Desc)])", sqlIndexName: "subscription_orders_user_id_created_at_idx" },
];

function extractModelBlock(schemaText: string, modelHeader: string): string {
  const start = schemaText.indexOf(`${modelHeader} {`);
  if (start === -1) return "";
  const end = schemaText.indexOf("\n}", start);
  return end === -1 ? schemaText.slice(start) : schemaText.slice(start, end + 2);
}

describe("Dot 4 Hardening — Commit 3: PostgreSQL Performance Indexes", () => {
  it("declares all 11 missing composite/sort indexes in prisma/schema.prisma and idempotent migration.sql", () => {
    const repoRoot = process.cwd();
    const schema = fs.readFileSync(path.join(repoRoot, "prisma", "schema.prisma"), "utf8");
    const migrationPath = path.join(
      repoRoot,
      "prisma",
      "migrations",
      "20261221100000_dot4_performance_indexes",
      "migration.sql"
    );

    expect(fs.existsSync(migrationPath)).toBe(true);
    const migrationSql = fs.readFileSync(migrationPath, "utf8");

    for (const item of EXPECTED_INDEXES_BY_MODEL) {
      const block = extractModelBlock(schema, item.model);
      expect(block).toContain(item.snippet);
      expect(migrationSql).toContain(`CREATE INDEX IF NOT EXISTS "${item.sqlIndexName}"`);
    }

    // Must remain strictly additive (no DROP / TRUNCATE / DELETE)
    expect(migrationSql).not.toMatch(/\b(DROP|TRUNCATE|DELETE)\b/i);
  });
});
