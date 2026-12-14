-- Run this entire script in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

-- 1. Registrations table (supports both fixed legacy fields and dynamic/conditional JSON answers)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text,
  email text,
  phone text,
  whatsapp text,
  place text,
  post_office text,
  district text,
  state text,
  pin text,
  department text,
  institution text,
  moral_unit text,
  moral_division text,
  designation text,
  tgi_id text,
  attending_liqa text,
  food_preference text,
  with_family text,
  family_total integer default 0,
  male_members integer default 0,
  female_members integer default 0,
  adult_members integer default 0,
  child_members integer default 0,
  at_main_campus text,
  arrival_date date,
  arrival_time time,
  departure_date date,
  departure_time time,
  answers jsonb not null default '{}'::jsonb,
  meta jsonb not null default '{}'::jsonb
);

-- If upgrading from an older schema, relax rigid legacy constraints so customized forms work freely.
alter table public.registrations
  add column if not exists full_name text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists whatsapp text,
  add column if not exists post_office text,
  add column if not exists moral_unit text,
  add column if not exists moral_division text,
  add column if not exists tgi_id text,
  add column if not exists at_main_campus text,
  add column if not exists attending_liqa text,
  add column if not exists answers jsonb not null default '{}'::jsonb,
  add column if not exists meta jsonb not null default '{}'::jsonb;

alter table public.registrations
  alter column place drop not null,
  alter column district drop not null,
  alter column state drop not null,
  alter column department drop not null,
  alter column institution drop not null,
  alter column designation drop not null,
  alter column food_preference drop not null,
  alter column with_family drop not null,
  alter column family_total drop not null,
  alter column male_members drop not null,
  alter column female_members drop not null,
  alter column adult_members drop not null,
  alter column child_members drop not null,
  alter column arrival_date drop not null,
  alter column arrival_time drop not null,
  alter column departure_date drop not null,
  alter column departure_time drop not null;

alter table public.registrations drop constraint if exists registrations_department_check;
alter table public.registrations drop constraint if exists registrations_food_preference_check;
alter table public.registrations drop constraint if exists registrations_with_family_check;
alter table public.registrations drop constraint if exists registrations_family_total_check;
alter table public.registrations drop constraint if exists registrations_male_members_check;
alter table public.registrations drop constraint if exists registrations_female_members_check;
alter table public.registrations drop constraint if exists registrations_adult_members_check;
alter table public.registrations drop constraint if exists registrations_child_members_check;
alter table public.registrations drop constraint if exists family_counts_consistent;
alter table public.registrations drop constraint if exists departure_not_before_arrival;

alter table public.registrations enable row level security;

grant usage on schema public to anon, authenticated;
grant insert on table public.registrations to anon, authenticated;
grant select, update, delete on table public.registrations to authenticated;

-- Public users can submit non-empty registrations only while registration is open (no endAt or now() <= endAt).
drop policy if exists "Public can submit registrations" on public.registrations;
create policy "Public can submit registrations"
  on public.registrations for insert to anon, authenticated
  with check (
    coalesce(
      (
        select nullif(fc.config -> 'closing' ->> 'endAt', '')::timestamptz >= now()
        from public.form_configs fc
        where fc.id = 'default'
      ),
      true
    )
    and (
      nullif(trim(coalesce(full_name, answers ->> 'full_name', '')), '') is not null
      or nullif(trim(coalesce(phone, answers ->> 'phone', '')), '') is not null
      or nullif(trim(coalesce(email, answers ->> 'email', '')), '') is not null
      or nullif(trim(coalesce(place, answers ->> 'place', '')), '') is not null
      or exists (
        select 1
        from jsonb_each_text(coalesce(answers, '{}'::jsonb)) as kv(k, v)
        where nullif(trim(v), '') is not null
      )
    )
  );

-- Admin, editor, and viewer roles can view records; only admin and editor can update/delete.
drop policy if exists "Admins can view registrations" on public.registrations;
create policy "Admins can view registrations"
  on public.registrations for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor', 'viewer'));

drop policy if exists "Admins can insert registrations" on public.registrations;
create policy "Admins can insert registrations"
  on public.registrations for insert to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'));

drop policy if exists "Admins can update registrations" on public.registrations;
create policy "Admins can update registrations"
  on public.registrations for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'))
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'));

drop policy if exists "Admins can delete registrations" on public.registrations;
create policy "Admins can delete registrations"
  on public.registrations for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'));

create index if not exists registrations_created_at_idx on public.registrations (created_at desc);
create index if not exists registrations_department_idx on public.registrations (department);

