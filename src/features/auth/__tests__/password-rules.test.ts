import { getMissingPasswordRules, meetsPasswordRules } from '../password-rules';

describe('password rules', () => {
  it('names only the rules the password still breaks', () => {
    expect(getMissingPasswordRules('secret')).toEqual([
      '8 or more characters',
      'an uppercase letter',
      'a number',
      'a special character like ! or @',
    ]);
    expect(getMissingPasswordRules('Secret#12 3')).toEqual(['no spaces']);
    expect(getMissingPasswordRules('Secret1_x')).toEqual([]);
  });

  it('accepts every special character the backend accepts', () => {
    for (const character of '!@#$%^&*()_+-=[]{};\':"\\|,.<>/?`~') {
      expect([character, meetsPasswordRules(`Abcdefg1${character}`)]).toEqual([character, true]);
    }
  });
});
