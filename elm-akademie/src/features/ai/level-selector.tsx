import { ChoiceGroup } from '@/components/ui';
import { cefrLevels } from '@/features/learning/catalog';
import { t } from '@/i18n';

import type { Level } from './types';

export function LevelSelector({
  value,
  onChange,
}: {
  value: Level;
  onChange: (level: Level) => void;
}) {
  return (
    <ChoiceGroup
      label={t.aiLehrer.levelLabel}
      layout="chips"
      value={value}
      onChange={onChange}
      choices={cefrLevels.map((level) => ({
        value: level,
        title: level,
        accessibilityLabel: `${t.aiLehrer.levelLabel} ${level}. ${t.levels[level]}`,
      }))}
    />
  );
}
