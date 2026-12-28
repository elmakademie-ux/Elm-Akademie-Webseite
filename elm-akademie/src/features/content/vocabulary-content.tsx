import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Button, Card, Notice, ProgressBar } from '@/components/ui';
import { t } from '@/i18n';
import { spacing } from '@/theme';

import { apartmentVocabulary, type Vocabulary } from './data';

const articles = ['der', 'die', 'das'] as const;
const roundSize = 10;

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function Quiz() {
  const [words, setWords] = useState(() => shuffled(apartmentVocabulary).slice(0, roundSize));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const text = t.content.vocabulary;

  if (index >= words.length) {
    return (
      <Card>
        <View style={styles.stack}>
          <AppText variant="heading" headingLevel={3}>
            {text.result(correct, words.length)}
          </AppText>
          <Button
            title={text.again}
            onPress={() => {
              setWords(shuffled(apartmentVocabulary).slice(0, roundSize));
              setIndex(0);
              setAnswer(null);
              setCorrect(0);
            }}
          />
        </View>
      </Card>
    );
  }

  const word: Vocabulary = words[index]!;
  return (
    <Card>
      <View style={styles.stack}>
        <ProgressBar label={text.quizProgress} value={index / words.length} />
        <AppText variant="title" headingLevel={3}>
          {word.noun}
        </AppText>
        <View style={styles.row}>
          {articles.map((article) => (
            <Button
              key={article}
              title={article}
              variant="secondary"
              disabled={answer !== null}
              onPress={() => {
                setAnswer(article);
                if (article === word.article) setCorrect((n) => n + 1);
              }}
            />
          ))}
        </View>
        {answer !== null && (
          <>
            <Notice
              tone={answer === word.article ? 'info' : 'error'}
              message={
                answer === word.article
                  ? text.right(`${word.article} ${word.noun}`)
                  : text.wrong(`${word.article} ${word.noun}`)
              }
            />
            <Button
              title={t.common.next}
              onPress={() => {
                setIndex((n) => n + 1);
                setAnswer(null);
              }}
            />
          </>
        )}
      </View>
    </Card>
  );
}

export function VocabularyContent() {
  const text = t.content.vocabulary;
  return (
    <>
      <View style={styles.title}>
        <AppText variant="heading" headingLevel={2}>
          {text.setTitle}
        </AppText>
        <Badge label="A1" />
      </View>
      <Card>
        <View style={styles.words}>
          {apartmentVocabulary.map(({ article, noun }) => (
            <AppText key={noun} accessibilityLabel={`${article} ${noun}`}>
              <AppText color="primary" variant="subheading">
                {article}
              </AppText>{' '}
              {noun}
            </AppText>
          ))}
        </View>
      </Card>
      <AppText variant="heading" headingLevel={2}>
        {text.quizTitle}
      </AppText>
      <Quiz />
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  words: { gap: spacing.xs },
});
