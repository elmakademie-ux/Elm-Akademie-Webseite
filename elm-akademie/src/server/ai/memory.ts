import type { LearnerSession } from './auth';
import { levels, type Level, type Mistake } from './domain';
import type { LearnerMemory } from './prompts';

/** Reads what the teacher may remember. Row Level Security limits it to this learner. */
export async function loadMemory({ db, userId }: LearnerSession): Promise<LearnerMemory> {
  const [profile, preferences, mistakes, exercises] = await Promise.all([
    db
      .from('profiles')
      .select('full_name,current_level,target_level')
      .eq('id', userId)
      .maybeSingle(),
    db.from('learner_preferences').select('learning_goals').eq('user_id', userId).maybeSingle(),
    db
      .from('grammar_mistakes')
      .select('category,occurrences,example_wrong,example_correct')
      .eq('user_id', userId)
      .order('occurrences', { ascending: false })
      .limit(5),
    db.from('completed_exercises').select('id').eq('user_id', userId).limit(50),
  ]);

  return {
    name: profile.data?.full_name ?? null,
    profileLevel: profile.data?.current_level ?? null,
    targetLevel: profile.data?.target_level ?? null,
    goals: preferences.data?.learning_goals ?? [],
    mistakes: (mistakes.data ?? []).map((row) => ({
      category: row.category,
      occurrences: row.occurrences,
      example:
        row.example_wrong && row.example_correct
          ? `„${row.example_wrong}“ statt „${row.example_correct}“`
          : null,
    })),
    recentExercises: exercises.data?.length ?? 0,
  };
}

/** The level the learner chose, else the one in their profile, else A1. */
export function resolveLevel(requested: Level | undefined, memory: LearnerMemory): Level {
  return requested ?? levels.find((level) => level === memory.profileLevel) ?? 'A1';
}

/** Counts each mistake category once per call. Failures are logged, never shown. */
export async function recordMistakes(
  { db }: LearnerSession,
  level: Level,
  mistakes: Mistake[],
): Promise<void> {
  const seen = new Set<string>();
  for (const mistake of mistakes) {
    if (seen.has(mistake.category)) continue;
    seen.add(mistake.category);
    const { error } = await db.rpc('record_grammar_mistake', {
      p_category: mistake.category,
      p_level: level,
      p_wrong: mistake.original,
      p_correct: mistake.corrected,
      p_explanation: mistake.explanation,
    });
    if (error) console.warn('A grammar mistake could not be saved', error.code);
  }
}
