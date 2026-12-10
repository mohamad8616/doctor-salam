#!/usr/bin/env bash
# Copies this project's local Postgres data into a hosted Postgres
# (Prisma Postgres, Neon, Supabase, ...).
#
# Usage:
#   ./scripts/db-to-hosted.sh "postgres://USER:PASSWORD@db.prisma.io:5432/postgres?sslmode=require"
#   ./scripts/db-to-hosted.sh                     # uses the direct string from .env.local
#                                                 # (PRISMA_POSTGRES_* block) or TARGET_DATABASE_URL
#
# Both steps run inside the postgres:17 image, because Prisma Postgres runs
# PostgreSQL 17 and its documentation asks for matching client tools. The
# local server is 16, which a 17 pg_dump can read without trouble.
#
# Step 1 (dump) reads DATABASE_URL from .env and writes backups/doctor_salam_<date>.dump.
# Step 2 (restore) loads the newest dump into the target. It refuses to touch a
# database that already has the "user" table, so a second run cannot merge two
# copies of the data.
set -euo pipefail

cd "$(dirname "$0")/.."

TARGET="${1:-${TARGET_DATABASE_URL:-}}"
if [ -z "$TARGET" ]; then
  # Same resolver as the app, so the Prisma Postgres block in .env.local works.
  TARGET="$(node --import tsx -e 'import("./lib/database-url.ts").then((m) => process.stdout.write(m.directDatabaseUrl()))')"
fi
if [ -z "$TARGET" ]; then
  echo "error: give the target connection string as the first argument, or put the" >&2
  echo "       Prisma Postgres block in .env.local (use the direct string: db.prisma.io)" >&2
  exit 1
fi
case "$TARGET" in
  *pooled.db.prisma.io*)
    echo "error: that is the pooled string. pg_restore needs the direct string (db.prisma.io)." >&2
    exit 1
    ;;
esac

# Prisma accepts ?schema=public in the URL; libpq (psql, pg_restore) rejects
# unknown parameters, so drop it before the tools see the string.
TARGET="$(node -e 'const u = new URL(process.argv[1]); u.searchParams.delete("schema"); process.stdout.write(u.toString())' "$TARGET")"

mkdir -p backups
DUMP="backups/doctor_salam_$(date +%Y%m%d-%H%M%S).dump"

echo "1/3 dumping $(grep -o 'doctor_salam' .env | head -1) (local) ..."
set -a
eval "$(node --env-file=.env -e '
  const u = new URL(process.env.DATABASE_URL);
  console.log(`export PGHOST=${u.hostname} PGPORT=${u.port || 5432} PGUSER=${decodeURIComponent(u.username)} PGPASSWORD=${decodeURIComponent(u.password)} PGDATABASE=${u.pathname.slice(1).split("?")[0]}`);')"
set +a
docker run --rm --network host \
  -e PGHOST -e PGPORT -e PGUSER -e PGPASSWORD -e PGDATABASE \
  -v "$PWD/backups:/backup" postgres:17 \
  pg_dump -Fc -n public -f "/backup/$(basename "$DUMP")"
echo "    wrote $DUMP ($(du -h "$DUMP" | cut -f1))"

echo "2/3 checking the target is empty ..."
if ! existing="$(docker run --rm --network host postgres:17 psql "$TARGET" -Atc \
  "select count(*) from information_schema.tables where table_schema='public' and table_name='user'")"; then
  echo "error: cannot reach the target with psql. Check the user, password and sslmode=require." >&2
  exit 1
fi
if [ "$existing" != "0" ]; then
  echo "error: the target already has tables. Create a fresh database, or drop it first." >&2
  exit 1
fi

echo "3/3 restoring into the target ..."
set +e
docker run --rm --network host -v "$PWD/backups:/backup:ro" postgres:17 \
  pg_restore --no-owner --no-acl -d "$TARGET" "/backup/$(basename "$DUMP")"
restore_status=$?
set -e
# "schema public already exists" is expected on Prisma Postgres and harmless,
# so pg_restore can exit 1 while every row arrived. The counts below decide.
if [ "$restore_status" -ne 0 ]; then
  echo "    warning: pg_restore exited $restore_status, checking the rows anyway"
fi

echo
echo "rows in the target (source in brackets):"
# Read the source counts through an explicit URL: once .env.local holds the
# hosted strings, the app resolver would point at the target, not the source.
SOURCE_URL="$(node --env-file=.env -e 'process.stdout.write(process.env.DATABASE_URL ?? "")' 2>/dev/null || true)"
source_counts="? ? ? ?"
if [ -n "$SOURCE_URL" ]; then
  source_counts="$(node --import tsx scripts/db-counts.ts "$SOURCE_URL" 2>/dev/null || echo "? ? ? ?")"
fi
target_counts="$(docker run --rm --network host postgres:17 psql "$TARGET" -Atc \
  "select (select count(*) from \"user\") || ' ' || (select count(*) from \"DoctorProfile\") || ' ' || (select count(*) from \"Blog\") || ' ' || (select count(*) from category)")"
echo "  user        => $target_counts"
echo "               ($source_counts)"

if [ "$target_counts" != "$source_counts" ]; then
  echo "error: the counts differ. Do not point the app here yet." >&2
  exit 1
fi
echo
  echo "ok: every row arrived."

echo
echo "next: paste the console block into .env.local (values in that file win over .env),"
echo "      then restart the app and check it with: pnpm db:check"
echo "the migration history travels with the dump, so no 'prisma migrate deploy' is needed."
