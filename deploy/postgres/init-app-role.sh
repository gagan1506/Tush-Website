#!/bin/sh
# Runs once, on first boot of the postgres container (docker-entrypoint-initdb.d).
# Creates the least-privilege runtime role the Next.js app connects as.
# Table owner / superuser ($POSTGRES_USER) is only used for migrations, because
# owners and superusers bypass Row Level Security.
set -eu

: "${APP_DB_PASSWORD:?APP_DB_PASSWORD must be set}"

psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  -v app_password="$APP_DB_PASSWORD" <<'EOSQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tushara_app') THEN
    CREATE ROLE tushara_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;
END
$$;
ALTER ROLE tushara_app WITH PASSWORD :'app_password';
EOSQL

# Default privileges so tables created later by migrations are usable.
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<EOSQL
GRANT CONNECT ON DATABASE "$POSTGRES_DB" TO tushara_app;
GRANT USAGE ON SCHEMA public TO tushara_app;
ALTER DEFAULT PRIVILEGES FOR ROLE "$POSTGRES_USER" IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO tushara_app;
ALTER DEFAULT PRIVILEGES FOR ROLE "$POSTGRES_USER" IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO tushara_app;
EOSQL
