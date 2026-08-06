-- Secure, tenant-isolated schema for the shared school timetable application.
-- This migration intentionally uses ONLY timetable_* objects so it can coexist with
-- other applications in the same Supabase project.

create extension if not exists pgcrypto;

create table if not exists public.timetable_schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 160),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

create table if not exists public.timetable_members (
  school_id uuid not null references public.timetable_schools(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (school_id, user_id)
);

-- SECURITY DEFINER functions avoid recursive RLS checks on timetable_members.
create or replace function public.timetable_can_access(p_school_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.timetable_schools s
    where s.id = p_school_id and s.owner_id = auth.uid()
  ) or exists (
    select 1 from public.timetable_members m
    where m.school_id = p_school_id and m.user_id = auth.uid()
  );
$$;

create or replace function public.timetable_is_owner(p_school_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.timetable_schools s where s.id = p_school_id and s.owner_id = auth.uid());
$$;

create or replace function public.timetable_can_edit(p_school_id uuid)
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.timetable_schools s
    where s.id = p_school_id and s.owner_id = auth.uid()
  ) or exists (
    select 1 from public.timetable_members m
    where m.school_id = p_school_id
      and m.user_id = auth.uid()
      and m.role in ('admin', 'editor')
  );
$$;

create table if not exists public.timetable_teachers (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.timetable_schools(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 160),
  code text not null check (char_length(trim(code)) between 1 and 32),
  email text,
  phone text,
  color text not null default '#3b82f6',
  max_periods_per_day smallint not null default 5 check (max_periods_per_day between 1 and 10),
  unavailable_slots jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, code),
  unique (school_id, id)
);

create table if not exists public.timetable_classes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.timetable_schools(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 64),
  grade smallint not null check (grade between 1 and 5),
  main_teacher_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, name),
  unique (school_id, id),
  foreign key (school_id, main_teacher_id) references public.timetable_teachers(school_id, id) on delete set null (main_teacher_id)
);

create table if not exists public.timetable_subjects (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.timetable_schools(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  code text not null check (char_length(trim(code)) between 1 and 32),
  color text not null default '#10b981',
  requires_special_room boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, code),
  unique (school_id, id)
);

