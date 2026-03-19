-- =========================
-- COURSE EQUIVALENCIES
-- =========================

create table if not exists public.course_equivalencies (
  id uuid primary key default gen_random_uuid(),

  -- Source course (external institution)
  source_course_id uuid not null
    references public.courses(id)
    on delete cascade,

  -- Target course (receiving institution)
  target_course_id uuid not null
    references public.courses(id)
    on delete cascade,

  -- Explicit target university (required for multi-target comparison)
  target_school_id uuid not null
    references public.schools(id)
    on delete cascade,

  -- Year the equivalency was reviewed/established
  review_year integer,

  -- Type of equivalency (DIRECT, ELECTIVE, etc.)
  equivalency_type text,

  -- Matrix source identifier ('ud_transfer_matrix', etc.)
  source text not null,

  -- Identifier tying multiple rows together for N:M AND requirements
  group_id uuid not null default gen_random_uuid(),

  created_at timestamptz not null default now(),

  -- Prevent duplicate mappings within the same group requirement
  unique (source_course_id, target_course_id, group_id)
);

-- =========================
-- INDEXES
-- =========================

create index if not exists course_equivalencies_source_course_idx
on public.course_equivalencies (source_course_id);

create index if not exists course_equivalencies_target_course_idx
on public.course_equivalencies (target_course_id);

create index if not exists course_equivalencies_target_school_idx
on public.course_equivalencies (target_school_id);

create index if not exists course_equivalencies_source_idx
on public.course_equivalencies (source);

create index if not exists course_equivalencies_group_idx
on public.course_equivalencies (group_id);

-- =========================
-- ROW LEVEL SECURITY
-- =========================

alter table public.course_equivalencies enable row level security;

-- Allow public read access to equivalencies
drop policy if exists "Enable public read access for course equivalencies" on public.course_equivalencies;
create policy "Enable public read access for course equivalencies" 
  on public.course_equivalencies
  for select
  using (true);

-- Allow service role to manage equivalencies
drop policy if exists "Enable service role access for course equivalencies" on public.course_equivalencies;
create policy "Enable service role access for course equivalencies" 
  on public.course_equivalencies
  using (auth.jwt() ->> 'role' = 'service_role');