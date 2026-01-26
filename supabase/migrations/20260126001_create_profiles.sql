create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  updated_at timestamptz not null default now(),
  full_name text,
  onboarding_completed boolean not null default false,
  username text unique
);

alter table public.profiles enable row level security;

alter table public.profiles add column if not exists email text;
create unique index if not exists profiles_email_unique on public.profiles (email);

drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

-- Private-by-default: users can only see their own profile
create policy "Users can view own profile" on public.profiles
  for select
  using (auth.uid() = id);

create policy "Users can insert own profile" on public.profiles
  for insert
  with check (auth.uid() = id);

create policy "Users can update own profile" on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- updated_at auto-bump
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

-- New user bootstrap
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email
  )
  on conflict (id) do update set email = excluded.email;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
