create table waitlist (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table waitlist enable row level security;

create policy "Allow public insert" on waitlist
  for insert with check (true);
