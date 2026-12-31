-- Triggers and the two functions the app calls to save learner data.

-- Not exposed through the API.
create schema if not exists private;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create trigger learner_preferences_set_updated_at
  before update on public.learner_preferences
  for each row execute function private.set_updated_at();

-- A name that breaks the rules becomes NULL, so that it cannot block sign-up.
create function private.clean_full_name(raw text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when char_length(btrim(raw)) between 2 and 100 then btrim(raw)
  end;
$$;

create function private.create_learner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, created_at)
  values (
    new.id,
    new.email,
    private.clean_full_name(new.raw_user_meta_data ->> 'full_name'),
    coalesce(new.created_at, now())
  );
  insert into public.learner_preferences (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.create_learner();

create function private.sync_learner_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function private.sync_learner_email();

revoke execute on all functions in schema private from public;

-- Accounts that already existed before this migration.
insert into public.profiles (id, email, full_name, created_at)
select id, email, private.clean_full_name(raw_user_meta_data ->> 'full_name'),
  coalesce(created_at, now())
from auth.users
on conflict do nothing;

insert into public.learner_preferences (user_id)
select id from public.profiles
on conflict do nothing;

-- Both functions run with the caller's own rights, so the policies apply.
-- Each saves two tables in one transaction: either everything is saved or nothing.

create function public.complete_onboarding(
  p_current_level text,
  p_target_level text,
  p_learning_goals text[]
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;
  if coalesce(cardinality(p_learning_goals), 0) = 0 then
    raise exception 'At least one learning goal is required' using errcode = '23514';
  end if;

  update public.learner_preferences
  set learning_goals = p_learning_goals
  where user_id = (select auth.uid());

  update public.profiles
  set current_level = p_current_level,
      target_level = p_target_level,
      onboarding_completed_at = coalesce(onboarding_completed_at, now())
  where id = (select auth.uid());

  if not found then
    raise exception 'Profile not found' using errcode = 'P0002';
  end if;
end;
$$;

create function public.update_learner(
  p_full_name text,
  p_current_level text,
  p_target_level text,
  p_learning_goals text[],
  p_study_days smallint[],
  p_minutes_per_day smallint
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;
  if coalesce(cardinality(p_learning_goals), 0) = 0 then
    raise exception 'At least one learning goal is required' using errcode = '23514';
  end if;

  update public.learner_preferences
  set learning_goals = p_learning_goals,
      study_days = coalesce(p_study_days, '{}'),
      minutes_per_day = p_minutes_per_day
  where user_id = (select auth.uid());

  update public.profiles
  set full_name = btrim(p_full_name),
      current_level = p_current_level,
      target_level = p_target_level
  where id = (select auth.uid());

  if not found then
    raise exception 'Profile not found' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.complete_onboarding(text, text, text[]) from public, anon;
revoke execute on function
  public.update_learner(text, text, text, text[], smallint[], smallint) from public, anon;
grant execute on function public.complete_onboarding(text, text, text[]) to authenticated;
grant execute on function
  public.update_learner(text, text, text, text[], smallint[], smallint) to authenticated;
