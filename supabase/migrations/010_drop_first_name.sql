-- Drop the first_name column entirely as we are consolidating to full_name
alter table public.profiles
drop column if exists first_name;
