import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Card, ChoiceGroup } from '@/components/ui';
import { t } from '@/i18n';
import { spacing } from '@/theme';

import { modelEmails, writingTasks } from './data';

export function WritingContent() {
  const [taskId, setTaskId] = useState(writingTasks[0]!.id);
  const [example, setExample] = useState(1);
  const text = t.content.writing;

  const task = writingTasks.find((item) => item.id === taskId)!;
  const examples = modelEmails.filter((email) => email.task === taskId);
  const email = examples.find((item) => item.example === example) ?? examples[0]!;

  return (
    <>
      <View style={styles.title}>
        <AppText variant="heading" headingLevel={2}>
          {text.title}
        </AppText>
        <Badge label="B1" />
      </View>
      <Disclaimer />
      <ChoiceGroup
        label={text.chooseTask}
        layout="list"
        value={taskId}
        onChange={(value) => {
          setTaskId(value);
          setExample(1);
        }}
        choices={writingTasks.map((item) => ({
          value: item.id,
          title: text.taskTitle(item.id, item.topic),
        }))}
      />
      <Card>
        <View style={styles.stack}>
          <AppText>{task.text}</AppText>
          {task.points.map((point, i) => (
            <AppText key={point} variant="small" color="textMuted">
              {`${i + 1}. ${point}`}
            </AppText>
          ))}
        </View>
      </Card>
      <ChoiceGroup
        label={text.chooseExample}
        layout="chips"
        value={email.example}
        onChange={setExample}
        choices={examples.map((item) => ({
          value: item.example,
          title: text.example(item.example),
        }))}
      />
      <Card>
        <View style={styles.stack}>
          <AppText variant="small" color="textMuted">
            {text.subject(email.subject)}
          </AppText>
          <AppText>{email.greeting}</AppText>
          {email.paragraphs.map((paragraph) => (
            <View key={paragraph.text} style={styles.paragraph}>
              {paragraph.point !== null && (
                <AppText variant="caption" color="primary">
                  {`${paragraph.point + 1}. ${task.points[paragraph.point]}`}
                </AppText>
              )}
              <AppText>{paragraph.text}</AppText>
            </View>
          ))}
          <AppText>{`${email.closing},\n${email.name}`}</AppText>
        </View>
      </Card>
    </>
  );
}

function Disclaimer() {
  return (
    <AppText variant="small" color="textMuted">
      {t.content.writing.disclaimer}
    </AppText>
  );
}

const styles = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stack: { gap: spacing.sm },
  paragraph: { gap: spacing.xxs },
});
