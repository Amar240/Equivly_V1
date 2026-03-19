-- general_waitlist table
create table if not exists public.general_waitlist (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  full_name text,
  user_type text,

  partner_roles text[],
  instagram_handle text,
  tiktok_handle text,
  linkedin_handle text,

  school text,

  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.general_waitlist enable row level security;

-- Public can insert (waitlist form)
drop policy if exists "general_waitlist_public_insert" on public.general_waitlist;
create policy "general_waitlist_public_insert"
on public.general_waitlist
for insert
with check (true);