-- Additive, idempotent performance index migration for Dot 4 Hardening.
-- Safe to inspect before applying to PostgreSQL; creates indexes without modifying table columns or dropping data.

CREATE INDEX IF NOT EXISTS "profiles_password_reset_token_idx"
  ON "profiles"("password_reset_token");

CREATE INDEX IF NOT EXISTS "profiles_minutes_studied_total_xp_idx"
  ON "profiles"("minutes_studied" DESC, "total_xp" DESC);

CREATE INDEX IF NOT EXISTS "groups_created_at_idx"
  ON "groups"("created_at" DESC);

CREATE INDEX IF NOT EXISTS "study_rooms_created_at_idx"
  ON "study_rooms"("created_at" DESC);

CREATE INDEX IF NOT EXISTS "study_room_members_room_id_joined_at_idx"
  ON "study_room_members"("room_id", "joined_at");

CREATE INDEX IF NOT EXISTS "video_lessons_created_at_idx"
  ON "video_lessons"("created_at" DESC);

CREATE INDEX IF NOT EXISTS "video_lessons_view_count_idx"
  ON "video_lessons"("view_count" DESC);

CREATE INDEX IF NOT EXISTS "listening_lessons_created_at_idx"
  ON "listening_lessons"("created_at" DESC);

CREATE INDEX IF NOT EXISTS "grammar_progress_user_id_created_at_idx"
  ON "grammar_progress"("user_id", "created_at" DESC);

CREATE INDEX IF NOT EXISTS "subscription_orders_status_created_at_idx"
  ON "subscription_orders"("status", "created_at" DESC);

CREATE INDEX IF NOT EXISTS "subscription_orders_user_id_created_at_idx"
  ON "subscription_orders"("user_id", "created_at" DESC);
