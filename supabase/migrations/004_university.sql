-- =========================
-- SCHOOLS
-- =========================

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

-- Ensure rerunnability for columns added later
alter table public.schools add column if not exists name_normalized text;

-- Safe backfill before enforcing NOT NULL
update public.schools set name_normalized = lower(regexp_replace(name, '\s+', '', 'g')) where name_normalized is null;

-- Enforce NOT NULL
alter table public.schools alter column name_normalized set not null;

-- Use a deterministic unique index instead of a constraint
create unique index if not exists schools_state_name_norm_unique
on public.schools (state, name_normalized);

create index if not exists schools_state_idx
on public.schools (state);

create index if not exists schools_name_normalized_idx
on public.schools (name_normalized);

create index if not exists schools_is_supported_idx
on public.schools (is_supported);

-- =========================
-- COLLEGE SCORECARD COLUMNS
-- =========================

alter table public.schools add column if not exists tuition_in_state integer;
alter table public.schools add column if not exists tuition_out_of_state integer;
alter table public.schools add column if not exists cost_per_credit_in_state numeric(10,2);
alter table public.schools add column if not exists cost_per_credit_out_of_state numeric(10,2);
alter table public.schools add column if not exists latitude double precision;
alter table public.schools add column if not exists longitude double precision;
alter table public.schools add column if not exists ipeds_unit_id text;
alter table public.schools add column if not exists scorecard_updated_at timestamptz;
alter table public.schools add column if not exists website text;
alter table public.schools add column if not exists online_only boolean;
alter table public.schools add column if not exists institution_level integer;
alter table public.schools add column if not exists student_size integer;
alter table public.schools add column if not exists admission_rate numeric(5,4);
alter table public.schools add column if not exists locale integer;

alter table public.schools enable row level security;

drop policy if exists schools_public_read on public.schools;
create policy schools_public_read
on public.schools
for select
using (true);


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

drop trigger if exists set_schools_updated_at on public.schools;
create trigger set_schools_updated_at
before update on public.schools
for each row execute procedure public.set_updated_at();


-- =========================
-- SCHOOL SOURCES
-- =========================

create table if not exists public.school_sources (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  school_name text,
  source text not null,
  external_id text not null,
  created_at timestamptz not null default now(),
  unique (source, external_id)
);

alter table public.school_sources add column if not exists school_name text;

create index if not exists school_sources_school_id_idx
on public.school_sources (school_id);

alter table public.school_sources enable row level security;

-- Remove public access
drop policy if exists school_sources_public_read on public.school_sources;

-- Restrict access only to the service role
drop policy if exists school_sources_service_role on public.school_sources;
create policy school_sources_service_role
on public.school_sources
to service_role
using (true)
with check (true);

-- =========================
-- SCHOOL ALIASES
-- =========================

create table if not exists public.school_aliases (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  alias text not null,
  normalized_alias text not null,
  created_at timestamptz not null default now()
);

create index if not exists school_aliases_school_id_idx
on public.school_aliases (school_id);

create index if not exists school_aliases_normalized_alias_idx
on public.school_aliases (normalized_alias);

create unique index if not exists school_aliases_school_norm_unique
on public.school_aliases (school_id, normalized_alias);

alter table public.school_aliases enable row level security;

drop policy if exists school_aliases_public_read on public.school_aliases;
create policy school_aliases_public_read
on public.school_aliases
for select
using (true);