-- 2. Dynamic form configuration table (editable from Admin Panel, readable by Public Form)
create table if not exists public.form_configs (
  id text primary key,
  config jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.form_configs enable row level security;

grant select on table public.form_configs to anon, authenticated;
grant insert, update, delete on table public.form_configs to authenticated;

drop policy if exists "Public can read form config" on public.form_configs;
create policy "Public can read form config"
  on public.form_configs for select to anon, authenticated
  using (true);

drop policy if exists "Admins can insert form config" on public.form_configs;
create policy "Admins can insert form config"
  on public.form_configs for insert to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'));

drop policy if exists "Admins can update form config" on public.form_configs;
create policy "Admins can update form config"
  on public.form_configs for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'))
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'));

drop policy if exists "Admins can delete form config" on public.form_configs;
create policy "Admins can delete form config"
  on public.form_configs for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'));

-- 3. Live / In-Progress Form Drafts (tracks visitors currently entering or not yet completed)
create table if not exists public.live_form_drafts (
  session_id uuid primary key,
  session_secret text not null,
  started_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  is_online boolean not null default true,
  full_name text,
  email text,
  phone text,
  department text,
  institution text,
  attending_liqa text,
  current_section text,
  filled_count integer not null default 0,
  required_done integer not null default 0,
  required_total integer not null default 0,
  answers jsonb not null default '{}'::jsonb,
  meta jsonb not null default '{}'::jsonb
);

alter table public.live_form_drafts enable row level security;

grant select, update, delete on table public.live_form_drafts to authenticated;

drop policy if exists "Admins can view live drafts" on public.live_form_drafts;
create policy "Admins can view live drafts"
  on public.live_form_drafts for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor', 'viewer'));

drop policy if exists "Admins can update live drafts" on public.live_form_drafts;
create policy "Admins can update live drafts"
  on public.live_form_drafts for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'))
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'));

drop policy if exists "Admins can delete live drafts" on public.live_form_drafts;
create policy "Admins can delete live drafts"
  on public.live_form_drafts for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor'));

create index if not exists live_form_drafts_last_active_idx on public.live_form_drafts (last_active_at desc);

create or replace function public.upsert_live_draft(
  p_session_id uuid,
  p_session_secret text,
  p_is_online boolean default true,
  p_full_name text default null,
  p_email text default null,
  p_phone text default null,
  p_department text default null,
  p_institution text default null,
  p_attending_liqa text default null,
  p_current_section text default null,
  p_filled_count integer default 0,
  p_required_done integer default 0,
  p_required_total integer default 0,
  p_answers jsonb default '{}'::jsonb,
  p_meta jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_session_id is null or coalesce(length(trim(p_session_secret)), 0) < 8 then
    return;
  end if;

  insert into public.live_form_drafts (
    session_id, session_secret, started_at, last_active_at, is_online,
    full_name, email, phone, department, institution, attending_liqa,
    current_section, filled_count, required_done, required_total, answers, meta
  )
  values (
    p_session_id, p_session_secret, now(), now(), coalesce(p_is_online, true),
    nullif(trim(p_full_name), ''), nullif(trim(p_email), ''), nullif(trim(p_phone), ''),
    nullif(trim(p_department), ''), nullif(trim(p_institution), ''), nullif(trim(p_attending_liqa), ''),
    nullif(trim(p_current_section), ''), greatest(0, coalesce(p_filled_count, 0)),
    greatest(0, coalesce(p_required_done, 0)), greatest(0, coalesce(p_required_total, 0)),
    coalesce(p_answers, '{}'::jsonb), coalesce(p_meta, '{}'::jsonb)
  )
  on conflict (session_id) do update
  set
    last_active_at = now(),
    is_online = coalesce(p_is_online, true),
    full_name = nullif(trim(p_full_name), ''),
    email = nullif(trim(p_email), ''),
    phone = nullif(trim(p_phone), ''),
    department = nullif(trim(p_department), ''),
    institution = nullif(trim(p_institution), ''),
    attending_liqa = nullif(trim(p_attending_liqa), ''),
    current_section = nullif(trim(p_current_section), ''),
    filled_count = greatest(0, coalesce(p_filled_count, 0)),
    required_done = greatest(0, coalesce(p_required_done, 0)),
    required_total = greatest(0, coalesce(p_required_total, 0)),
    answers = coalesce(p_answers, '{}'::jsonb),
    meta = coalesce(p_meta, '{}'::jsonb)
  where public.live_form_drafts.session_secret = p_session_secret;
end;
$$;

create or replace function public.complete_live_draft(
  p_session_id uuid,
  p_session_secret text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_session_id is null or coalesce(length(trim(p_session_secret)), 0) < 8 then
    return;
  end if;
  delete from public.live_form_drafts
  where session_id = p_session_id
    and session_secret = p_session_secret;
end;
$$;

grant execute on function public.upsert_live_draft(uuid, text, boolean, text, text, text, text, text, text, text, integer, integer, integer, jsonb, jsonb) to anon, authenticated;
grant execute on function public.complete_live_draft(uuid, text) to anon, authenticated;

-- 4. Enable Supabase Realtime for live Registrations and In-Progress Drafts
alter table public.registrations replica identity full;
alter table public.live_form_drafts replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'registrations'
  ) then
    execute 'alter publication supabase_realtime add table public.registrations';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'live_form_drafts'
  ) then
    execute 'alter publication supabase_realtime add table public.live_form_drafts';
  end if;
end $$;
