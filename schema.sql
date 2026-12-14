-- Run this entire script in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  place text not null,
  district text not null,
  state text not null,
  pin text,
  department text not null check (department in ('DIRECTORATE','COLLEGE OF INTEGRATED STUDIES','MODEL ACADEMY','MORAL ACADEMY','GROUP OF SCHOOLS','QURANIC SCHOOLS','COHI')),
  institution text not null,
  designation text not null,
  food_preference text not null check (food_preference in ('VEG','NON-VEG')),
  with_family text not null check (with_family in ('YES','NO')),
  family_total integer not null default 0 check (family_total >= 0),
  male_members integer not null default 0 check (male_members >= 0),
  female_members integer not null default 0 check (female_members >= 0),
  adult_members integer not null default 0 check (adult_members >= 0),
  child_members integer not null default 0 check (child_members >= 0),
  arrival_date date not null,
  arrival_time time not null,
  departure_date date not null,
  departure_time time not null,
  constraint family_counts_consistent check (
    (with_family = 'NO' and family_total = 0 and male_members = 0 and female_members = 0 and adult_members = 0 and child_members = 0)
    or (with_family = 'YES' and family_total > 0 and male_members + female_members = family_total and adult_members + child_members = family_total)
  ),
  constraint departure_not_before_arrival check ((departure_date + departure_time) >= (arrival_date + arrival_time))
);

alter table public.registrations enable row level security;

-- Public users can submit registrations, but cannot read or change records.
drop policy if exists "Public can submit registrations" on public.registrations;
create policy "Public can submit registrations"
  on public.registrations for insert to anon, authenticated
  with check (true);

-- Only users whose app_metadata.role is set to 'admin' can view/manage records.
drop policy if exists "Admins can view registrations" on public.registrations;
create policy "Admins can view registrations"
  on public.registrations for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update registrations" on public.registrations;
create policy "Admins can update registrations"
  on public.registrations for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete registrations" on public.registrations;
create policy "Admins can delete registrations"
  on public.registrations for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create index if not exists registrations_created_at_idx on public.registrations (created_at desc);
create index if not exists registrations_department_idx on public.registrations (department);
