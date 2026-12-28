import { cefrLevels, type CefrLevel } from '@/features/learning/catalog';
import type { AppSupabaseClient } from '@/lib/supabase';

import {
  currentLevels,
  learningGoals,
  minutesPerDayOptions,
  weekdays,
  type CurrentLevel,
  type LearningGoal,
  type MinutesPerDay,
  type Weekday,
} from './options';

export type Learner = {
  id: string;
  email: string | null;
  fullName: string | null;
  currentLevel: CurrentLevel | null;
  targetLevel: CefrLevel | null;
  goals: LearningGoal[];
  studyDays: Weekday[];
  minutesPerDay: MinutesPerDay | null;
  hasCompletedOnboarding: boolean;
  createdAt: Date;
};

export type OnboardingAnswers = {
  currentLevel: CurrentLevel;
  targetLevel: CefrLevel;
  goals: LearningGoal[];
};

export type LearnerUpdate = OnboardingAnswers & {
  fullName: string;
  studyDays: Weekday[];
  minutesPerDay: MinutesPerDay | null;
};

/** Returns the value if it is one of the known options, otherwise `null`. */
function known<T>(options: readonly T[], value: unknown): T | null {
  return options.find((option) => option === value) ?? null;
}

function knownOnly<T>(options: readonly T[], values: readonly unknown[]): T[] {
  return options.filter((option) => values.includes(option));
}

export async function fetchLearner(supabase: AppSupabaseClient, userId: string): Promise<Learner> {
  const [profile, preferences] = await Promise.all([
    supabase.from('profiles').select().eq('id', userId).single(),
    supabase.from('learner_preferences').select().eq('user_id', userId).single(),
  ]);
  if (profile.error) throw profile.error;
  if (preferences.error) throw preferences.error;

  return {
    id: profile.data.id,
    email: profile.data.email,
    fullName: profile.data.full_name,
    currentLevel: known(currentLevels, profile.data.current_level),
    targetLevel: known(cefrLevels, profile.data.target_level),
    goals: knownOnly(learningGoals, preferences.data.learning_goals),
    studyDays: knownOnly(weekdays, preferences.data.study_days),
    minutesPerDay: known(minutesPerDayOptions, preferences.data.minutes_per_day),
    hasCompletedOnboarding: profile.data.onboarding_completed_at !== null,
    createdAt: new Date(profile.data.created_at),
  };
}

export async function completeOnboarding(supabase: AppSupabaseClient, answers: OnboardingAnswers) {
  const { error } = await supabase.rpc('complete_onboarding', {
    p_current_level: answers.currentLevel,
    p_target_level: answers.targetLevel,
    p_learning_goals: answers.goals,
  });
  if (error) throw error;
}

export async function updateLearner(supabase: AppSupabaseClient, update: LearnerUpdate) {
  const { error } = await supabase.rpc('update_learner', {
    p_full_name: update.fullName,
    p_current_level: update.currentLevel,
    p_target_level: update.targetLevel,
    p_learning_goals: update.goals,
    p_study_days: update.studyDays,
    p_minutes_per_day: update.minutesPerDay,
  });
  if (error) throw error;
}
