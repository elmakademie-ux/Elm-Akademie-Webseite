import { useState } from 'react';

import { ChoiceGroup, Header, Screen } from '@/components/ui';
import { useLearner } from '@/features/auth/auth-provider';
import { HistoryPanel } from '@/features/ai/history-panel';
import type { StoredMessage } from '@/features/ai/history';
import { LevelSelector } from '@/features/ai/level-selector';
import { SpeakingPractice } from '@/features/ai/speaking-practice';
import { TeacherChat } from '@/features/ai/teacher-chat';
import type { Level } from '@/features/ai/types';
import { WritingAssistant } from '@/features/ai/writing-assistant';
import { cefrLevels } from '@/features/learning/catalog';
import { t } from '@/i18n';

type Mode = 'chat' | 'speaking' | 'writing' | 'history';
const modes: Mode[] = ['chat', 'speaking', 'writing', 'history'];

export default function AiLehrerScreen() {
  const learner = useLearner();
  const profileLevel = cefrLevels.find((level) => level === learner?.currentLevel);
  const [level, setLevel] = useState<Level>(profileLevel ?? 'A1');
  const [mode, setMode] = useState<Mode>('chat');
  const [version, setVersion] = useState(0);
  const [resume, setResume] = useState<{ id: string; messages: StoredMessage[] } | null>(null);
  const changed = () => setVersion((value) => value + 1);

  return (
    <Screen>
      <Header title={t.aiLehrer.title} subtitle={t.aiLehrer.subtitle} />
      <LevelSelector value={level} onChange={setLevel} />
      <ChoiceGroup
        label={t.aiLehrer.modeLabel}
        layout="chips"
        value={mode}
        onChange={setMode}
        choices={modes.map((id) => ({ value: id, title: t.aiLehrer.modes[id] }))}
      />
      {mode === 'chat' && (
        <TeacherChat
          // A new key starts a fresh chat when a conversation is opened from the history.
          key={resume?.id ?? 'new'}
          level={level}
          resume={resume}
          onVoice={() => setMode('speaking')}
          onChanged={changed}
        />
      )}
      {mode === 'speaking' && <SpeakingPractice level={level} onChanged={changed} />}
      {mode === 'writing' && <WritingAssistant level={level} onChanged={changed} />}
      {mode === 'history' && (
        <HistoryPanel
          version={version}
          onOpen={(conversation) => {
            setResume(conversation);
            setMode('chat');
          }}
        />
      )}
    </Screen>
  );
}
