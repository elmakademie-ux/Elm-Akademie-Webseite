import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { colors, gradients } from '@/theme';

/** Placeholder mark (A1 to B2 as steps). Replace with the official ELM Akademie logo. */
export function BrandMark({ size = 40 }: { size?: number }) {
  const unit = size / 40;
  return (
    <LinearGradient
      colors={gradients.brand.colors}
      locations={gradients.brand.locations}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.mark, { width: size, height: size, borderRadius: 11 * unit, gap: 2 * unit }]}>
      {[8, 13, 18, 23].map((height, index) => (
        <View
          key={height}
          style={{
            width: 4.5 * unit,
            height: height * unit,
            marginBottom: 8.5 * unit,
            borderRadius: 1.5 * unit,
            backgroundColor: index === 3 ? colors.accent : colors.surface,
          }}
        />
      ))}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  mark: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
});
