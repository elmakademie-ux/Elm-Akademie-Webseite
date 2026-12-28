import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AppText,
  Badge,
  Button,
  Card,
  Grid,
  Header,
  Input,
  ProgressBar,
  Screen,
} from '@/components/ui';
import {
  colors,
  radius,
  spacing,
  typography,
  type ColorToken,
  type TypographyVariant,
} from '@/theme';

/** Component overview for developers. Only reachable in development builds. */
export default function DesignSystemScreen() {
  const [text, setText] = useState('');
  const noop = () => {};

  return (
    <Screen>
      <Header
        title="Design system"
        subtitle="Development only. All values are examples."
        backHref="/"
      />
      <Grid columns={{ compact: 1, medium: 2, expanded: 2 }}>
        <Section title="Buttons">
          <Button title="Primary" onPress={noop} />
          <Button title="Secondary" variant="secondary" icon="back" onPress={noop} />
          <Button title="Ghost" variant="ghost" onPress={noop} />
          <Button title="Disabled" disabled onPress={noop} />
          <Button title="Loading" loading onPress={noop} />
          <Button title="Full width" fullWidth onPress={noop} />
        </Section>
        <Section title="Inputs">
          <Input
            label="Label"
            hint="Hint text"
            placeholder="Placeholder"
            value={text}
            onChangeText={setText}
          />
          <Input label="With error" error="Error message" defaultValue="Value" />
          <Input label="Read only" editable={false} defaultValue="Value" />
        </Section>
        <Section title="Progress">
          <ProgressBar label="No data" value={null} />
          <ProgressBar label="Example 0 %" value={0} />
          <ProgressBar label="Example 60 %" value={0.6} />
          <View style={styles.colour}>
            <Badge label="Badge" />
          </View>
        </Section>
        <Section title="Typography">
          {(Object.keys(typography) as TypographyVariant[]).map((variant) => (
            <AppText key={variant} variant={variant}>
              {variant}
            </AppText>
          ))}
        </Section>
        <Section title="Colours">
          {(Object.keys(colors) as ColorToken[]).map((token) => (
            <View key={token} style={styles.colour}>
              <View style={[styles.swatch, { backgroundColor: colors[token] }]} />
              <AppText variant="small">{`${token} ${colors[token]}`}</AppText>
            </View>
          ))}
        </Section>
      </Grid>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <View style={styles.section}>
        <AppText variant="heading" headingLevel={2}>
          {title}
        </AppText>
        {children}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  colour: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
