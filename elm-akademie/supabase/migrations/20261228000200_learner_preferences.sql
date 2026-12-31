-- Learning goals and schedule, one row per learner.

create table public.learner_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  learning_goals text[] not null default '{}',
  -- ISO weekdays: 1 is Monday, 7 is Sunday.
  study_days smallint[] not null default '{}',
  minutes_per_day smallint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint learner_preferences_goals_valid
    check (
      learning_goals <@ array['everyday', 'career', 'dtz', 'telc', 'general']
      and cardinality(learning_goals) <= 5
    ),
  constraint learner_preferences_study_days_valid
    check (
      study_days <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[]
      and cardinality(study_days) <= 7
    ),
  constraint learner_preferences_minutes_valid
    check (minutes_per_day in (15, 30, 45, 60, 90))
);

alter table public.learner_preferences enable row level security;

create policy "Users read their own preferences"
  on public.learner_preferences for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users update their own preferences"
  on public.learner_preferences for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.learner_preferences from anon, authenticated;
grant select on table public.learner_preferences to authenticated;
grant update (learning_goals, study_days, minutes_per_day)
  on table public.learner_preferences to authenticated;
grant select, insert, update, delete on table public.learner_preferences to service_role;

-- Every query looks up a single user, which both primary keys already index.
-- This index is for finding learners by goal, e.g. for a teacher overview.
create index learner_preferences_learning_goals_idx
  on public.learner_preferences using gin (learning_goals);
create index profiles_levels_idx
  on public.profiles (target_level, current_level);
