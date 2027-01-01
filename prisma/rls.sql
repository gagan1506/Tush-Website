-- =============================================================================
-- Tushara - PostgreSQL Row Level Security
--
-- Applied after `prisma migrate deploy` by the migration owner:
--   npm run db:rls
--
-- Model:
--   * The application connects as the NON-superuser role `tushara_app`
--     (created by deploy/postgres/init-app-role.sh). Superusers and table
--     owners bypass RLS, so the runtime role must never own these tables.
--   * Every request that touches order data runs inside a transaction that
--     first calls set_config('app.role', ..., true) and
--     set_config('app.user_id', ..., true)  (see src/lib/db.ts -> withRls()).
--     `true` = transaction-local, so settings never leak across pooled
--     connections.
--   * app.role = 'customer' -> may only SELECT their own rows.
--   * app.role = 'admin'    -> full access (dashboard / checklist).
--   * app.role = 'service'  -> full access (checkout + signed webhooks).
--   * No role set           -> no rows visible, all writes rejected.
--
-- The script is idempotent and safe to re-run.
-- =============================================================================

-- ---- Runtime role privileges ------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tushara_app') THEN
    GRANT USAGE ON SCHEMA public TO tushara_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO tushara_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO tushara_app;
    -- The runtime role must never alter schema.
    REVOKE CREATE ON SCHEMA public FROM tushara_app;
  END IF;
END
$$;

-- ---- Helper functions -------------------------------------------------------
CREATE OR REPLACE FUNCTION app_current_role() RETURNS text
  LANGUAGE sql STABLE AS $$ SELECT coalesce(current_setting('app.role', true), '') $$;

CREATE OR REPLACE FUNCTION app_current_user_id() RETURNS text
  LANGUAGE sql STABLE AS $$ SELECT coalesce(current_setting('app.user_id', true), '') $$;

CREATE OR REPLACE FUNCTION app_is_privileged() RETURNS boolean
  LANGUAGE sql STABLE AS $$ SELECT app_current_role() IN ('admin', 'service') $$;

-- ---- "Order" ----------------------------------------------------------------
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Order" FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS order_privileged_all ON "Order";
CREATE POLICY order_privileged_all ON "Order"
  FOR ALL
  USING (app_is_privileged())
  WITH CHECK (app_is_privileged());

DROP POLICY IF EXISTS order_customer_select ON "Order";
CREATE POLICY order_customer_select ON "Order"
  FOR SELECT
  USING (
    app_current_role() = 'customer'
    AND "userId" = app_current_user_id()
    AND app_current_user_id() <> ''
  );

-- ---- "OrderItem" ------------------------------------------------------------
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS order_item_privileged_all ON "OrderItem";
CREATE POLICY order_item_privileged_all ON "OrderItem"
  FOR ALL
  USING (app_is_privileged())
  WITH CHECK (app_is_privileged());

DROP POLICY IF EXISTS order_item_customer_select ON "OrderItem";
CREATE POLICY order_item_customer_select ON "OrderItem"
  FOR SELECT
  USING (
    app_current_role() = 'customer'
    AND EXISTS (
      SELECT 1 FROM "Order" o
      WHERE o.id = "OrderItem"."orderId"
        AND o."userId" = app_current_user_id()
    )
  );

-- ---- "OrderEvent" -----------------------------------------------------------
ALTER TABLE "OrderEvent" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderEvent" FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS order_event_privileged_all ON "OrderEvent";
CREATE POLICY order_event_privileged_all ON "OrderEvent"
  FOR ALL
  USING (app_is_privileged())
  WITH CHECK (app_is_privileged());

DROP POLICY IF EXISTS order_event_customer_select ON "OrderEvent";
CREATE POLICY order_event_customer_select ON "OrderEvent"
  FOR SELECT
  USING (
    app_current_role() = 'customer'
    AND EXISTS (
      SELECT 1 FROM "Order" o
      WHERE o.id = "OrderEvent"."orderId"
        AND o."userId" = app_current_user_id()
    )
  );

-- ---- Account tokens: runtime may read/write only through the adapter -------
-- OAuth tokens are sensitive; deny the runtime role column access it never
-- needs by keeping them out of any view and relying on table grants above.
-- (Auth.js requires read/write on Account, so no RLS is placed on it.)
