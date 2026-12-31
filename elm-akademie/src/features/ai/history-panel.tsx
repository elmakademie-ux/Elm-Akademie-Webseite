import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Button, Card, Notice } from '@/components/ui';
import { useLearner } from '@/features/auth/auth-provider';
import { t } from '@/i18n';
import { getSupabase } from '@/lib/supabase';
import { spacing } from '@/theme';

import {
  deleteConversation,
  loadMessages,
  loadOverview,
  type ConversationSummary,
  type Overview,
  type StoredMessage,
} from './history';

type Props = {
  /** Changes whenever new data was saved, so the panel reloads. */
  version: number;
  onOpen: (conversation: { id: string; messages: StoredMessage[] }) => void;
};

export function HistoryPanel({ version, onOpen }: Props) {
  const learner = useLearner();
  const text = t.aiLehrer.history;
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const learnerId = learner?.id;

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase || !learnerId) return;
    let active = true;
    (async () => {
      try {
        const next = await loadOverview(supabase, learnerId);
        if (!active) return;
        setOverview(next);
        setError(null);
      } catch (caught) {
        console.warn('The learning history could not be loaded', caught);
        if (active) setError(text.loadError);
      }
    })();
    return () => {
      active = false;
    };
  }, [learnerId, version, reloadKey, text.loadError]);

  if (!learnerId) return <Notice message={text.signInNeeded} />;

  async function open(conversation: ConversationSummary) {
    const supabase = getSupabase();
    if (!supabase) return;
    try {
      onOpen({ id: conversation.id, messages: await loadMessages(supabase, conversation.id) });
    } catch {
      setError(text.loadError);
    }
  }

  async function remove(id: string) {
    const supabase = getSupabase();
    if (!supabase) return;
    try {
      await deleteConversation(supabase, id);
      setReloadKey((value) => value + 1);
    } catch {
      setError(text.loadError);
    }
  }

  return (
    <>
      {error && <Notice tone="error" message={error} />}
      {overview && (
        <>
          <Card>
            <View style={styles.stack}>
              <AppText variant="heading" headingLevel={2}>
                {text.title}
              </AppText>
              <AppText color="textMuted">
                {text.stats(overview.exerciseCount, overview.writingCount)}
              </AppText>
            </View>
          </Card>
          <Card>
            <View style={styles.stack}>
              <AppText variant="heading" headingLevel={2}>
                {text.mistakesTitle}
              </AppText>
              {overview.mistakes.length === 0 ? (
                <AppText variant="small" color="textMuted">
                  {text.noMistakes}
                </AppText>
              ) : (
                overview.mistakes.map((mistake) => (
                  <View key={mistake.category} style={styles.stack}>
                    <View style={styles.row}>
                      <Badge
                        label={
                          t.aiLehrer.feedback.categories[
                            mistake.category as keyof typeof t.aiLehrer.feedback.categories
                          ] ?? mistake.category
                        }
                      />
                      <AppText variant="small" color="textMuted">
                        {text.times(mistake.occurrences)}
                      </AppText>
                    </View>
                    {mistake.exampleWrong && mistake.exampleCorrect && (
                      <AppText variant="small">{`„${mistake.exampleWrong}“ → „${mistake.exampleCorrect}“`}</AppText>
                    )}
                  </View>
                ))
              )}
            </View>
          </Card>
          <AppText variant="heading" headingLevel={2}>
            {text.conversationsTitle}
          </AppText>
          {overview.conversations.length === 0 && (
            <AppText color="textMuted">{text.noConversations}</AppText>
          )}
          {overview.conversations.map((conversation) => (
            <Card key={conversation.id}>
              <View style={styles.stack}>
                <View style={styles.row}>
                  <Badge label={conversation.level} />
                  <AppText variant="caption" color="textMuted">
                    {conversation.updatedAt.toLocaleDateString('de-DE')}
                  </AppText>
                </View>
                <AppText variant="subheading">
                  {conversation.title ??
                    (conversation.scenario
                      ? t.aiLehrer.speaking.scenarios[conversation.scenario]
                      : text.voiceOnly)}
                </AppText>
                <View style={styles.row}>
                  <Button
                    title={text.open}
                    variant="secondary"
                    onPress={() => open(conversation)}
                  />
                  <Button
                    title={text.delete}
                    variant="ghost"
                    onPress={() => remove(conversation.id)}
                  />
                </View>
              </View>
            </Card>
          ))}
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
});
