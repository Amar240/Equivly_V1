-- Create partner_waitlist table
create table public.partner_waitlist (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  full_name text,
  partner_roles text[],
  instagram_handle text,
  tiktok_handle text,
  linkedin_handle text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.partner_waitlist enable row level security;

drop policy if exists "Allow public insert" on public.partner_waitlist;
create policy "Allow public insert" on public.partner_waitlist
  for insert with check (true);
