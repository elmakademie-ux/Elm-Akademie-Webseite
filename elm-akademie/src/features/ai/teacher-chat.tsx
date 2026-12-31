import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Input, Notice } from '@/components/ui';
import { t } from '@/i18n';
import { colors, radius, spacing } from '@/theme';

import { sendChat } from './api';
import { describeAiError } from './errors';
import { FeedbackCard } from './feedback-card';
import type { StoredMessage } from './history';
import type { ChatFeedback, Level } from './types';

type Props = {
  level: Level;
  /** A conversation opened from the history. */
  resume?: { id: string; messages: StoredMessage[] } | null;
  onVoice: () => void;
  /** Called after each saved reply, so the history can refresh. */
  onChanged?: () => void;
};

const emptyFeedback: ChatFeedback = { corrections: [], examples: [], exercise: null };

export function TeacherChat({ level, resume, onVoice, onChanged }: Props) {
  const [messages, setMessages] = useState<StoredMessage[]>(resume?.messages ?? []);
  const [conversationId, setConversationId] = useState<string | undefined>(resume?.id);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notSaved, setNotSaved] = useState(false);
  const text = t.aiLehrer.chat;

  async function send() {
    const message = input.trim();
    if (!message || sending) return;
    setSending(true);
    setError(null);
    setNotSaved(false);
    setMessages((current) => [
      ...current,
      { id: `local-${current.length}`, role: 'user', content: message, feedback: null },
    ]);
    setInput('');
    try {
      const result = await sendChat({ message, level, conversationId });
      if (result.conversationId) setConversationId(result.conversationId);
      setNotSaved(!result.saved);
      setMessages((current) => [
        ...current,
        {
          id: `reply-${current.length}`,
          role: 'assistant',
          content: result.reply,
          feedback: {
            corrections: result.corrections,
            examples: result.examples,
            exercise: result.exercise,
          },
        },
      ]);
      if (result.saved) onChanged?.();
    } catch (caught) {
      setError(describeAiError(caught));
      // The message stays in the box so nothing is lost.
      setInput(message);
      setMessages((current) => current.slice(0, -1));
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <AppText color="textMuted">{resume ? text.resumed : text.intro}</AppText>
      {messages.map((message) => (
        <View key={message.id} style={styles.turn}>
          <View style={[styles.bubble, message.role === 'user' ? styles.user : styles.teacher]}>
            <AppText
              variant="caption"
              color={message.role === 'user' ? 'primaryPressed' : 'textMuted'}>
              {message.role === 'user' ? text.you : text.teacher}
            </AppText>
            <AppText selectable>{message.content}</AppText>
          </View>
          {message.role === 'assistant' && message.feedback && (
            <FeedbackCard feedback={{ ...emptyFeedback, ...message.feedback }} />
          )}
        </View>
      ))}
      {sending && (
        <AppText color="textMuted" accessibilityLiveRegion="polite">
          {text.sending}
        </AppText>
      )}
      {error && <Notice tone="error" message={error} />}
      {notSaved && <Notice message={t.aiLehrer.notSaved} />}
      <Card>
        <View style={styles.form}>
          <Input
            label={text.inputLabel}
            placeholder={text.inputPlaceholder}
            value={input}
            onChangeText={setInput}
            multiline
            editable={!sending}
            maxLength={2000}
          />
          <View style={styles.actions}>
            <Button
              title={text.send}
              icon="forward"
              iconPosition="end"
              loading={sending}
              onPress={send}
            />
            <Button title={text.voice} icon="speaking" variant="secondary" onPress={onVoice} />
            {messages.length > 0 && (
              <Button
                title={text.newChat}
                variant="ghost"
                onPress={() => {
                  setMessages([]);
                  setConversationId(undefined);
                  setError(null);
                  setNotSaved(false);
                }}
              />
            )}
          </View>
        </View>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  turn: { gap: spacing.sm },
  bubble: { gap: spacing.xxs, padding: spacing.md, borderRadius: radius.lg },
  user: { backgroundColor: colors.primaryTint, alignSelf: 'flex-end', maxWidth: '90%' },
  teacher: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    maxWidth: '90%',
  },
  form: { gap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
