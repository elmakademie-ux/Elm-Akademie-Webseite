import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { t } from '@/i18n';
import { minTouchSize } from '@/theme';

import { Icon } from './icon';
import { Input } from './input';

type PasswordInputProps = Omit<ComponentProps<typeof Input>, 'trailing' | 'secureTextEntry'> & {
  /** Tells password managers whether to fill in or to suggest a password. */
  purpose: 'current' | 'new';
};

export function PasswordInput({ purpose, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete={purpose === 'new' ? 'new-password' : 'current-password'}
      textContentType={purpose === 'new' ? 'newPassword' : 'password'}
      {...props}
      secureTextEntry={!visible}
      trailing={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? t.auth.hidePassword : t.auth.showPassword}
          onPress={() => setVisible(!visible)}
          style={styles.toggle}>
          <Icon name={visible ? 'hidden' : 'visible'} color="textMuted" />
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  toggle: {
    width: minTouchSize,
    height: minTouchSize,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
