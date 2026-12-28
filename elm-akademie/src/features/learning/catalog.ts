import type { IconName } from '@/components/ui/icon';

export const cefrLevels = ['A1', 'A2', 'B1', 'B2'] as const;
export type CefrLevel = (typeof cefrLevels)[number];

/** Learning modules in display order. Texts live in `@/i18n` under the same id. */
export const learningModules = [
  { id: 'wortschatz', icon: 'vocabulary' },
  { id: 'grammatik', icon: 'grammar' },
  { id: 'lesen', icon: 'reading' },
  { id: 'hoeren', icon: 'listening' },
  { id: 'schreiben', icon: 'writing' },
  { id: 'sprechen', icon: 'speaking' },
] as const satisfies readonly { id: string; icon: IconName }[];

export type LearningModule = (typeof learningModules)[number];
export type LearningModuleId = LearningModule['id'];

export function findLearningModule(id: unknown): LearningModule | undefined {
  return learningModules.find((module) => module.id === id);
}
