import { cefrLevels, type CefrLevel } from '@/features/learning/catalog';

/** Must match the constraints in `supabase/migrations`. */
export const currentLevels = ['unknown', ...cefrLevels] as const;
export type CurrentLevel = (typeof currentLevels)[number];

export const learningGoals = ['everyday', 'career', 'dtz', 'telc', 'general'] as const;
export type LearningGoal = (typeof learningGoals)[number];

/** ISO weekdays: 1 is Monday. */
export const weekdays = [1, 2, 3, 4, 5, 6, 7] as const;
export type Weekday = (typeof weekdays)[number];

export const minutesPerDayOptions = [15, 30, 45, 60, 90] as const;
export type MinutesPerDay = (typeof minutesPerDayOptions)[number];

/** A target below the current level makes no sense; the same level means practising it. */
export function isTargetAllowed(target: CefrLevel, current: CurrentLevel | null): boolean {
  if (current === null || current === 'unknown') return true;
  return cefrLevels.indexOf(target) >= cefrLevels.indexOf(current);
}
