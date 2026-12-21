-- Additive, backward-compatible migration for Dot 3:
-- 1. Profile age >= 16 confirmation & email verification fields (nullable for existing users & zero-downtime deploy)
-- 2. Nullable userId + ON DELETE SET NULL on payment_orders and subscription_orders to preserve anonymized transactions upon account deletion

ALTER TABLE "profiles"
  ADD COLUMN IF NOT EXISTS "age_confirmed_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "email_verified_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "email_verification_token" VARCHAR(255),
  ADD COLUMN IF NOT EXISTS "email_verification_expires" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "profiles_email_verification_token_idx"
  ON "profiles"("email_verification_token");

ALTER TABLE "subscription_orders"
  ALTER COLUMN "user_id" DROP NOT NULL;

ALTER TABLE "subscription_orders"
  DROP CONSTRAINT IF EXISTS "subscription_orders_user_id_fkey";

DO $$ BEGIN
  ALTER TABLE "subscription_orders"
    ADD CONSTRAINT "subscription_orders_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "profiles"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

ALTER TABLE "payment_orders"
  ALTER COLUMN "user_id" DROP NOT NULL;

ALTER TABLE "payment_orders"
  DROP CONSTRAINT IF EXISTS "payment_orders_user_id_fkey";

DO $$ BEGIN
  ALTER TABLE "payment_orders"
    ADD CONSTRAINT "payment_orders_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "profiles"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
