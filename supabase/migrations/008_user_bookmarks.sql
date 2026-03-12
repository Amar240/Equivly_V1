-- User bookmarks for course equivalencies
CREATE TABLE IF NOT EXISTS public.user_bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  equivalency_id uuid NOT NULL REFERENCES public.course_equivalencies(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- One bookmark per user per equivalency
CREATE UNIQUE INDEX IF NOT EXISTS user_bookmarks_unique
  ON public.user_bookmarks (user_id, equivalency_id);

ALTER TABLE public.user_bookmarks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS bookmarks_select_own ON public.user_bookmarks;
CREATE POLICY bookmarks_select_own
  ON public.user_bookmarks FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS bookmarks_insert_own ON public.user_bookmarks;
CREATE POLICY bookmarks_insert_own
  ON public.user_bookmarks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS bookmarks_delete_own ON public.user_bookmarks;
CREATE POLICY bookmarks_delete_own
  ON public.user_bookmarks FOR DELETE
  USING (auth.uid() = user_id);
