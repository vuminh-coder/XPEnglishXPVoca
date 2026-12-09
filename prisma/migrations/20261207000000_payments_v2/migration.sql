-- Additive migration for Payments V2 (PlanCatalog, PaymentOrder, PaymentEvent, SubscriptionEntitlement, AuditLog)
-- Zero destructive statements; safe idempotent guards included.

DO $$ BEGIN
  CREATE TYPE "PaymentOrderStatus" AS ENUM ('PENDING', 'PAID', 'EXPIRED', 'CANCELLED', 'FAILED', 'NEEDS_REVIEW', 'REFUNDED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "PaymentProviderType" AS ENUM ('PAYOS', 'SEPAY');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "PaymentEventProcessingStatus" AS ENUM ('RECEIVED', 'PROCESSED', 'IGNORED', 'NEEDS_REVIEW', 'ERROR');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "EntitlementStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'REVOKED', 'SUPERSEDED');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS "plan_catalog" (
    "id" VARCHAR(50) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "badge" VARCHAR(60),
    "duration_days" INTEGER,
    "is_lifetime" BOOLEAN NOT NULL DEFAULT false,
    "amount_vnd" INTEGER NOT NULL,
    "streak_freezes_gift" INTEGER NOT NULL DEFAULT 0,
    "unlock_items_json" JSONB NOT NULL DEFAULT '[]',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "plan_catalog_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "payment_orders" (
    "id" VARCHAR(255) NOT NULL,
    "user_id" VARCHAR(255) NOT NULL,
    "plan_id" VARCHAR(50) NOT NULL,
    "amount_vnd" INTEGER NOT NULL,
    "currency" VARCHAR(10) NOT NULL DEFAULT 'VND',
    "duration_days_snapshot" INTEGER,
    "is_lifetime_snapshot" BOOLEAN NOT NULL DEFAULT false,
    "streak_freezes_snapshot" INTEGER NOT NULL DEFAULT 0,
    "unlock_items_snapshot" JSONB NOT NULL DEFAULT '[]',
    "status" "PaymentOrderStatus" NOT NULL DEFAULT 'PENDING',
    "provider" "PaymentProviderType" NOT NULL,
    "provider_order_code" BIGINT NOT NULL,
    "provider_payment_link_id" VARCHAR(255),
    "transfer_syntax" VARCHAR(100),
    "checkout_url" TEXT,
    "qr_code_data" TEXT,
    "idempotency_key" VARCHAR(100) NOT NULL,
    "expires_at" TIMESTAMPTZ NOT NULL,
    "paid_at" TIMESTAMPTZ,
    "cancelled_at" TIMESTAMPTZ,
    "refunded_at" TIMESTAMPTZ,
    "last_provider_sync_at" TIMESTAMPTZ,
    "received_amount_vnd" INTEGER,
    "failure_reason" VARCHAR(500),
    "notes" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "payment_orders_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "payment_events" (
    "id" VARCHAR(255) NOT NULL,
    "provider" "PaymentProviderType" NOT NULL,
    "provider_event_id" VARCHAR(255) NOT NULL,
    "order_id" VARCHAR(255),
    "provider_order_code" BIGINT,
    "event_type" VARCHAR(80) NOT NULL,
    "signature_valid" BOOLEAN NOT NULL,
    "processing_status" "PaymentEventProcessingStatus" NOT NULL DEFAULT 'RECEIVED',
    "amount_vnd" INTEGER,
    "error_reason" VARCHAR(500),
    "masked_payload" JSONB NOT NULL,
    "received_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processed_at" TIMESTAMPTZ,

    CONSTRAINT "payment_events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "subscription_entitlements" (
    "id" VARCHAR(255) NOT NULL,
    "user_id" VARCHAR(255) NOT NULL,
    "order_id" VARCHAR(255),
    "legacy_order_id" VARCHAR(255),
    "plan_id" VARCHAR(50) NOT NULL,
    "starts_at" TIMESTAMPTZ NOT NULL,
    "ends_at" TIMESTAMPTZ,
    "is_lifetime" BOOLEAN NOT NULL DEFAULT false,
    "status" "EntitlementStatus" NOT NULL DEFAULT 'ACTIVE',
    "source" VARCHAR(50) NOT NULL DEFAULT 'PAYMENT',
    "revoked_at" TIMESTAMPTZ,
    "revoke_reason" VARCHAR(500),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "subscription_entitlements_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "audit_logs" (
    "id" VARCHAR(255) NOT NULL,
    "actor_id" VARCHAR(255) NOT NULL,
    "actor_role" VARCHAR(30) NOT NULL,
    "action" VARCHAR(80) NOT NULL,
    "target_type" VARCHAR(80) NOT NULL,
    "target_id" VARCHAR(255) NOT NULL,
    "reason" TEXT NOT NULL,
    "metadata" JSONB,
    "ip_hash" VARCHAR(128),
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "plan_catalog_active_sort_order_idx" ON "plan_catalog"("active", "sort_order");

CREATE UNIQUE INDEX IF NOT EXISTS "payment_orders_provider_order_code_key" ON "payment_orders"("provider_order_code");
CREATE UNIQUE INDEX IF NOT EXISTS "payment_orders_provider_payment_link_id_key" ON "payment_orders"("provider_payment_link_id");
CREATE UNIQUE INDEX IF NOT EXISTS "payment_orders_transfer_syntax_key" ON "payment_orders"("transfer_syntax");
CREATE INDEX IF NOT EXISTS "payment_orders_user_id_status_created_at_idx" ON "payment_orders"("user_id", "status", "created_at");
CREATE INDEX IF NOT EXISTS "payment_orders_status_expires_at_idx" ON "payment_orders"("status", "expires_at");
CREATE INDEX IF NOT EXISTS "payment_orders_created_at_idx" ON "payment_orders"("created_at");
CREATE UNIQUE INDEX IF NOT EXISTS "payment_orders_user_id_idempotency_key_key" ON "payment_orders"("user_id", "idempotency_key");

CREATE INDEX IF NOT EXISTS "payment_events_order_id_received_at_idx" ON "payment_events"("order_id", "received_at");
CREATE INDEX IF NOT EXISTS "payment_events_processing_status_received_at_idx" ON "payment_events"("processing_status", "received_at");
CREATE INDEX IF NOT EXISTS "payment_events_signature_valid_received_at_idx" ON "payment_events"("signature_valid", "received_at");
CREATE UNIQUE INDEX IF NOT EXISTS "payment_events_provider_provider_event_id_key" ON "payment_events"("provider", "provider_event_id");

CREATE UNIQUE INDEX IF NOT EXISTS "subscription_entitlements_order_id_key" ON "subscription_entitlements"("order_id");
CREATE UNIQUE INDEX IF NOT EXISTS "subscription_entitlements_legacy_order_id_key" ON "subscription_entitlements"("legacy_order_id");
CREATE INDEX IF NOT EXISTS "subscription_entitlements_user_id_status_ends_at_idx" ON "subscription_entitlements"("user_id", "status", "ends_at");
CREATE INDEX IF NOT EXISTS "subscription_entitlements_user_id_is_lifetime_status_idx" ON "subscription_entitlements"("user_id", "is_lifetime", "status");

CREATE INDEX IF NOT EXISTS "audit_logs_target_type_target_id_created_at_idx" ON "audit_logs"("target_type", "target_id", "created_at");
CREATE INDEX IF NOT EXISTS "audit_logs_actor_id_created_at_idx" ON "audit_logs"("actor_id", "created_at");

DO $$ BEGIN
  ALTER TABLE "payment_orders" ADD CONSTRAINT "payment_orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "payment_orders" ADD CONSTRAINT "payment_orders_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plan_catalog"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "payment_events" ADD CONSTRAINT "payment_events_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "payment_orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "subscription_entitlements" ADD CONSTRAINT "subscription_entitlements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "subscription_entitlements" ADD CONSTRAINT "subscription_entitlements_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "payment_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  ALTER TABLE "subscription_entitlements" ADD CONSTRAINT "subscription_entitlements_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plan_catalog"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
