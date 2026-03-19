-- =========================
-- COURSES
-- =========================

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),

  school_id uuid not null
    references public.schools(id)
    on delete cascade,

  course_code_raw text not null,
  course_code_normalized text not null,
  title text,
  
  school_name text,

  created_at timestamptz not null default now(),

  unique (school_id, course_code_normalized)
);

create index if not exists courses_school_id_idx
  on public.courses (school_id);

create index if not exists courses_code_norm_idx
  on public.courses (course_code_normalized);

-- 🔹 Optional but recommended for search & matching
alter table public.courses
add column if not exists title_normalized text;

create index if not exists courses_title_normalized_idx
on public.courses (title_normalized);

-- =========================
-- ROW LEVEL SECURITY
-- =========================

alter table public.courses enable row level security;

-- Allow public read access to courses
drop policy if exists "Enable public read access for courses" on public.courses;
create policy "Enable public read access for courses" 
  on public.courses
  for select
  using (true);

-- Allow service role to manage courses
drop policy if exists "Enable service role access for courses" on public.courses;
create policy "Enable service role access for courses" 
  on public.courses
  using (auth.jwt() ->> 'role' = 'service_role');