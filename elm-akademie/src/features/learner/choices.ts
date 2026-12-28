import type { Choice } from '@/components/ui';
import { cefrLevels, type CefrLevel } from '@/features/learning/catalog';
import { t } from '@/i18n';

import type { Learner } from './learner-api';
import {
  currentLevels,
  isTargetAllowed,
  learningGoals,
  minutesPerDayOptions,
  weekdays,
  type CurrentLevel,
} from './options';

export function currentLevelTitle(level: CurrentLevel): string {
  return level === 'unknown' ? t.currentLevels.unknown.title : level;
}

export const currentLevelChoices: Choice<CurrentLevel>[] = currentLevels.map((level) => ({
  value: level,
  title: currentLevelTitle(level),
  description: level === 'unknown' ? t.currentLevels.unknown.description : t.levels[level],
}));

export const targetLevelChoices = (current: CurrentLevel | null): Choice<CefrLevel>[] =>
  cefrLevels.map((level) => ({
    value: level,
    title: level,
    description: t.levels[level],
    disabled: !isTargetAllowed(level, current),
  }));

export const goalChoices = learningGoals.map((goal) => ({ value: goal, ...t.goals[goal] }));

export const weekdayChoices = weekdays.map((day) => ({
  value: day,
  title: t.weekdays[day].short,
  accessibilityLabel: t.weekdays[day].long,
}));

export const minutesChoices = minutesPerDayOptions.map((minutes) => ({
  value: minutes,
  title: t.profil.minutesShort(minutes),
  accessibilityLabel: t.profil.minutes(minutes),
}));

/** For example "Von A1 bis B1", or `null` before the onboarding. */
export function describePath({
  currentLevel,
  targetLevel,
}: Pick<Learner, 'currentLevel' | 'targetLevel'>): string | null {
  if (!currentLevel || !targetLevel) return null;
  if (currentLevel === 'unknown') return t.plan.pathFromStart(targetLevel);
  if (currentLevel === targetLevel) return t.plan.pathSame(targetLevel);
  return t.plan.path(currentLevel, targetLevel);
}

/** For example "Mo, Mi, je 30 Minuten", or `null` without a schedule. */
export function describeSchedule({
  studyDays,
  minutesPerDay,
}: Pick<Learner, 'studyDays' | 'minutesPerDay'>): string | null {
  const days = studyDays.map((day) => t.weekdays[day].short).join(', ');
  const minutes = minutesPerDay ? t.profil.minutes(minutesPerDay) : '';
  if (days && minutes) return t.profil.schedulePlan(days, minutes);
  return days || minutes || null;
}
