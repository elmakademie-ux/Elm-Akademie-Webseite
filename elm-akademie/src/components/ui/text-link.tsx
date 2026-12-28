import { Link, type Href } from 'expo-router';
import { StyleSheet } from 'react-native';

import { colors, minTouchSize, typography } from '@/theme';

export function TextLink({ title, href }: { title: string; href: Href }) {
  return (
    <Link href={href} style={styles.link}>
      {title}
    </Link>
  );
}

const styles = StyleSheet.create({
  link: {
    ...typography.label,
    lineHeight: minTouchSize,
    color: colors.primaryPressed,
    textDecorationLine: 'underline',
  },
});
