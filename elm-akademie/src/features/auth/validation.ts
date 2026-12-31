import { t } from '@/i18n';

export const MIN_PASSWORD_LENGTH = 8;

/** Each check returns an error message, or `undefined` when the value is fine. */
export function validateName(name: string): string | undefined {
  const { length } = name.trim();
  if (length === 0) return t.validation.nameRequired;
  if (length < 2 || length > 100) return t.validation.nameLength;
}

export function validateEmail(email: string): string | undefined {
  if (email.trim() === '') return t.validation.emailRequired;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return t.validation.emailInvalid;
}

/** For signing in. The length rule is only for new passwords. */
export function validatePassword(password: string): string | undefined {
  if (password === '') return t.validation.passwordRequired;
}

export function validateNewPassword(password: string): string | undefined {
  if (password === '') return t.validation.passwordRequired;
  if (password.length < MIN_PASSWORD_LENGTH) return t.validation.passwordTooShort;
}
