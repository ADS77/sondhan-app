const EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

/** Mirrors the backend's `ValidLoginIdentifier` pattern exactly. */
const E164_PATTERN = /^\+[1-9]\d{7,14}$/;

/**
 * Normalizes what the user typed into the identifier the backend expects.
 *
 * - Emails are trimmed and lowercased.
 * - Phone numbers are stripped of spaces/dashes/parentheses.
 * - Bangladeshi local formats are converted to E.164:
 *   `01712345678` → `+8801712345678`, `8801712345678` → `+8801712345678`,
 *   `008801712345678` → `+8801712345678`.
 *
 * Anything else is returned as-is so validation can reject it instead of
 * guessing a country code.
 */
export function normalizeIdentifier(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return '';
  }

  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }

  let digits = trimmed.replace(/[\s()-]/g, '');

  if (digits.startsWith('00')) {
    digits = `+${digits.slice(2)}`;
  } else if (digits.startsWith('880') && !digits.startsWith('+')) {
    digits = `+${digits}`;
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = `+880${digits.slice(1)}`;
  }

  return digits;
}

/** True when the normalized value is an email or an E.164 phone number. */
export function isValidIdentifier(normalized: string): boolean {
  return EMAIL_PATTERN.test(normalized) || E164_PATTERN.test(normalized);
}
