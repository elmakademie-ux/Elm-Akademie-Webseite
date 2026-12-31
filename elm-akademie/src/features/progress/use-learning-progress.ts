import type { CefrLevel } from '@/features/learning/catalog';

/** Completed share per level, from 0 to 1. */
export type LearningProgress = Record<CefrLevel, number>;

/**
 * The learner's stored progress, or `null` when there is none.
 *
 * There are no lessons yet, so this always returns `null`.
 * Never return sample values here: the dashboard shows them as real data.
 */
export function useLearningProgress(): LearningProgress | null {
  return null;
}
