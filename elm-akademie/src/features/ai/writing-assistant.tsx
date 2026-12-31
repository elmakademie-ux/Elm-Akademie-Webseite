import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Button, Card, Input, Notice } from '@/components/ui';
import { t } from '@/i18n';
import { spacing } from '@/theme';

import { checkWriting, type WritingResult } from './api';
import { describeAiError } from './errors';
import { MistakeItem } from './feedback-card';
import type { Level } from './types';

const maxChars = 3000;

export function WritingAssistant({ level, onChanged }: { level: Level; onChanged?: () => void }) {
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WritingResult | null>(null);
  const text = t.aiLehrer.writing;

  async function submit() {
    const value = draft.trim();
    if (!value || busy) return;
    setBusy(true);
    setError(null);
    try {
      const next = await checkWriting({ text: value, level });
      setResult(next);
      if (next.saved) onChanged?.();
    } catch (caught) {
      setError(describeAiError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AppText color="textMuted">{text.intro}</AppText>
      <Card>
        <View style={styles.stack}>
          <Input
            label={text.inputLabel}
            placeholder={text.inputPlaceholder}
            hint={text.chars(draft.length, maxChars)}
            value={draft}
            onChangeText={setDraft}
            multiline
            editable={!busy}
            maxLength={maxChars}
          />
          <Button title={busy ? text.checking : text.submit} loading={busy} onPress={submit} />
        </View>
      </Card>
      {error && <Notice tone="error" message={error} />}
      {result && (
        <>
          {!result.saved && <Notice message={t.aiLehrer.notSaved} />}
          <Card>
            <View style={styles.stack}>
              <View style={styles.row}>
                <AppText variant="heading" headingLevel={2}>
                  {text.corrected}
                </AppText>
                <Badge label={result.estimatedLevel} />
              </View>
              <AppText variant="small" color="textMuted">
                {text.estimated(result.estimatedLevel)}
              </AppText>
              <AppText selectable>{result.correctedText}</AppText>
            </View>
          </Card>
          <Card>
            <View style={styles.stack}>
              <AppText variant="heading" headingLevel={2}>
                {text.mistakes}
              </AppText>
              {result.mistakes.length === 0 ? (
                <AppText>{text.noMistakes}</AppText>
              ) : (
                result.mistakes.map((mistake) => (
                  <MistakeItem key={`${mistake.original}-${mistake.corrected}`} mistake={mistake} />
                ))
              )}
            </View>
          </Card>
          {result.vocabulary.length > 0 && (
            <Card>
              <View style={styles.stack}>
                <AppText variant="heading" headingLevel={2}>
                  {text.vocabulary}
                </AppText>
                {result.vocabulary.map((item) => (
                  <AppText key={item.word} variant="small">
                    {`${item.word} → ${item.suggestion}${item.note ? ` (${item.note})` : ''}`}
                  </AppText>
                ))}
              </View>
            </Card>
          )}
          <Card>
            <View style={styles.stack}>
              <AppText variant="heading" headingLevel={2}>
                {text.feedback}
              </AppText>
              <AppText>{result.feedback}</AppText>
              {result.strengths !== '' && (
                <AppText
                  variant="small"
                  color="textMuted">{`${text.strengths}: ${result.strengths}`}</AppText>
              )}
            </View>
          </Card>
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
