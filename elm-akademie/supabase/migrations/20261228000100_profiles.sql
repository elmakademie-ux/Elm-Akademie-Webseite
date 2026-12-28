-- One row per learner. Rows are created by a trigger when an account is
-- created (see 20261228000300_learner_functions.sql), never by the app.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  current_level text,
  target_level text,
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint profiles_full_name_length
    check (full_name = btrim(full_name) and char_length(full_name) between 2 and 100),
  constraint profiles_current_level_valid
    check (current_level in ('unknown', 'A1', 'A2', 'B1', 'B2')),
  constraint profiles_target_level_valid
    check (target_level in ('A1', 'A2', 'B1', 'B2')),
  -- The level names sort alphabetically in the right order.
  constraint profiles_target_not_below_current
    check (current_level = 'unknown' or target_level >= current_level),
  constraint profiles_onboarding_has_levels
    check (
      onboarding_completed_at is null
      or (current_level is not null and target_level is not null)
    )
);

comment on column public.profiles.email is
  'Copy of auth.users.email, kept up to date by a trigger. Users cannot change it here.';
comment on column public.profiles.current_level is
  '''unknown'' means: beginner or not sure. NULL means: not asked yet.';

alter table public.profiles enable row level security;

create policy "Users read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Grants decide which columns can be changed, the policies decide which rows.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name, current_level, target_level, onboarding_completed_at)
  on table public.profiles to authenticated;
grant select, insert, update, delete on table public.profiles to service_role;
