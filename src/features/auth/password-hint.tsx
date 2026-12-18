import { AppText } from '@/components/ui';

import { getMissingPasswordRules } from './password-rules';

interface PasswordHintProps {
  password: string;
  /** Turns the text red once the field was left or submitted with an error. */
  hasError?: boolean;
}

/** Names only the rules the password still breaks. Shows nothing before typing or when all are met. */
export function PasswordHint({ password, hasError = false }: PasswordHintProps) {
  const missing = password ? getMissingPasswordRules(password) : [];
  if (missing.length === 0) {
    return null;
  }
  return (
    <AppText variant="bodySmall" color={hasError ? 'error' : 'textSecondary'} accessibilityLiveRegion="polite">
      Still needed: {missing.join(', ')}
    </AppText>
  );
}
