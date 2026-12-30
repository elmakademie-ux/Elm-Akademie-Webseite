import { t } from '@/i18n';

import { AiApiError } from './api';

/** One plain German message for any error from the AI routes. */
export function describeAiError(error: unknown): string {
  if (error instanceof AiApiError) {
    if (error.kind === 'rate-limited' && error.retryAfter) {
      return `${t.aiLehrer.errors['rate-limited']} (${error.retryAfter} s)`;
    }
    return t.aiLehrer.errors[error.kind];
  }
  return t.aiLehrer.errors.server;
}
