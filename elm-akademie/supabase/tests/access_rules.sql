-- Checks the migrations and access rules. Everything is rolled back at the end.
--
-- Run it in the Supabase SQL editor, or with:
--   psql "<connection string>" -v ON_ERROR_STOP=1 -f supabase/tests/access_rules.sql
-- It stops with an error at the first failed check.

begin;

create schema rls_check;

create function rls_check.must_fail(statement text, expected_state text)
returns void language plpgsql as $$
begin
  execute statement;
  raise exception 'Should have failed: %', statement using errcode = 'P0001';
exception when others then
  if sqlstate <> expected_state then
    raise exception 'Expected %, got % (%): %', expected_state, sqlstate, sqlerrm, statement;
  end if;
end;
$$;

create function rls_check.sign_in(user_id uuid)
returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', user_id, 'role', 'authenticated')::text, true);
$$;

grant usage on schema rls_check to public;

insert into auth.users (id, email, raw_user_meta_data, created_at) values
  ('00000000-0000-4000-8000-00000000000a', 'rls-a@example.com', '{"full_name": "  Test A "}', now()),
  ('00000000-0000-4000-8000-00000000000b', 'rls-b@example.com', '{"full_name": "Test B"}', now()),
  ('00000000-0000-4000-8000-00000000000c', 'rls-c@example.com', '{"full_name": "x"}', now());

do $$
begin
  assert (select relrowsecurity from pg_class where oid = 'public.profiles'::regclass),
    'RLS is off on profiles';
  assert (select relrowsecurity from pg_class where oid = 'public.learner_preferences'::regclass),
    'RLS is off on learner_preferences';
  assert (select full_name from public.profiles where email = 'rls-a@example.com') = 'Test A',
    'Sign-up must create a profile with a trimmed name';
  assert (select full_name from public.profiles where email = 'rls-c@example.com') is null,
    'An invalid name must not block sign-up';
  assert (select count(*) from public.learner_preferences
    where user_id::text like '00000000-0000-4000-8000-%') = 3,
    'Sign-up must create preferences';
end;
$$;

update auth.users set email = 'rls-a2@example.com' where email = 'rls-a@example.com';

-- Signed in as A.
set local role authenticated;
select rls_check.sign_in('00000000-0000-4000-8000-00000000000a');

do $$
declare changed int;
begin
  assert (select array_agg(email) from public.profiles) = array['rls-a2@example.com'],
    'A must see only their own profile, with the changed email';
  assert (select count(*) from public.learner_preferences) = 1, 'A must see only their preferences';

  update public.profiles set full_name = 'Hacked'
    where id = '00000000-0000-4000-8000-00000000000b';
  get diagnostics changed = row_count;
  assert changed = 0, 'A must not update the profile of B';

  update public.learner_preferences set minutes_per_day = 60
    where user_id = '00000000-0000-4000-8000-00000000000b';
  get diagnostics changed = row_count;
  assert changed = 0, 'A must not update the preferences of B';
end;
$$;

select rls_check.must_fail($q$update public.profiles set email = 'other@example.com'$q$, '42501');
select rls_check.must_fail($q$update public.profiles set id = gen_random_uuid()$q$, '42501');
select rls_check.must_fail($q$update public.profiles set created_at = now()$q$, '42501');
select rls_check.must_fail($q$insert into public.profiles (id) values (gen_random_uuid())$q$, '42501');
select rls_check.must_fail($q$delete from public.profiles$q$, '42501');
select rls_check.must_fail($q$delete from public.learner_preferences$q$, '42501');

-- Constraints
select rls_check.must_fail($q$update public.profiles set current_level = 'C1'$q$, '23514');
select rls_check.must_fail($q$update public.profiles set full_name = ' '$q$, '23514');
select rls_check.must_fail($q$update public.profiles set onboarding_completed_at = now()$q$, '23514');
select rls_check.must_fail($q$select public.complete_onboarding('B1', 'A2', '{dtz}')$q$, '23514');
select rls_check.must_fail($q$select public.complete_onboarding('A1', 'B1', '{}')$q$, '23514');
select rls_check.must_fail($q$select public.complete_onboarding('A1', 'B1', '{invented}')$q$, '23514');

do $$
begin
  assert (select learning_goals from public.learner_preferences) = '{}',
    'A failed save must not leave partial data';
end;
$$;

select public.complete_onboarding('unknown', 'B1', '{dtz,career}');
select public.update_learner(' Test A neu ', 'A1', 'B2', '{telc}', '{1,3}', 30::smallint);
select rls_check.must_fail(
  $q$select public.update_learner('Test', 'A1', 'B2', '{telc}', '{8}', 30::smallint)$q$, '23514');

do $$
begin
  assert exists (
    select 1 from public.profiles
    where full_name = 'Test A neu' and current_level = 'A1' and target_level = 'B2'
      and onboarding_completed_at is not null
  ), 'Profile was not saved';
  assert exists (
    select 1 from public.learner_preferences
    where learning_goals = '{telc}' and study_days = '{1,3}' and minutes_per_day = 30
  ), 'Preferences were not saved';
end;
$$;

-- B is unchanged by what A did.
select rls_check.sign_in('00000000-0000-4000-8000-00000000000b');
do $$
begin
  assert (select full_name from public.profiles) = 'Test B', 'B was changed';
  assert (select onboarding_completed_at from public.profiles) is null, 'B was changed';
end;
$$;

-- Not signed in
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);
select rls_check.must_fail('select * from public.profiles', '42501');
select rls_check.must_fail('select * from public.learner_preferences', '42501');
select rls_check.must_fail($q$select public.complete_onboarding('A1', 'B1', '{dtz}')$q$, '42501');

-- Deleting an account removes its data.
reset role;
delete from auth.users where id = '00000000-0000-4000-8000-00000000000a';
do $$
begin
  assert not exists (select 1 from public.profiles where email = 'rls-a2@example.com'),
    'Profile must be deleted with the account';
  assert not exists (select 1 from public.learner_preferences
    where user_id = '00000000-0000-4000-8000-00000000000a'),
    'Preferences must be deleted with the account';
end;
$$;

rollback;

select 'All access rule checks passed' as result;
