-- Phase 4: memory of the AI teacher. Every row belongs to one learner and is
-- only visible to that learner (Row Level Security). The server's AI routes
-- use the learner's own session, never the service key, so the same rules apply.

-- ---------------------------------------------------------------- conversations
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  mode text not null,
  level text not null,
  scenario text,
  title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint ai_conversations_mode_valid check (mode in ('chat', 'voice', 'speaking')),
  constraint ai_conversations_level_valid check (level in ('A1', 'A2', 'B1', 'B2')),
  constraint ai_conversations_scenario_valid
    check (scenario is null or scenario in
      ('supermarket', 'doctor', 'work', 'school', 'immigration', 'dtz_speaking')),
  constraint ai_conversations_title_length check (title is null or char_length(title) <= 120)
);

create index ai_conversations_user_idx on public.ai_conversations (user_id, updated_at desc);

create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null,
  content text not null,
  -- Correction, examples and exercise the teacher attached to this message.
  feedback jsonb,
  created_at timestamptz not null default now(),

  constraint ai_messages_role_valid check (role in ('user', 'assistant')),
  constraint ai_messages_content_length check (char_length(content) between 1 and 8000)
);

create index ai_messages_conversation_idx on public.ai_messages (conversation_id, created_at);

-- ------------------------------------------------------------- repeated mistakes
-- One row per learner and kind of mistake; `occurrences` counts repetitions.
create table public.grammar_mistakes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  category text not null,
  level text not null,
  example_wrong text,
  example_correct text,
  explanation text,
  occurrences integer not null default 1,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),

  primary key (user_id, category),
  constraint grammar_mistakes_category_valid check (category in
    ('article', 'case', 'verb_conjugation', 'word_order', 'tense', 'preposition',
     'plural', 'spelling', 'vocabulary', 'punctuation', 'other')),
  constraint grammar_mistakes_level_valid check (level in ('A1', 'A2', 'B1', 'B2')),
  constraint grammar_mistakes_occurrences_positive check (occurrences >= 1),
  constraint grammar_mistakes_text_length
    check (char_length(coalesce(example_wrong, '')) <= 500
       and char_length(coalesce(example_correct, '')) <= 500
       and char_length(coalesce(explanation, '')) <= 1000)
);

-- --------------------------------------------------------- exercises and writing
create table public.completed_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  ref text,
  level text not null,
  score smallint,
  created_at timestamptz not null default now(),

  constraint completed_exercises_kind_valid check (kind in ('writing', 'chat', 'voice', 'speaking')),
  constraint completed_exercises_level_valid check (level in ('A1', 'A2', 'B1', 'B2')),
  constraint completed_exercises_score_valid check (score is null or score between 0 and 100),
  constraint completed_exercises_ref_length check (ref is null or char_length(ref) <= 200)
);

create index completed_exercises_user_idx on public.completed_exercises (user_id, created_at desc);

create table public.writing_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  level text not null,
  original_text text not null,
  corrected_text text not null,
  feedback jsonb not null,
  created_at timestamptz not null default now(),

  constraint writing_submissions_level_valid check (level in ('A1', 'A2', 'B1', 'B2')),
  constraint writing_submissions_original_length check (char_length(original_text) between 1 and 5000),
  constraint writing_submissions_corrected_length check (char_length(corrected_text) between 1 and 8000)
);

create index writing_submissions_user_idx on public.writing_submissions (user_id, created_at desc);

create trigger ai_conversations_set_updated_at
  before update on public.ai_conversations
  for each row execute function private.set_updated_at();

-- ------------------------------------------------------------------- security
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.grammar_mistakes enable row level security;
alter table public.completed_exercises enable row level security;
alter table public.writing_submissions enable row level security;

create policy "Own conversations: read" on public.ai_conversations
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own conversations: create" on public.ai_conversations
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own conversations: update" on public.ai_conversations
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own conversations: delete" on public.ai_conversations
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Own messages: read" on public.ai_messages
  for select to authenticated using ((select auth.uid()) = user_id);
-- A message can only be added to the learner's own conversation.
create policy "Own messages: create" on public.ai_messages
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.ai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );

create policy "Own mistakes: read" on public.grammar_mistakes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own mistakes: create" on public.grammar_mistakes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own mistakes: update" on public.grammar_mistakes
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Own mistakes: delete" on public.grammar_mistakes
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Own exercises: read" on public.completed_exercises
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own exercises: create" on public.completed_exercises
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Own writing: read" on public.writing_submissions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Own writing: create" on public.writing_submissions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Own writing: delete" on public.writing_submissions
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on table public.ai_conversations, public.ai_messages, public.grammar_mistakes,
  public.completed_exercises, public.writing_submissions from anon, authenticated;

grant select, delete on table public.ai_conversations to authenticated;
grant insert (user_id, mode, level, scenario, title) on table public.ai_conversations to authenticated;
grant update (title, updated_at) on table public.ai_conversations to authenticated;
grant select on table public.ai_messages to authenticated;
grant insert (conversation_id, user_id, role, content, feedback) on table public.ai_messages to authenticated;
grant select, delete on table public.grammar_mistakes to authenticated;
grant insert (user_id, category, level, example_wrong, example_correct, explanation)
  on table public.grammar_mistakes to authenticated;
grant update (level, example_wrong, example_correct, explanation, occurrences, last_seen_at)
  on table public.grammar_mistakes to authenticated;
grant select on table public.completed_exercises to authenticated;
grant insert (user_id, kind, ref, level, score) on table public.completed_exercises to authenticated;
grant select, delete on table public.writing_submissions to authenticated;
grant insert (user_id, level, original_text, corrected_text, feedback)
  on table public.writing_submissions to authenticated;

grant select, insert, update, delete on table public.ai_conversations, public.ai_messages,
  public.grammar_mistakes, public.completed_exercises, public.writing_submissions to service_role;

-- Counts a repeated mistake instead of adding a second row. Runs with the
-- learner's own rights, so Row Level Security applies.
create function public.record_grammar_mistake(
  p_category text,
  p_level text,
  p_wrong text,
  p_correct text,
  p_explanation text
) returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.grammar_mistakes
    (user_id, category, level, example_wrong, example_correct, explanation)
  values
    ((select auth.uid()), p_category, p_level, left(p_wrong, 500), left(p_correct, 500),
     left(p_explanation, 1000))
  on conflict (user_id, category) do update set
    occurrences = public.grammar_mistakes.occurrences + 1,
    level = excluded.level,
    example_wrong = excluded.example_wrong,
    example_correct = excluded.example_correct,
    explanation = excluded.explanation,
    last_seen_at = now();
$$;

revoke all on function public.record_grammar_mistake(text, text, text, text, text) from public, anon;
grant execute on function public.record_grammar_mistake(text, text, text, text, text)
  to authenticated, service_role;
