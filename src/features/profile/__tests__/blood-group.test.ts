import { formatBloodGroup } from '../blood-group';

describe('formatBloodGroup', () => {
  it('shortens backend enum names', () => {
    expect(formatBloodGroup('O_POSITIVE')).toBe('O+');
    expect(formatBloodGroup('AB_NEGATIVE')).toBe('AB−');
  });

  it('returns null for missing values', () => {
    expect(formatBloodGroup(null)).toBeNull();
    expect(formatBloodGroup(undefined)).toBeNull();
    expect(formatBloodGroup('')).toBeNull();
  });

  it('passes through unknown values unchanged', () => {
    expect(formatBloodGroup('BOMBAY')).toBe('BOMBAY');
  });
});
