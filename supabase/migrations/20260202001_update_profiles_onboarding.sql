-- Create enum for student type
create type public.student_type as enum ('HIGH_SCHOOL', 'COLLEGE');

-- Create schools table
create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  state char(2) not null check (state ~ '^[A-Z]{2}$'),
  city text,
  system text,
  is_supported boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for schools
create index if not exists schools_state_idx on public.schools (state);
create index if not exists schools_is_supported_idx on public.schools (is_supported);

-- Create school_aliases table
create table if not exists public.school_aliases (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  alias text not null,
  normalized_alias text not null,
  created_at timestamptz not null default now()
);

-- Indexes for school_aliases
create index if not exists school_aliases_school_id_idx on public.school_aliases (school_id);
create index if not exists school_aliases_normalized_alias_idx on public.school_aliases (normalized_alias);
create unique index if not exists school_aliases_school_id_normalized_alias_idx on public.school_aliases (school_id, normalized_alias);

-- Update profiles table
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

-- Enable RLS on new tables
alter table public.schools enable row level security;
alter table public.school_aliases enable row level security;

-- RLS Policies for schools and aliases (Public Read, Admin Write)
create policy "Allow public read access on schools"
  on public.schools for select
  using (true);

create policy "Allow public read access on school_aliases"
  on public.school_aliases for select
  using (true);

-- No write policies for public users on schools/aliases (Service role only)

-- Updated_at trigger for schools
create trigger set_schools_updated_at
  before update on public.schools
  for each row execute procedure public.set_updated_at();




-- Ensure the function exists and is robust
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
  on conflict (id) do update set email = excluded.email;

  return new;
end;
$$;

-- Drop the trigger to ensure we can recreate it cleanly
drop trigger if exists on_auth_user_created on auth.users;

-- Recreate the trigger
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Backfill missing profiles for existing users
-- This fixes the issue for users currently in strict limbo
insert into public.profiles (id, email, full_name)
select 
    id, 
    email, 
    raw_user_meta_data->>'full_name'
from auth.users
where id not in (select id from public.profiles);