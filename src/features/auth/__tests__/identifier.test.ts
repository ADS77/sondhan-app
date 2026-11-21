import { isValidIdentifier, normalizeIdentifier } from '../identifier';

describe('normalizeIdentifier', () => {
  it('trims and lowercases emails', () => {
    expect(normalizeIdentifier('  Rahim@Example.COM ')).toBe('rahim@example.com');
  });

  it('converts Bangladeshi local numbers to E.164', () => {
    expect(normalizeIdentifier('01712-345678')).toBe('+8801712345678');
    expect(normalizeIdentifier('01712345678')).toBe('+8801712345678');
  });

  it('keeps or completes a supplied country code', () => {
    expect(normalizeIdentifier('8801712345678')).toBe('+8801712345678');
    expect(normalizeIdentifier('008801712345678')).toBe('+8801712345678');
    expect(normalizeIdentifier('+880 1712 345678')).toBe('+8801712345678');
  });

  it('leaves already-international numbers untouched', () => {
    expect(normalizeIdentifier('+14155552671')).toBe('+14155552671');
  });

  it('does not guess a country code for other local formats', () => {
    expect(normalizeIdentifier('4155552671')).toBe('4155552671');
  });

  it('returns an empty string for blank input', () => {
    expect(normalizeIdentifier('   ')).toBe('');
  });
});

describe('isValidIdentifier', () => {
  it('accepts emails and E.164 numbers', () => {
    expect(isValidIdentifier('rahim@example.com')).toBe(true);
    expect(isValidIdentifier('+8801712345678')).toBe(true);
  });

  it('rejects local numbers and malformed emails', () => {
    expect(isValidIdentifier('01712345678')).toBe(false);
    expect(isValidIdentifier('rahim@')).toBe(false);
  });
});
