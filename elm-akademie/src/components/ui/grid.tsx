import { Children, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useBreakpoint } from '@/hooks/use-breakpoint';
import { spacing, type Breakpoint } from '@/theme';

type GridProps = { children: ReactNode; columns: Record<Breakpoint, number> };

/** Equal-width columns; cards in the same row get the same height. */
export function Grid({ children, columns }: GridProps) {
  const count = columns[useBreakpoint()];
  return (
    <View style={styles.grid}>
      {Children.map(children, (child) => (
        <View style={[styles.cell, { width: `${100 / count}%` }]}>{child}</View>
      ))}
    </View>
  );
}

const GAP = spacing.md;

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -GAP / 2 },
  cell: { padding: GAP / 2 },
});
