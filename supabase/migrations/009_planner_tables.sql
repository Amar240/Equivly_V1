-- Add academic system preference to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS academic_system text DEFAULT 'semester';
-- Valid values: 'semester', 'quarter'

-- User semesters / terms
CREATE TABLE IF NOT EXISTS public.user_semesters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label text NOT NULL,
  term_type text NOT NULL DEFAULT 'fall',
  year integer NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_semesters ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS semesters_select_own ON public.user_semesters;
CREATE POLICY semesters_select_own ON public.user_semesters FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS semesters_insert_own ON public.user_semesters;
CREATE POLICY semesters_insert_own ON public.user_semesters FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS semesters_update_own ON public.user_semesters;
CREATE POLICY semesters_update_own ON public.user_semesters FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS semesters_delete_own ON public.user_semesters;
CREATE POLICY semesters_delete_own ON public.user_semesters FOR DELETE USING (auth.uid() = user_id);

-- Planned courses within semesters
CREATE TABLE IF NOT EXISTS public.user_planned_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  semester_id uuid NOT NULL REFERENCES public.user_semesters(id) ON DELETE CASCADE,
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  custom_code text,
  custom_title text,
  credits integer NOT NULL DEFAULT 3,
  is_transfer boolean NOT NULL DEFAULT false,
  source_school_name text,
  equivalency_id uuid REFERENCES public.course_equivalencies(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_planned_courses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS planned_select_own ON public.user_planned_courses;
CREATE POLICY planned_select_own ON public.user_planned_courses FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS planned_insert_own ON public.user_planned_courses;
CREATE POLICY planned_insert_own ON public.user_planned_courses FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS planned_update_own ON public.user_planned_courses;
CREATE POLICY planned_update_own ON public.user_planned_courses FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS planned_delete_own ON public.user_planned_courses;
CREATE POLICY planned_delete_own ON public.user_planned_courses FOR DELETE USING (auth.uid() = user_id);
