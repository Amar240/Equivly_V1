-- Create partner_waitlist table
create table partner_waitlist (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  full_name text,
  partner_roles text[],
  instagram_handle text,
  tiktok_handle text,
  linkedin_handle text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table partner_waitlist enable row level security;

create policy "Allow public insert" on partner_waitlist
  for insert with check (true);

ALTER TABLE waitlist RENAME TO general_waitlist;

