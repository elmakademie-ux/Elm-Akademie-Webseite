-- Checks the Phase 4 tables (AI teacher memory). Everything is rolled back at the end.
--
-- Run it in the Supabase SQL editor after the migrations, or with:
--   psql "<connection string>" -v ON_ERROR_STOP=1 -f supabase/tests/ai_access_rules.sql
-- It stops with an error at the first failed check.

begin;

create schema ai_check;

create function ai_check.must_fail(statement text, expected_state text)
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

create function ai_check.sign_in(user_id uuid)
returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', user_id, 'role', 'authenticated')::text, true);
$$;

grant usage on schema ai_check to public;

insert into auth.users (id, email, raw_user_meta_data, created_at) values
  ('00000000-0000-4000-8000-0000000000a1', 'ai-a@example.com', '{"full_name": "Test A"}', now()),
  ('00000000-0000-4000-8000-0000000000b1', 'ai-b@example.com', '{"full_name": "Test B"}', now());

do $$
declare
  a constant uuid := '00000000-0000-4000-8000-0000000000a1';
  b constant uuid := '00000000-0000-4000-8000-0000000000b1';
  conv_a uuid;
  conv_b uuid;
begin
  assert (select bool_and(relrowsecurity) from pg_class
    where oid in ('public.ai_conversations'::regclass, 'public.ai_messages'::regclass,
                  'public.grammar_mistakes'::regclass, 'public.completed_exercises'::regclass,
                  'public.writing_submissions'::regclass)),
    'RLS is off on one of the AI tables';

  -- Learner A creates a conversation, messages, a mistake, an exercise and a text.
  set local role authenticated;
  perform ai_check.sign_in(a);
  insert into public.ai_conversations (user_id, mode, level, scenario)
    values (a, 'speaking', 'B1', 'doctor') returning id into conv_a;
  insert into public.ai_messages (conversation_id, user_id, role, content)
    values (conv_a, a, 'user', 'Ich habe Kopfschmerzen.');
  perform public.record_grammar_mistake('article', 'A2', 'ich habe der Hund', 'ich habe den Hund', 'Akkusativ');
  perform public.record_grammar_mistake('article', 'A2', 'ich sehe der Mann', 'ich sehe den Mann', 'Akkusativ');
  insert into public.completed_exercises (user_id, kind, ref, level, score)
    values (a, 'writing', 'dtz-mail-1', 'B1', 80);
  insert into public.writing_submissions (user_id, level, original_text, corrected_text, feedback)
    values (a, 'B1', 'Ich bin krank', 'Ich bin krank.', '{}');
  assert (select occurrences from public.grammar_mistakes where category = 'article') = 2,
    'A repeated mistake must be counted, not duplicated';
  assert (select count(*) from public.grammar_mistakes) = 1, 'One row per mistake category';

  -- Learner B creates their own conversation.
  perform ai_check.sign_in(b);
  insert into public.ai_conversations (user_id, mode, level) values (b, 'chat', 'A1')
    returning id into conv_b;
  insert into public.ai_messages (conversation_id, user_id, role, content)
    values (conv_b, b, 'user', 'Hallo');

  -- B sees only their own rows.
  assert (select count(*) from public.ai_conversations) = 1, 'B must see only their conversation';
  assert (select count(*) from public.ai_messages) = 1, 'B must see only their messages';
  assert (select count(*) from public.grammar_mistakes) = 0, 'B must not see A''s mistakes';
  assert (select count(*) from public.completed_exercises) = 0, 'B must not see A''s exercises';
  assert (select count(*) from public.writing_submissions) = 0, 'B must not see A''s texts';

  -- B cannot write into A's data or in A's name.
  perform ai_check.must_fail(
    format('insert into public.ai_messages (conversation_id, user_id, role, content) values (%L, %L, ''user'', ''x'')', conv_a, b), '42501');
  perform ai_check.must_fail(
    format('insert into public.ai_messages (conversation_id, user_id, role, content) values (%L, %L, ''user'', ''x'')', conv_a, a), '42501');
  perform ai_check.must_fail(
    format('insert into public.ai_conversations (user_id, mode, level) values (%L, ''chat'', ''A1'')', a), '42501');
  perform ai_check.must_fail(
    format('insert into public.completed_exercises (user_id, kind, level) values (%L, ''chat'', ''A1'')', a), '42501');
  perform ai_check.must_fail(
    format('insert into public.writing_submissions (user_id, level, original_text, corrected_text, feedback) values (%L, ''A1'', ''x'', ''x'', ''{}'')', a), '42501');

  -- B cannot change or delete A's rows (they are invisible, so nothing happens).
  update public.grammar_mistakes set occurrences = 99 where user_id = a;
  delete from public.ai_conversations where id = conv_a;
  delete from public.writing_submissions where user_id = a;

  -- Messages cannot be edited or deleted, and the owner column is not changeable.
  perform ai_check.must_fail('update public.ai_messages set content = ''x''', '42501');
  perform ai_check.must_fail('delete from public.ai_messages', '42501');
  perform ai_check.must_fail(
    format('update public.ai_conversations set user_id = %L', a), '42501');

  -- Values outside the allowed lists are refused by the database.
  perform ai_check.must_fail(
    format('insert into public.ai_conversations (user_id, mode, level) values (%L, ''chat'', ''C2'')', b), '23514');
  perform ai_check.must_fail(
    format('insert into public.ai_conversations (user_id, mode, level, scenario) values (%L, ''chat'', ''A1'', ''casino'')', b), '23514');
  perform ai_check.must_fail(
    format('insert into public.ai_messages (conversation_id, user_id, role, content) values (%L, %L, ''system'', ''x'')', conv_b, b), '23514');
  perform ai_check.must_fail(
    format('insert into public.ai_messages (conversation_id, user_id, role, content) values (%L, %L, ''user'', %L)', conv_b, b, repeat('x', 8001)), '23514');
  perform ai_check.must_fail(
    $q$select public.record_grammar_mistake('astrology', 'A1', 'a', 'b', 'c')$q$, '23514');

  -- Guests have no access at all.
  reset role;
  set local role anon;
  perform ai_check.must_fail('select * from public.ai_conversations', '42501');
  perform ai_check.must_fail('select * from public.ai_messages', '42501');
  perform ai_check.must_fail('select * from public.grammar_mistakes', '42501');
  perform ai_check.must_fail('select public.record_grammar_mistake(''other'', ''A1'', ''a'', ''b'', ''c'')', '42501');
  reset role;

  -- A still has all their data, untouched by B's attempts.
  set local role authenticated;
  perform ai_check.sign_in(a);
  assert (select count(*) from public.ai_conversations) = 1, 'A lost a conversation';
  assert (select occurrences from public.grammar_mistakes where category = 'article') = 2,
    'B must not change A''s mistake counter';
  assert (select count(*) from public.writing_submissions) = 1, 'A lost a text';
  reset role;

  -- Deleting the account removes all AI data.
  delete from auth.users where id in (a, b);
  assert (select count(*) from public.ai_messages) = 0, 'Messages must go with the account';
  assert (select count(*) from public.grammar_mistakes) = 0, 'Mistakes must go with the account';
end;
$$;

select 'All AI access rule checks passed' as result;

rollback;