create table if not exists public.timetable_assignments (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.timetable_schools(id) on delete cascade,
  class_id uuid not null references public.timetable_classes(id) on delete cascade,
  subject_id uuid not null references public.timetable_subjects(id) on delete cascade,
  teacher_id uuid not null references public.timetable_teachers(id) on delete restrict,
  periods_per_week smallint not null check (periods_per_week between 1 and 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (school_id, class_id, subject_id),
  foreign key (school_id, class_id) references public.timetable_classes(school_id, id) on delete cascade,
  foreign key (school_id, subject_id) references public.timetable_subjects(school_id, id) on delete cascade,
  foreign key (school_id, teacher_id) references public.timetable_teachers(school_id, id) on delete restrict
);

create table if not exists public.timetable_entries (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.timetable_schools(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 2 and 7),
  period_no smallint not null check (period_no between 1 and 10),
  class_id uuid not null references public.timetable_classes(id) on delete cascade,
  subject_id uuid not null references public.timetable_subjects(id) on delete restrict,
  teacher_id uuid not null references public.timetable_teachers(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint timetable_entries_class_slot_key unique (school_id, day_of_week, period_no, class_id),
  constraint timetable_entries_teacher_slot_key unique (school_id, day_of_week, period_no, teacher_id),
  foreign key (school_id, class_id) references public.timetable_classes(school_id, id) on delete cascade,
  foreign key (school_id, subject_id) references public.timetable_subjects(school_id, id) on delete restrict,
  foreign key (school_id, teacher_id) references public.timetable_teachers(school_id, id) on delete restrict
);

create index if not exists timetable_entries_school_class_idx on public.timetable_entries(school_id, class_id);
create index if not exists timetable_entries_school_teacher_idx on public.timetable_entries(school_id, teacher_id);

create or replace function public.timetable_touch_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;

drop trigger if exists timetable_teachers_touch on public.timetable_teachers;
create trigger timetable_teachers_touch before update on public.timetable_teachers for each row execute function public.timetable_touch_updated_at();
drop trigger if exists timetable_classes_touch on public.timetable_classes;
create trigger timetable_classes_touch before update on public.timetable_classes for each row execute function public.timetable_touch_updated_at();
drop trigger if exists timetable_subjects_touch on public.timetable_subjects;
create trigger timetable_subjects_touch before update on public.timetable_subjects for each row execute function public.timetable_touch_updated_at();
drop trigger if exists timetable_assignments_touch on public.timetable_assignments;
create trigger timetable_assignments_touch before update on public.timetable_assignments for each row execute function public.timetable_touch_updated_at();
drop trigger if exists timetable_entries_touch on public.timetable_entries;
create trigger timetable_entries_touch before update on public.timetable_entries for each row execute function public.timetable_touch_updated_at();

alter table public.timetable_schools enable row level security;
alter table public.timetable_members enable row level security;
alter table public.timetable_teachers enable row level security;
alter table public.timetable_classes enable row level security;
alter table public.timetable_subjects enable row level security;
alter table public.timetable_assignments enable row level security;
alter table public.timetable_entries enable row level security;

-- Policies are recreated so this migration is safe to re-run.
drop policy if exists timetable_schools_select on public.timetable_schools;
create policy timetable_schools_select on public.timetable_schools for select to authenticated using (public.timetable_can_access(id));
drop policy if exists timetable_schools_insert on public.timetable_schools;
create policy timetable_schools_insert on public.timetable_schools for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists timetable_schools_update on public.timetable_schools;
create policy timetable_schools_update on public.timetable_schools for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists timetable_members_select on public.timetable_members;
create policy timetable_members_select on public.timetable_members for select to authenticated using (public.timetable_can_access(school_id));
drop policy if exists timetable_members_insert on public.timetable_members;
create policy timetable_members_insert on public.timetable_members for insert to authenticated with check (public.timetable_is_owner(school_id));
drop policy if exists timetable_members_update on public.timetable_members;
create policy timetable_members_update on public.timetable_members for update to authenticated using (public.timetable_is_owner(school_id)) with check (public.timetable_is_owner(school_id));
drop policy if exists timetable_members_delete on public.timetable_members;
create policy timetable_members_delete on public.timetable_members for delete to authenticated using (public.timetable_is_owner(school_id));

-- Tenant tables: members can read; admins/editors can change.
drop policy if exists timetable_teachers_access on public.timetable_teachers;
create policy timetable_teachers_access on public.timetable_teachers for select to authenticated using (public.timetable_can_access(school_id));
drop policy if exists timetable_teachers_edit on public.timetable_teachers;
create policy timetable_teachers_edit on public.timetable_teachers for all to authenticated using (public.timetable_can_edit(school_id)) with check (public.timetable_can_edit(school_id));
drop policy if exists timetable_classes_access on public.timetable_classes;
create policy timetable_classes_access on public.timetable_classes for select to authenticated using (public.timetable_can_access(school_id));
drop policy if exists timetable_classes_edit on public.timetable_classes;
create policy timetable_classes_edit on public.timetable_classes for all to authenticated using (public.timetable_can_edit(school_id)) with check (public.timetable_can_edit(school_id));
drop policy if exists timetable_subjects_access on public.timetable_subjects;
create policy timetable_subjects_access on public.timetable_subjects for select to authenticated using (public.timetable_can_access(school_id));
drop policy if exists timetable_subjects_edit on public.timetable_subjects;
create policy timetable_subjects_edit on public.timetable_subjects for all to authenticated using (public.timetable_can_edit(school_id)) with check (public.timetable_can_edit(school_id));
drop policy if exists timetable_assignments_access on public.timetable_assignments;
create policy timetable_assignments_access on public.timetable_assignments for select to authenticated using (public.timetable_can_access(school_id));
drop policy if exists timetable_assignments_edit on public.timetable_assignments;
create policy timetable_assignments_edit on public.timetable_assignments for all to authenticated using (public.timetable_can_edit(school_id)) with check (public.timetable_can_edit(school_id));
drop policy if exists timetable_entries_access on public.timetable_entries;
create policy timetable_entries_access on public.timetable_entries for select to authenticated using (public.timetable_can_access(school_id));

-- Atomic owner bootstrap: the caller becomes owner and admin in one transaction.
create or replace function public.timetable_create_school(p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_school public.timetable_schools;
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'code', 'UNAUTHENTICATED'); end if;
  insert into public.timetable_schools(name, owner_id) values (trim(p_name), auth.uid()) returning * into v_school;
  insert into public.timetable_members(school_id, user_id, role) values (v_school.id, auth.uid(), 'admin');
  return jsonb_build_object('ok', true, 'school', to_jsonb(v_school));
end; $$;

-- Only RPC functions mutate timetable_entries; no direct client write policies are granted.
create or replace function public.timetable_save_entry(
  p_school_id uuid, p_day_of_week smallint, p_period_no smallint,
  p_class_id uuid, p_subject_id uuid, p_teacher_id uuid
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_entry public.timetable_entries; v_max smallint; v_constraint text;
begin
  if not public.timetable_can_edit(p_school_id) then return jsonb_build_object('ok', false, 'code', 'FORBIDDEN'); end if;
  if not exists (select 1 from public.timetable_classes where id=p_class_id and school_id=p_school_id)
     or not exists (select 1 from public.timetable_subjects where id=p_subject_id and school_id=p_school_id)
     or not exists (select 1 from public.timetable_teachers where id=p_teacher_id and school_id=p_school_id) then
    return jsonb_build_object('ok', false, 'code', 'INVALID_REFERENCE');
  end if;
  select max_periods_per_day into v_max from public.timetable_teachers where id=p_teacher_id;
  if (select count(*) from public.timetable_entries where school_id=p_school_id and teacher_id=p_teacher_id and day_of_week=p_day_of_week and not (class_id=p_class_id and period_no=p_period_no)) >= v_max then
    return jsonb_build_object('ok', false, 'code', 'TEACHER_DAILY_LIMIT');
  end if;
  begin
    insert into public.timetable_entries(school_id,day_of_week,period_no,class_id,subject_id,teacher_id)
    values(p_school_id,p_day_of_week,p_period_no,p_class_id,p_subject_id,p_teacher_id)
    on conflict (school_id,day_of_week,period_no,class_id) do update set subject_id=excluded.subject_id, teacher_id=excluded.teacher_id
    returning * into v_entry;
  exception when unique_violation then
    get stacked diagnostics v_constraint = constraint_name;
    return jsonb_build_object('ok', false, 'code', case when v_constraint = 'timetable_entries_teacher_slot_key' then 'TEACHER_BUSY' else 'CLASS_BUSY' end);
  end;
  return jsonb_build_object('ok', true, 'entry', to_jsonb(v_entry));
end; $$;

create or replace function public.timetable_delete_entry(p_entry_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_school uuid;
begin
  select school_id into v_school from public.timetable_entries where id=p_entry_id;
  if v_school is null then return jsonb_build_object('ok', false, 'code', 'NOT_FOUND'); end if;
  if not public.timetable_can_edit(v_school) then return jsonb_build_object('ok', false, 'code', 'FORBIDDEN'); end if;
  delete from public.timetable_entries where id=p_entry_id;
  return jsonb_build_object('ok', true);
end; $$;

revoke all on function public.timetable_create_school(text) from public;
grant execute on function public.timetable_create_school(text) to authenticated;

revoke all on function public.timetable_save_entry(uuid,smallint,smallint,uuid,uuid,uuid) from public;
revoke all on function public.timetable_delete_entry(uuid) from public;
grant execute on function public.timetable_save_entry(uuid,smallint,smallint,uuid,uuid,uuid) to authenticated;
grant execute on function public.timetable_delete_entry(uuid) to authenticated;

-- Lock down base table privileges. RLS is the second gate; anon gets no table privileges.
revoke all on public.timetable_schools, public.timetable_members, public.timetable_teachers,
  public.timetable_classes, public.timetable_subjects, public.timetable_assignments,
  public.timetable_entries from anon;
revoke all on public.timetable_schools, public.timetable_members, public.timetable_teachers,
  public.timetable_classes, public.timetable_subjects, public.timetable_assignments,
  public.timetable_entries from authenticated;
grant select, update on public.timetable_schools to authenticated;
grant select, insert, update, delete on public.timetable_members to authenticated;
grant select, insert, update, delete on public.timetable_teachers, public.timetable_classes,
  public.timetable_subjects, public.timetable_assignments to authenticated;
grant select on public.timetable_entries to authenticated;

-- Make Realtime publishing repeatable.
do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'timetable_entries'
  ) then alter publication supabase_realtime add table public.timetable_entries; end if;
end $$;
