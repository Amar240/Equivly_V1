ALTER TABLE public.user_planned_courses ADD COLUMN IF NOT EXISTS has_equivalencies boolean NOT NULL DEFAULT false;
