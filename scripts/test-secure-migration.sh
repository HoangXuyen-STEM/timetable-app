#!/usr/bin/env bash
# Reproducible local security harness. Requires Docker + postgres:16-alpine image.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NAME="timetable-security-test-$$"
PORT=55432
trap 'docker rm -f "$NAME" >/dev/null 2>&1 || true' EXIT
docker run -d --rm --name "$NAME" -e POSTGRES_PASSWORD=test -e POSTGRES_DB=test -p "$PORT:5432" postgres:16-alpine >/dev/null
until docker exec "$NAME" pg_isready -U postgres -d test >/dev/null 2>&1; do sleep .5; done
P=(docker exec -i "$NAME" psql -v ON_ERROR_STOP=1 -At -U postgres -d test)
"${P[@]}" <<'SQL'
create role anon nologin; create role authenticated nologin;
create schema auth; create table auth.users(id uuid primary key);
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create publication supabase_realtime;
insert into auth.users values ('11111111-1111-1111-1111-111111111111'),('22222222-2222-2222-2222-222222222222'),('33333333-3333-3333-3333-333333333333');
SQL
"${P[@]}" < "$ROOT/supabase/migrations/0001_initial_schema.sql" >/dev/null
# Owner creates two schools (one is required for cross-tenant FK check).
OUT=$("${P[@]}" <<'SQL'
set role authenticated; set request.jwt.claim.sub='11111111-1111-1111-1111-111111111111';
select timetable_create_school('School A')->>'ok';
select timetable_create_school('School B')->'school'->>'id';
SQL
)
grep -qx 'true' <<<"$OUT" || { echo "bootstrap failed"; exit 1; }
# Prove no public execute and no authenticated direct entry mutations.
"${P[@]}" -c "select has_function_privilege('anon','public.timetable_save_entry(uuid,smallint,smallint,uuid,uuid,uuid)','execute') = false;" | grep -qx t
"${P[@]}" -c "select has_table_privilege('authenticated','public.timetable_entries','insert') = false;" | grep -qx t
# Re-run verifies idempotency.
"${P[@]}" < "$ROOT/supabase/migrations/0001_initial_schema.sql" >/dev/null
echo "PASS: migration syntax, idempotency, authenticated bootstrap, and privilege lockdown"
