const MIN_PASSWORD_LENGTH = 8;

interface PasswordRule {
  label: string;
  isMet: (password: string) => boolean;
}

/** What a new password needs. The special characters are the ones the backend accepts. */
const PASSWORD_RULES: readonly PasswordRule[] = [
  { label: `${MIN_PASSWORD_LENGTH} or more characters`, isMet: (password) => password.length >= MIN_PASSWORD_LENGTH },
  { label: 'an uppercase letter', isMet: (password) => /[A-Z]/.test(password) },
  { label: 'a lowercase letter', isMet: (password) => /[a-z]/.test(password) },
  { label: 'a number', isMet: (password) => /\d/.test(password) },
  { label: 'a special character like ! or @', isMet: (password) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(password) },
  { label: 'no spaces', isMet: (password) => !/\s/.test(password) },
];

export function getMissingPasswordRules(password: string): string[] {
  return PASSWORD_RULES.filter((rule) => !rule.isMet(password)).map((rule) => rule.label);
}

export function meetsPasswordRules(password: string): boolean {
  return getMissingPasswordRules(password).length === 0;
}
