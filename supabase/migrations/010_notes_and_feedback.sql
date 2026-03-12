-- User notes / checklist items
CREATE TABLE IF NOT EXISTS public.user_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text,
  is_completed boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS notes_select_own ON public.user_notes;
CREATE POLICY notes_select_own ON public.user_notes FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS notes_insert_own ON public.user_notes;
CREATE POLICY notes_insert_own ON public.user_notes FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS notes_update_own ON public.user_notes;
CREATE POLICY notes_update_own ON public.user_notes FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS notes_delete_own ON public.user_notes;
CREATE POLICY notes_delete_own ON public.user_notes FOR DELETE USING (auth.uid() = user_id);

-- User feedback
CREATE TABLE IF NOT EXISTS public.user_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'suggestion',
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS feedback_insert_own ON public.user_feedback;
CREATE POLICY feedback_insert_own ON public.user_feedback FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS feedback_select_own ON public.user_feedback;
CREATE POLICY feedback_select_own ON public.user_feedback FOR SELECT USING (auth.uid() = user_id);
