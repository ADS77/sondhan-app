import { formatCallingCode, isValidPhoneNumber, toE164 } from '../phone';

describe('toE164', () => {
  it('converts a Bangladeshi local number', () => {
    expect(toE164('01712-345678', 'BD')).toBe('+8801712345678');
    expect(toE164('1712345678', 'BD')).toBe('+8801712345678');
  });

  it('accepts fully international input', () => {
    expect(toE164('+880 1712 345678', 'BD')).toBe('+8801712345678');
    expect(toE164('+1 415 555 2671', 'US')).toBe('+14155552671');
  });

  it('uses the selected country instead of assuming Bangladesh', () => {
    expect(toE164('4155552671', 'US')).toBe('+14155552671');
  });

  it('returns undefined for blank input', () => {
    expect(toE164('   ', 'BD')).toBeUndefined();
  });
});

describe('isValidPhoneNumber', () => {
  it('accepts valid numbers for the selected country', () => {
    expect(isValidPhoneNumber('01712345678', 'BD')).toBe(true);
    expect(isValidPhoneNumber('4155552671', 'US')).toBe(true);
  });

  it('rejects numbers that are too short or blank', () => {
    expect(isValidPhoneNumber('123', 'BD')).toBe(false);
    expect(isValidPhoneNumber('', 'BD')).toBe(false);
  });
});

describe('formatCallingCode', () => {
  it('prefixes the dial code with a plus', () => {
    expect(formatCallingCode({ code: 'BD', callingCode: '880' })).toBe('+880');
  });
});
