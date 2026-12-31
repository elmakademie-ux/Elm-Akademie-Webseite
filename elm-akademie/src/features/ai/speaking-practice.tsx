import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, ChoiceGroup, Notice } from '@/components/ui';
import { useLearner } from '@/features/auth/auth-provider';
import { t } from '@/i18n';
import { getSupabase } from '@/lib/supabase';
import { spacing } from '@/theme';

import { requestRealtimeToken } from './api';
import { TeacherAvatar } from './avatar';
import { describeAiError } from './errors';
import { finishVoiceExercise, saveVoiceMessage } from './history';
import type { Level, Scenario, Speed } from './types';
import { startVoiceSession, voiceSupport } from './voice-session';
import {
  VoiceError,
  type VoiceSession,
  type VoiceState,
  type VoiceTranscript,
} from './voice-types';

const scenarioIds = [
  'supermarket',
  'doctor',
  'work',
  'school',
  'immigration',
  'dtz_speaking',
] as const satisfies readonly Scenario[];
const speedIds = ['slow', 'normal', 'fast'] as const satisfies readonly Speed[];

type Choice = 'free' | Scenario;

export function SpeakingPractice({ level, onChanged }: { level: Level; onChanged?: () => void }) {
  const learner = useLearner();
  const text = t.aiLehrer.speaking;
  const [choice, setChoice] = useState<Choice>('free');
  const [speed, setSpeed] = useState<Speed>('normal');
  const [state, setState] = useState<VoiceState>('idle');
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcripts, setTranscripts] = useState<VoiceTranscript[]>([]);
  const [transcriptionOff, setTranscriptionOff] = useState(false);

  const session = useRef<VoiceSession | null>(null);
  const conversationId = useRef<string | null>(null);
  const spoke = useRef(false);
  const support = voiceSupport();
  const running = state === 'connecting' || state === 'listening' || state === 'speaking';

  const finish = useCallback(
    async (kind: 'voice' | 'speaking', scenario: Scenario | null) => {
      const supabase = getSupabase();
      if (!supabase || !learner || !spoke.current) return;
      spoke.current = false;
      try {
        await finishVoiceExercise(supabase, learner.id, kind, level, scenario);
        onChanged?.();
      } catch (caught) {
        console.warn('The voice exercise could not be saved', caught);
      }
    },
    [learner, level, onChanged],
  );

  // Ends the call and releases the microphone when the learner leaves the page.
  useEffect(() => () => session.current?.stop(), []);

  async function start() {
    setError(null);
    setTranscripts([]);
    setMuted(false);
    setTranscriptionOff(false);
    spoke.current = false;
    const scenario = choice === 'free' ? undefined : choice;
    const mode = scenario ? 'speaking' : 'voice';
    const supabase = getSupabase();

    try {
      session.current = await startVoiceSession({
        speed,
        getToken: async () => {
          const token = await requestRealtimeToken({ mode, level, scenario, speed });
          conversationId.current = token.conversationId;
          setTranscriptionOff(!token.transcription);
          return token;
        },
        onState: setState,
        onTranscript: (transcript) => {
          spoke.current = true;
          setTranscripts((current) => [...current, transcript]);
          if (supabase && learner && conversationId.current) {
            saveVoiceMessage(
              supabase,
              learner.id,
              conversationId.current,
              transcript.role,
              transcript.text,
            ).catch((caught) => console.warn('A spoken message could not be saved', caught));
          }
        },
        onError: (voiceError) => {
          setError(text.errors[voiceError.kind]);
          void finish(mode, scenario ?? null);
        },
      });
    } catch (caught) {
      setState('error');
      setError(caught instanceof VoiceError ? text.errors[caught.kind] : describeAiError(caught));
    }
  }

  function stop() {
    const scenario = choice === 'free' ? null : choice;
    session.current?.stop();
    session.current = null;
    void finish(scenario ? 'speaking' : 'voice', scenario);
  }

  return (
    <>
      <AppText color="textMuted">{text.intro}</AppText>
      {!support.supported && <Notice message={support.reason} />}

      <ChoiceGroup
        label={text.scenarioLabel}
        layout="chips"
        value={choice}
        onChange={setChoice}
        choices={[
          { value: 'free', title: text.scenarios.free, disabled: running },
          ...scenarioIds.map((id) => ({ value: id, title: text.scenarios[id], disabled: running })),
        ]}
      />
      {choice === 'dtz_speaking' && <Notice message={text.scenarioHints.dtz_speaking} />}

      <Card>
        <View style={styles.stack}>
          <AppText variant="heading" headingLevel={2}>
            {text.settingsTitle}
          </AppText>
          <ChoiceGroup
            label={text.speedLabel}
            layout="chips"
            value={speed}
            onChange={(next) => {
              setSpeed(next);
              session.current?.setSpeed(next);
            }}
            choices={speedIds.map((id) => ({ value: id, title: text.speeds[id] }))}
          />
        </View>
      </Card>

      <Card>
        <View style={styles.center}>
          <TeacherAvatar state={state} />
          {!running && (
            <AppText variant="small" color="textMuted">
              {text.micHint}
            </AppText>
          )}
          <View style={styles.actions}>
            {running ? (
              <>
                <Button title={text.stop} icon="speaking" onPress={stop} />
                <Button
                  title={muted ? text.unmute : text.mute}
                  variant="secondary"
                  onPress={() => {
                    session.current?.mute(!muted);
                    setMuted(!muted);
                  }}
                />
              </>
            ) : (
              <Button
                title={text.start}
                icon="speaking"
                disabled={!support.supported}
                onPress={start}
              />
            )}
          </View>
        </View>
      </Card>

      {error && <Notice tone="error" message={error} />}
      {transcriptionOff && running && <Notice message={text.transcriptionOff} />}

      <Card>
        <View style={styles.stack}>
          <AppText variant="heading" headingLevel={2}>
            {text.transcriptTitle}
          </AppText>
          {transcripts.length === 0 ? (
            <AppText variant="small" color="textMuted">
              {text.transcriptEmpty}
            </AppText>
          ) : (
            transcripts.map((line, index) => (
              <AppText key={`${index}-${line.role}`} variant="small">
                <AppText variant="small" color="primaryPressed">
                  {`${line.role === 'user' ? t.aiLehrer.chat.you : t.aiLehrer.chat.teacher}: `}
                </AppText>
                {line.text}
              </AppText>
            ))
          )}
        </View>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  center: { alignItems: 'center', gap: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, justifyContent: 'center' },
});
