export type ProfileRelationStrategy =
  | "CASCADE_DELETE"
  | "SET_NULL"
  | "TRANSFER_OR_DELETE"
  | "DELETE_BEFORE_ORDERS";

/**
 * Exhaustive registry of every PostgreSQL table having a Foreign Key constraint referencing `profiles(id)`
 * and how `executeAccountDeletion` in `deleteUserAccount.ts` handles it atomically.
 *
 * Whenever a new table with a FK to `profiles` is added to `prisma/schema.prisma`, it MUST also be
 * handled inside `executeAccountDeletion` and registered here (enforced by automated schema/information_schema tests).
 */
export const PROFILE_FK_HANDLING_MANIFEST: Readonly<Record<string, ProfileRelationStrategy>> = {
  user_vocabulary: "CASCADE_DELETE",
  posts: "CASCADE_DELETE",
  comments: "CASCADE_DELETE",
  likes: "CASCADE_DELETE",
  friendships: "CASCADE_DELETE",
  groups: "TRANSFER_OR_DELETE",
  group_members: "CASCADE_DELETE",
  exam_attempts: "CASCADE_DELETE",
  study_plans: "CASCADE_DELETE",
  match_histories: "CASCADE_DELETE",
  grammar_progress: "CASCADE_DELETE",
  purchase_logs: "CASCADE_DELETE",
  study_rooms: "TRANSFER_OR_DELETE",
  study_room_members: "CASCADE_DELETE",
  room_messages: "SET_NULL",
  listening_progress: "CASCADE_DELETE",
  listening_notes: "CASCADE_DELETE",
  daily_skill_practice: "CASCADE_DELETE",
  subscription_orders: "SET_NULL",
  payment_orders: "SET_NULL",
  subscription_entitlements: "DELETE_BEFORE_ORDERS",
  reading_progresses: "CASCADE_DELETE",
  lesson_requests: "SET_NULL",
  roadmap_progresses: "CASCADE_DELETE",
  user_saved_videos: "CASCADE_DELETE",
};

export const PROFILE_NON_FK_HANDLED_TABLES = [
  "ai_practice_sessions",
  "season_reward_claims",
  "video_lessons",
  "ephemeral_states",
  "audit_logs",
] as const;

export const POSTGRES_PROFILE_FK_INSPECTION_SQL = `
SELECT DISTINCT tc.table_name AS table_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
  AND ccu.table_name = 'profiles'
ORDER BY tc.table_name ASC;
`.trim();

/**
 * Queries live PostgreSQL `information_schema` to enumerate every table holding a foreign key to `profiles`.
 */
export async function queryProfileFkSqlTablesFromPostgres(
  queryRawFn: (sql: string) => Promise<Array<{ table_name: string }>>
): Promise<string[]> {
  const rows = await queryRawFn(POSTGRES_PROFILE_FK_INSPECTION_SQL);
  return Array.from(
    new Set(
      rows
        .map((r) => String(r?.table_name ?? "").trim())
        .filter(Boolean)
    )
  ).sort();
}

/**
 * Parses `prisma/schema.prisma` to extract SQL table names (`@@map(...)`) for all models holding a `@relation` to `Profile`.
 */
export function extractProfileFkSqlTablesFromSchema(schemaSource: string): string[] {
  const modelBlockRegex = /model\s+(\w+)\s*\{([\s\S]*?)\n\}/g;
  const result = new Set<string>();

  let match: RegExpExecArray | null;
  while ((match = modelBlockRegex.exec(schemaSource)) !== null) {
    const modelName = match[1];
    const body = match[2];
    if (modelName === "Profile") continue;

    // A FK relation line pointing to `Profile` has `Profile` type + `@relation(... references: [id]`
    const lines = body.split(/\r?\n/);
    const hasProfileFk = lines.some(
      (line) =>
        /^\s*\w+\s+Profile\??\s+/.test(line) &&
        /@relation\(/.test(line) &&
        /references:\s*\[id\]/.test(line)
    );
    if (!hasProfileFk) continue;

    const mapMatch = body.match(/@@map\(\s*"([^"]+)"\s*\)/);
    result.add(mapMatch ? mapMatch[1] : modelName);
  }

  return Array.from(result).sort();
}

/**
 * Returns any discovered `profiles` FK tables missing from `PROFILE_FK_HANDLING_MANIFEST`.
 */
export function findUnhandledProfileFkTables(discoveredTables: readonly string[]): string[] {
  return discoveredTables
    .filter((table) => !(table in PROFILE_FK_HANDLING_MANIFEST))
    .sort();
}
