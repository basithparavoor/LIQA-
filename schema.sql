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
  meta jsonb not null default '{}'::jsonb,
  edit_token text,
  edit_enabled boolean not null default false,
  edited_at timestamptz,
  checked_in boolean not null default false,
  checked_in_at timestamptz,
  checked_in_by text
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
  add column if not exists meta jsonb not null default '{}'::jsonb,
  add column if not exists edit_token text,
  add column if not exists edit_enabled boolean not null default false,
  add column if not exists edited_at timestamptz,
  add column if not exists checked_in boolean not null default false,
  add column if not exists checked_in_at timestamptz,
  add column if not exists checked_in_by text;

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

-- Admin, editor, viewer, and active reception roles can view records; admin/editor can update/delete; reception checks in via RPC.
drop policy if exists "Admins can view registrations" on public.registrations;
create policy "Admins can view registrations"
  on public.registrations for select to authenticated
  using (
    (auth.jwt() -> 'app_metadata' ->> 'role') in ('admin', 'editor', 'viewer')
    or (
      (auth.jwt() -> 'app_metadata' ->> 'role') = 'reception'
      and coalesce(nullif(auth.jwt() -> 'app_metadata' ->> 'active_from', '')::timestamptz, '-infinity'::timestamptz) <= now()
      and coalesce(nullif(auth.jwt() -> 'app_metadata' ->> 'active_until', '')::timestamptz, 'infinity'::timestamptz) >= now()
    )
  );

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
create unique index if not exists registrations_edit_token_uidx on public.registrations (edit_token) where edit_token is not null;

