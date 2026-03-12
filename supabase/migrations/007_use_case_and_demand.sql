-- Add use_case column to profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS use_case text;

-- School demand waitlist
CREATE TABLE IF NOT EXISTS public.school_demand (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  school_id uuid REFERENCES public.schools(id) ON DELETE SET NULL,
  school_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Unique constraint: one demand entry per user+school
CREATE UNIQUE INDEX IF NOT EXISTS school_demand_user_school_unique
  ON public.school_demand (user_id, COALESCE(school_id, '00000000-0000-0000-0000-000000000000'));

ALTER TABLE public.school_demand ENABLE ROW LEVEL SECURITY;

-- Users can view their own demand entries
DROP POLICY IF EXISTS demand_select_own ON public.school_demand;
CREATE POLICY demand_select_own
  ON public.school_demand FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own demand entries
DROP POLICY IF EXISTS demand_insert_own ON public.school_demand;
CREATE POLICY demand_insert_own
  ON public.school_demand FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Service role / admin can read all (for analytics)
DROP POLICY IF EXISTS demand_select_service ON public.school_demand;
CREATE POLICY demand_select_service
  ON public.school_demand FOR SELECT
  USING (auth.role() = 'service_role');
