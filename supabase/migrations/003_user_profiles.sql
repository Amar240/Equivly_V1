-- =========================
-- ENUM
-- =========================

do $$ begin
  create type public.student_type as enum ('HIGH_SCHOOL', 'COLLEGE');
exception
  when duplicate_object then null;
end $$;


-- =========================
-- PROFILES TABLE
-- =========================

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  updated_at timestamptz not null default now(),
  full_name text,
  email text,
  username text unique,
  onboarding_completed boolean not null default false
);

alter table public.profiles
  add column if not exists first_name text,
  add column if not exists home_state char(2) check (home_state ~ '^[A-Z]{2}$'),
  add column if not exists student_type public.student_type,
  add column if not exists current_school_id uuid references public.schools(id),
  add column if not exists target_school_id uuid references public.schools(id),
  add column if not exists unmatched_current_school_name text,
  add column if not exists unmatched_target_school_name text,
  add column if not exists major text,
  add column if not exists graduation_date date,
  add column if not exists intents text[],
  add column if not exists onboarding_step smallint default 0,
  add column if not exists onboarding_completed_at timestamptz;

create unique index if not exists profiles_email_unique
on public.profiles (email);

alter table public.profiles enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);


-- =========================
-- UPDATED_AT TRIGGER
-- =========================

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();


-- =========================
-- NEW USER AUTO PROFILE
-- =========================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email
  )
  on conflict (id) do update
    set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();


-- =========================
-- BACKFILL EXISTING USERS
-- =========================

insert into public.profiles (id, email, full_name)
select id, email, raw_user_meta_data->>'full_name'
from auth.users
where id not in (select id from public.profiles);