-- Self-service edit RPCs for selected registrants granted an edit link by Admin
create or replace function public.get_registration_for_edit(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  rec public.registrations%rowtype;
  merged jsonb;
begin
  if coalesce(length(trim(p_token)), 0) < 12 then
    return null;
  end if;

  select * into rec
  from public.registrations
  where edit_token = trim(p_token)
    and edit_enabled = true
  limit 1;

  if not found then
    return null;
  end if;

  merged := jsonb_strip_nulls(jsonb_build_object(
    'full_name', rec.full_name,
    'email', rec.email,
    'phone', rec.phone,
    'whatsapp', rec.whatsapp,
    'place', rec.place,
    'post_office', rec.post_office,
    'district', rec.district,
    'state', rec.state,
    'pin', rec.pin,
    'department', rec.department,
    'institution', rec.institution,
    'moral_unit', rec.moral_unit,
    'moral_division', rec.moral_division,
    'designation', rec.designation,
    'tgi_id', rec.tgi_id,
    'attending_liqa', rec.attending_liqa,
    'food_preference', rec.food_preference,
    'with_family', rec.with_family,
    'family_total', rec.family_total,
    'male_members', rec.male_members,
    'female_members', rec.female_members,
    'adult_members', rec.adult_members,
    'child_members', rec.child_members,
    'at_main_campus', rec.at_main_campus,
    'arrival_date', rec.arrival_date,
    'arrival_time', rec.arrival_time,
    'departure_date', rec.departure_date,
    'departure_time', rec.departure_time
  )) || coalesce(rec.answers, '{}'::jsonb);

  return jsonb_build_object(
    'id', rec.id,
    'created_at', rec.created_at,
    'edited_at', rec.edited_at,
    'answers', merged,
    'meta', coalesce(rec.meta, '{}'::jsonb)
  );
end;
$$;

create or replace function public.submit_registration_edit(p_token text, p_payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  rec public.registrations%rowtype;
  ans jsonb;
  next_meta jsonb;
  has_val boolean;
begin
  if coalesce(length(trim(p_token)), 0) < 12 or p_payload is null then
    raise exception 'Invalid edit request.';
  end if;

  select * into rec
  from public.registrations
  where edit_token = trim(p_token)
    and edit_enabled = true
  limit 1;

  if not found then
    raise exception 'This edit link is invalid or has been disabled.';
  end if;

  ans := coalesce(p_payload -> 'answers', '{}'::jsonb);
  select exists (
    select 1 from jsonb_each_text(ans) as kv(k, v)
    where nullif(trim(v), '') is not null
  ) into has_val;

  if not coalesce(has_val, false) then
    raise exception 'Cannot save an empty registration.';
  end if;

  next_meta := coalesce(rec.meta, '{}'::jsonb)
    || coalesce(p_payload -> 'meta', '{}'::jsonb)
    || jsonb_build_object('lastEditedByRegistrantAt', now());
  if (rec.meta ->> 'refCode') is not null then
    next_meta := next_meta || jsonb_build_object('refCode', rec.meta ->> 'refCode');
  end if;

  update public.registrations
  set
    full_name = nullif(trim(coalesce(p_payload ->> 'full_name', '')), ''),
    email = nullif(trim(coalesce(p_payload ->> 'email', '')), ''),
    phone = nullif(trim(coalesce(p_payload ->> 'phone', '')), ''),
    whatsapp = nullif(trim(coalesce(p_payload ->> 'whatsapp', '')), ''),
    place = nullif(trim(coalesce(p_payload ->> 'place', '')), ''),
    post_office = nullif(trim(coalesce(p_payload ->> 'post_office', '')), ''),
    district = nullif(trim(coalesce(p_payload ->> 'district', '')), ''),
    state = nullif(trim(coalesce(p_payload ->> 'state', '')), ''),
    pin = nullif(trim(coalesce(p_payload ->> 'pin', '')), ''),
    department = nullif(trim(coalesce(p_payload ->> 'department', '')), ''),
    institution = nullif(trim(coalesce(p_payload ->> 'institution', '')), ''),
    moral_unit = nullif(trim(coalesce(p_payload ->> 'moral_unit', '')), ''),
    moral_division = nullif(trim(coalesce(p_payload ->> 'moral_division', '')), ''),
    designation = nullif(trim(coalesce(p_payload ->> 'designation', '')), ''),
    tgi_id = nullif(trim(coalesce(p_payload ->> 'tgi_id', '')), ''),
    attending_liqa = nullif(trim(coalesce(p_payload ->> 'attending_liqa', '')), ''),
    food_preference = nullif(trim(coalesce(p_payload ->> 'food_preference', '')), ''),
    with_family = nullif(trim(coalesce(p_payload ->> 'with_family', '')), ''),
    family_total = coalesce(nullif(p_payload ->> 'family_total', '')::integer, 0),
    male_members = coalesce(nullif(p_payload ->> 'male_members', '')::integer, 0),
    female_members = coalesce(nullif(p_payload ->> 'female_members', '')::integer, 0),
    adult_members = coalesce(nullif(p_payload ->> 'adult_members', '')::integer, 0),
    child_members = coalesce(nullif(p_payload ->> 'child_members', '')::integer, 0),
    at_main_campus = nullif(trim(coalesce(p_payload ->> 'at_main_campus', '')), ''),
    arrival_date = nullif(trim(coalesce(p_payload ->> 'arrival_date', '')), '')::date,
    arrival_time = nullif(trim(coalesce(p_payload ->> 'arrival_time', '')), '')::time,
    departure_date = nullif(trim(coalesce(p_payload ->> 'departure_date', '')), '')::date,
    departure_time = nullif(trim(coalesce(p_payload ->> 'departure_time', '')), '')::time,
    answers = ans,
    meta = next_meta,
    edited_at = now()
  where id = rec.id
  returning * into rec;

  return jsonb_build_object(
    'id', rec.id,
    'edited_at', rec.edited_at,
    'meta', rec.meta
  );
end;
$$;

grant execute on function public.get_registration_for_edit(text) to anon, authenticated;
grant execute on function public.submit_registration_edit(text, jsonb) to anon, authenticated;

-- Check whether a previously submitted registration still exists (without returning any PII)
create or replace function public.check_registration_status(
  p_id uuid default null,
  p_ref_code text default null,
  p_phone text default null,
  p_email text default null
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_id is not null then
    return exists (select 1 from public.registrations where id = p_id);
  end if;
  if nullif(trim(coalesce(p_ref_code, '')), '') is not null then
    return exists (
      select 1 from public.registrations
      where meta ->> 'refCode' = trim(p_ref_code)
    );
  end if;
  if nullif(trim(coalesce(p_phone, '')), '') is not null or nullif(trim(coalesce(p_email, '')), '') is not null then
    return exists (
      select 1 from public.registrations
      where (nullif(trim(coalesce(p_phone, '')), '') is not null and phone = trim(p_phone))
         or (nullif(trim(coalesce(p_email, '')), '') is not null and lower(email) = lower(trim(p_email)))
    );
  end if;
  return false;
end;
$$;

grant execute on function public.check_registration_status(uuid, text, text, text) to anon, authenticated;

-- Check-in RPC usable by Admin, Editor, and active Reception users (enforces scheduled active_from / active_until window)
create or replace function public.check_in_registration(
  p_id uuid,
  p_checked_in boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_role text;
  act_from timestamptz;
  act_until timestamptz;
  caller_email text;
  updated_row public.registrations%rowtype;
begin
  caller_role := coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '');
  caller_email := coalesce(nullif(auth.jwt() ->> 'email', ''), caller_role);

  if caller_role not in ('admin', 'editor', 'reception') then
    raise exception 'Permission denied for check-in.';
  end if;

  if caller_role = 'reception' then
    act_from := coalesce(nullif(auth.jwt() -> 'app_metadata' ->> 'active_from', '')::timestamptz, '-infinity'::timestamptz);
    act_until := coalesce(nullif(auth.jwt() -> 'app_metadata' ->> 'active_until', '')::timestamptz, 'infinity'::timestamptz);
    if now() < act_from then
      raise exception 'Reception account is not active yet.';
    end if;
    if now() > act_until then
      raise exception 'Reception account activation window has ended.';
    end if;
  end if;

  update public.registrations
  set
    checked_in = coalesce(p_checked_in, true),
    checked_in_at = case when coalesce(p_checked_in, true) then now() else null end,
    checked_in_by = case when coalesce(p_checked_in, true) then caller_email else null end
  where id = p_id
  returning * into updated_row;

  if not found then
    raise exception 'Registration record not found.';
  end if;

  return to_jsonb(updated_row);
end;
$$;

grant execute on function public.check_in_registration(uuid, boolean) to authenticated;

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
declare
  v_is_editing boolean := coalesce((p_meta ->> 'isEditing')::boolean, false);
  v_edit_reg_id text := nullif(trim(coalesce(p_meta ->> 'editRegistrationId', '')), '');
  v_edit_ref text := nullif(trim(coalesce(p_meta ->> 'editRefCode', '')), '');
begin
  if p_session_id is null or coalesce(length(trim(p_session_secret)), 0) < 8 then
    return;
  end if;

  -- Auto-prune 0-field offline/abandoned browsing sessions older than 20 minutes
  delete from public.live_form_drafts
  where filled_count = 0
    and (
      (is_online = false and last_active_at < now() - interval '20 minutes')
      or last_active_at < now() - interval '60 minutes'
    );

  -- Prevent duplicate live drafts when the same registration is edited across tabs/devices
  if v_is_editing and (v_edit_reg_id is not null or v_edit_ref is not null) then
    delete from public.live_form_drafts
    where session_id <> p_session_id
      and coalesce((meta ->> 'isEditing')::boolean, false) = true
      and (
        (v_edit_reg_id is not null and nullif(trim(coalesce(meta ->> 'editRegistrationId', '')), '') = v_edit_reg_id)
        or (v_edit_ref is not null and nullif(trim(coalesce(meta ->> 'editRefCode', '')), '') = v_edit_ref)
      );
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
declare
  v_is_editing boolean := false;
  v_edit_reg_id text;
  v_edit_ref text;
begin
  if p_session_id is null or coalesce(length(trim(p_session_secret)), 0) < 8 then
    return;
  end if;

  -- Auto-prune 0-field offline/abandoned browsing sessions older than 20 minutes
  delete from public.live_form_drafts
  where filled_count = 0
    and (
      (is_online = false and last_active_at < now() - interval '20 minutes')
      or last_active_at < now() - interval '60 minutes'
    );

  select
    coalesce((meta ->> 'isEditing')::boolean, false),
    nullif(trim(coalesce(meta ->> 'editRegistrationId', '')), ''),
    nullif(trim(coalesce(meta ->> 'editRefCode', '')), '')
  into v_is_editing, v_edit_reg_id, v_edit_ref
  from public.live_form_drafts
  where session_id = p_session_id
    and session_secret = p_session_secret;

  delete from public.live_form_drafts
  where session_id = p_session_id
    and session_secret = p_session_secret;

  if v_is_editing and (v_edit_reg_id is not null or v_edit_ref is not null) then
    delete from public.live_form_drafts
    where coalesce((meta ->> 'isEditing')::boolean, false) = true
      and (
        (v_edit_reg_id is not null and nullif(trim(coalesce(meta ->> 'editRegistrationId', '')), '') = v_edit_reg_id)
        or (v_edit_ref is not null and nullif(trim(coalesce(meta ->> 'editRefCode', '')), '') = v_edit_ref)
      );
  end if;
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

-- 5. Portal Team Live Presence & Activity History (visible to primary Admin only)
create table if not exists public.portal_presence (
  user_id uuid primary key,
  email text not null,
  name text,
  role text not null,
  is_online boolean not null default false,
  last_login_at timestamptz,
  last_logout_at timestamptz,
  last_seen_at timestamptz not null default now(),
  current_view text
);

alter table public.portal_presence enable row level security;
grant select on table public.portal_presence to authenticated;

drop policy if exists "Primary admin can view portal presence" on public.portal_presence;
create policy "Primary admin can view portal presence"
  on public.portal_presence for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create table if not exists public.portal_activity_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid,
  email text not null,
  name text,
  role text not null,
  event_type text not null,
  details text,
  meta jsonb not null default '{}'::jsonb
);

alter table public.portal_activity_logs enable row level security;
grant select, delete on table public.portal_activity_logs to authenticated;

drop policy if exists "Primary admin can view activity logs" on public.portal_activity_logs;
create policy "Primary admin can view activity logs"
  on public.portal_activity_logs for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Primary admin can delete activity logs" on public.portal_activity_logs;
create policy "Primary admin can delete activity logs"
  on public.portal_activity_logs for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create index if not exists portal_activity_logs_created_idx on public.portal_activity_logs (created_at desc);

create or replace function public.portal_report_presence(
  p_event text default 'heartbeat',
  p_current_view text default null,
  p_details text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid;
  u_email text;
  u_name text;
  u_role text;
  ev text;
begin
  uid := auth.uid();
  u_email := coalesce(nullif(auth.jwt() ->> 'email', ''), 'unknown');
  u_name := nullif(trim(coalesce(auth.jwt() -> 'user_metadata' ->> 'name', '')), '');
  u_role := lower(coalesce(auth.jwt() -> 'app_metadata' ->> 'role', ''));

  if uid is null or u_role not in ('admin', 'editor', 'viewer', 'reception') then
    return;
  end if;

  ev := lower(coalesce(trim(p_event), 'heartbeat'));

  insert into public.portal_presence (
    user_id, email, name, role, is_online,
    last_login_at, last_logout_at, last_seen_at, current_view
  )
  values (
    uid, u_email, u_name, u_role,
    case when ev in ('logout', 'offline') then false else true end,
    case when ev = 'login' then now() else now() end,
    case when ev = 'logout' then now() else null end,
    now(),
    nullif(trim(p_current_view), '')
  )
  on conflict (user_id) do update
  set
    email = excluded.email,
    name = coalesce(excluded.name, public.portal_presence.name),
    role = excluded.role,
    is_online = case when ev in ('logout', 'offline') then false else true end,
    last_login_at = case
      when ev = 'login' then now()
      else coalesce(public.portal_presence.last_login_at, now())
    end,
    last_logout_at = case
      when ev = 'logout' then now()
      else public.portal_presence.last_logout_at
    end,
    last_seen_at = now(),
    current_view = coalesce(nullif(trim(p_current_view), ''), public.portal_presence.current_view);

  if ev in ('login', 'logout') then
    insert into public.portal_activity_logs (user_id, email, name, role, event_type, details)
    values (
      uid, u_email, u_name, u_role, ev,
      coalesce(nullif(trim(p_details), ''), case when ev = 'login' then 'Signed in to portal' else 'Signed out of portal' end)
    );
  end if;
end;
$$;

create or replace function public.portal_log_activity(
  p_event_type text,
  p_details text default null,
  p_meta jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid;
  u_email text;
  u_name text;
  u_role text;
begin
  uid := auth.uid();
  u_email := coalesce(nullif(auth.jwt() ->> 'email', ''), 'unknown');
  u_name := nullif(trim(coalesce(auth.jwt() -> 'user_metadata' ->> 'name', '')), '');
  u_role := lower(coalesce(auth.jwt() -> 'app_metadata' ->> 'role', ''));

  if uid is null or u_role not in ('admin', 'editor', 'viewer', 'reception') then
    return;
  end if;

  update public.portal_presence
  set last_seen_at = now(), is_online = true
  where user_id = uid;

  insert into public.portal_activity_logs (user_id, email, name, role, event_type, details, meta)
  values (
    uid, u_email, u_name, u_role,
    coalesce(nullif(trim(p_event_type), ''), 'action'),
    nullif(trim(p_details), ''),
    coalesce(p_meta, '{}'::jsonb)
  );
end;
$$;

grant execute on function public.portal_report_presence(text, text, text) to authenticated;
grant execute on function public.portal_log_activity(text, text, jsonb) to authenticated;

alter table public.portal_presence replica identity full;
alter table public.portal_activity_logs replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'portal_presence'
  ) then
    execute 'alter publication supabase_realtime add table public.portal_presence';
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'portal_activity_logs'
  ) then
    execute 'alter publication supabase_realtime add table public.portal_activity_logs';
  end if;
end $$;
